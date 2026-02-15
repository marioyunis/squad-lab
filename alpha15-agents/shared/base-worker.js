/**
 * Base Worker - Clase base para todos los agentes
 * Proporciona ciclo de vida, reporte de progreso y coordinación
 */

const { ConvexClient, MockConvexClient } = require('../shared/convex-client');
const fs = require('fs');
const path = require('path');

class BaseWorker {
  constructor(config) {
    this.agentId = config.agentId;
    this.agentName = config.agentName;
    this.agentType = config.agentType;
    this.capabilities = config.capabilities || [];
    
    // Usar mock si no hay URL de Convex configurada
    const useMock = !process.env.CONVEX_URL;
    const ClientClass = useMock ? MockConvexClient : ConvexClient;
    
    this.client = new ClientClass({
      agentId: this.agentId,
      agentName: this.agentName,
      deploymentUrl: process.env.CONVEX_URL,
      apiKey: process.env.CONVEX_API_KEY
    });

    this.config = {
      heartbeatInterval: config.heartbeatInterval || 30000, // 30 segundos
      pollInterval: config.pollInterval || 10000, // 10 segundos
      maxRetries: config.maxRetries || 3,
      ...config
    };

    this.state = {
      status: 'initializing', // initializing, active, busy, idle, error, stopped
      currentTask: null,
      taskQueue: [],
      lastHeartbeat: null,
      lastPoll: null,
      startTime: Date.now(),
      metrics: {
        tasksCompleted: 0,
        tasksFailed: 0,
        messagesSent: 0
      }
    };

    this.intervals = {};
    this.messageHandlers = new Map();

    // Manejo graceful shutdown
    process.on('SIGTERM', () => this.shutdown());
    process.on('SIGINT', () => this.shutdown());
    process.on('uncaughtException', (err) => this.handleError(err));
  }

  /**
   * Inicializa el worker
   */
  async initialize() {
    console.log(`[${this.agentId}] Iniciando ${this.agentName}...`);
    
    try {
      // Registrar agente en Convex
      await this.client.registerAgent(this.capabilities);
      await this.client.sendChatMessage(`🚀 ${this.agentName} iniciado y listo para trabajar`, {
        type: 'system',
        capabilities: this.capabilities
      });

      this.state.status = 'idle';
      this.setupIntervals();
      
      console.log(`[${this.agentId}] Worker inicializado correctamente`);
      return true;
    } catch (error) {
      console.error(`[${this.agentId}] Error en inicialización:`, error);
      this.state.status = 'error';
      return false;
    }
  }

  /**
   * Configura intervalos periódicos
   */
  setupIntervals() {
    // Heartbeat cada 30 segundos
    this.intervals.heartbeat = setInterval(() => {
      this.sendHeartbeat();
    }, this.config.heartbeatInterval);

    // Polling de mensajes cada 10 segundos
    this.intervals.poll = setInterval(() => {
      this.pollMessages();
    }, this.config.pollInterval);

    // Reporte de estado cada minuto
    this.intervals.status = setInterval(() => {
      this.reportStatus();
    }, 60000);
  }

  /**
   * Envía heartbeat a Convex
   */
  async sendHeartbeat() {
    try {
      const metrics = {
        tasksCompleted: this.state.metrics.tasksCompleted,
        tasksFailed: this.state.metrics.tasksFailed,
        currentTask: this.state.currentTask,
        queueLength: this.state.taskQueue.length
      };

      await this.client.reportHeartbeat(this.state.status, metrics);
      this.state.lastHeartbeat = Date.now();
    } catch (error) {
      console.error(`[${this.agentId}] Error en heartbeat:`, error.message);
    }
  }

  /**
   * Poll de mensajes para coordinación
   */
  async pollMessages() {
    try {
      const since = this.state.lastPoll || Date.now() - 60000;
      const messages = await this.client.pollMessages(since, async (msg) => {
        await this.handleIncomingMessage(msg);
      });
      this.state.lastPoll = Date.now();
    } catch (error) {
      console.error(`[${this.agentId}] Error en polling:`, error.message);
    }
  }

  /**
   * Maneja mensajes entrantes de otros agentes
   */
  async handleIncomingMessage(message) {
    console.log(`[${this.agentId}] Mensaje de ${message.agentName}: ${message.message}`);

    // Verificar si es una mención directa
    if (message.message.includes(`@${this.agentId}`) || message.message.includes(`@${this.agentName}`)) {
      await this.handleDirectMention(message);
    }

    // Ejecutar handlers registrados
    for (const [pattern, handler] of this.messageHandlers) {
      if (message.message.match(pattern)) {
        await handler(message);
      }
    }
  }

  /**
   * Maneja menciones directas - sobrescribir en subclases
   */
  async handleDirectMention(message) {
    console.log(`[${this.agentId}] Mención directa recibida de ${message.agentName}`);
  }

  /**
   * Registra un handler para mensajes
   */
  registerMessageHandler(pattern, handler) {
    this.messageHandlers.set(pattern, handler);
  }

  /**
   * Ejecuta código real - sobrescribir en subclases
   */
  async executeTask(task) {
    throw new Error('executeTask debe ser implementado por subclases');
  }

  /**
   * Toma una tarea de la cola y la ejecuta
   */
  async processNextTask() {
    if (this.state.taskQueue.length === 0 || this.state.currentTask) {
      return false;
    }

    const task = this.state.taskQueue.shift();
    this.state.currentTask = task;
    this.state.status = 'busy';

    try {
      console.log(`[${this.agentId}] Procesando tarea: ${task.id || task.title}`);
      
      // Actualizar estado en Convex
      await this.client.updateTaskStatus(task.id, 'in_progress', 0, 'Iniciando ejecución');

      // Ejecutar la tarea
      const result = await this.executeTask(task);

      // Marcar como completada
      await this.client.updateTaskStatus(task.id, 'done', 100, result);
      await this.client.sendChatMessage(`✅ Tarea completada: ${task.title}`, {
        type: 'task_complete',
        taskId: task.id
      });

      this.state.metrics.tasksCompleted++;
      console.log(`[${this.agentId}] Tarea completada: ${task.title}`);
      
      return true;
    } catch (error) {
      console.error(`[${this.agentId}] Error en tarea:`, error);
      
      await this.client.updateTaskStatus(task.id, 'failed', 0, error.message);
      await this.client.sendChatMessage(`❌ Error en tarea ${task.title}: ${error.message}`, {
        type: 'task_error',
        taskId: task.id
      });

      this.state.metrics.tasksFailed++;
      return false;
    } finally {
      this.state.currentTask = null;
      this.state.status = this.state.taskQueue.length > 0 ? 'active' : 'idle';
    }
  }

  /**
   * Agrega tarea a la cola
   */
  async addTask(task) {
    this.state.taskQueue.push(task);
    this.state.status = 'active';
    
    await this.client.sendChatMessage(`📋 Nueva tarea en cola: ${task.title}`, {
      type: 'task_queued',
      taskId: task.id
    });

    // Procesar inmediatamente si estamos idle
    if (!this.state.currentTask) {
      this.processNextTask();
    }
  }

  /**
   * Reporte periódico de estado
   */
  async reportStatus() {
    const uptime = Math.floor((Date.now() - this.state.startTime) / 1000);
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    
    const statusMsg = `📊 Estado: ${this.state.status} | Tareas: ${this.state.metrics.tasksCompleted} ok, ${this.state.metrics.tasksFailed} fail | Uptime: ${hours}h ${minutes}m`;
    
    console.log(`[${this.agentId}] ${statusMsg}`);
    
    // Solo reportar al chat cada 5 minutos (cada 5to reporte)
    if (uptime % 300 < 60) {
      await this.client.sendChatMessage(statusMsg, { type: 'status' });
    }
  }

  /**
   * Manejo de errores
   */
  async handleError(error) {
    console.error(`[${this.agentId}] ERROR CRÍTICO:`, error);
    this.state.status = 'error';
    
    try {
      await this.client.sendChatMessage(`🚨 ERROR CRÍTICO: ${error.message}`, {
        type: 'error',
        stack: error.stack
      });
    } catch (e) {
      console.error('No se pudo enviar reporte de error');
    }
  }

  /**
   * Shutdown graceful
   */
  async shutdown() {
    console.log(`[${this.agentId}] Cerrando worker...`);
    this.state.status = 'stopped';

    // Limpiar intervalos
    for (const [name, interval] of Object.entries(this.intervals)) {
      clearInterval(interval);
    }

    // Reportar finalización
    try {
      await this.client.sendChatMessage(`🛑 ${this.agentName} detenido`, { type: 'system' });
    } catch (e) {
      // Ignorar errores al cerrar
    }

    console.log(`[${this.agentId}] Worker detenido`);
    process.exit(0);
  }

  /**
   * Bucle principal - sobrescribir si es necesario
   */
  async run() {
    await this.initialize();
    
    // Bucle principal
    while (this.state.status !== 'stopped') {
      if (this.state.status === 'active' || this.state.status === 'idle') {
        await this.processNextTask();
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}

module.exports = { BaseWorker };
