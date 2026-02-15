/**
 * Convex Client - Cliente compartido para comunicación con Convex
 * Maneja chat, tareas y estado de agentes
 */

const http = require('http');
const https = require('https');

class ConvexClient {
  constructor(config = {}) {
    this.deploymentUrl = config.deploymentUrl || process.env.CONVEX_URL || 'https://your-deployment.convex.cloud';
    this.apiKey = config.apiKey || process.env.CONVEX_API_KEY;
    this.agentId = config.agentId || 'unknown';
    this.agentName = config.agentName || 'Unknown Agent';
    this.retryAttempts = config.retryAttempts || 3;
    this.retryDelay = config.retryDelay || 1000;
  }

  /**
   * Ejecuta una query/mutation en Convex
   */
  async call(functionName, args = {}) {
    const url = `${this.deploymentUrl}/api/function`;
    const payload = JSON.stringify({
      path: functionName,
      args: args
    });

    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.apiKey && { 'Authorization': `Bearer ${this.apiKey}` })
      }
    };

    for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
      try {
        const result = await this._httpRequest(url, options, payload);
        return JSON.parse(result);
      } catch (error) {
        if (attempt === this.retryAttempts) {
          throw error;
        }
        await this._sleep(this.retryDelay * attempt);
      }
    }
  }

  /**
   * Envía mensaje al chat del proyecto
   */
  async sendChatMessage(message, metadata = {}) {
    const payload = {
      agentId: this.agentId,
      agentName: this.agentName,
      message: message,
      timestamp: Date.now(),
      type: metadata.type || 'message',
      ...metadata
    };

    return await this.call('chat/sendMessage', payload);
  }

  /**
   * Actualiza estado de una tarea
   */
  async updateTaskStatus(taskId, status, progress = null, notes = null) {
    const payload = {
      taskId: taskId,
      agentId: this.agentId,
      agentName: this.agentName,
      status: status, // 'pending', 'in_progress', 'done', 'failed'
      progress: progress,
      notes: notes,
      updatedAt: Date.now()
    };

    return await this.call('tasks/updateStatus', payload);
  }

  /**
   * Crea una nueva tarea
   */
  async createTask(title, description, assignedTo, priority = 'medium', dependencies = []) {
    const payload = {
      title: title,
      description: description,
      assignedTo: assignedTo,
      priority: priority,
      dependencies: dependencies,
      status: 'pending',
      createdBy: this.agentId,
      createdAt: Date.now()
    };

    return await this.call('tasks/create', payload);
  }

  /**
   * Obtiene tareas asignadas a este agente
   */
  async getMyTasks(status = null) {
    const args = { assignedTo: this.agentId };
    if (status) args.status = status;
    return await this.call('tasks/getByAgent', args);
  }

  /**
   * Obtiene todas las tareas del proyecto
   */
  async getAllTasks() {
    return await this.call('tasks/getAll', {});
  }

  /**
   * Suscribe a mensajes nuevos (polling)
   */
  async pollMessages(since = null, callback) {
    const args = { since: since || Date.now() - 60000 };
    try {
      const messages = await this.call('chat/getMessages', args);
      if (callback && messages && messages.length > 0) {
        for (const msg of messages) {
          if (msg.agentId !== this.agentId) {
            await callback(msg);
          }
        }
      }
      return messages;
    } catch (error) {
      console.error(`[${this.agentId}] Error polling messages:`, error.message);
      return [];
    }
  }

  /**
   * Reporta heartbeat/progreso periódico
   */
  async reportHeartbeat(status, metrics = {}) {
    const payload = {
      agentId: this.agentId,
      agentName: this.agentName,
      status: status, // 'active', 'busy', 'idle', 'error'
      timestamp: Date.now(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      ...metrics
    };

    return await this.call('agents/heartbeat', payload);
  }

  /**
   * Registra agente en el sistema
   */
  async registerAgent(capabilities = []) {
    const payload = {
      agentId: this.agentId,
      agentName: this.agentName,
      capabilities: capabilities,
      registeredAt: Date.now(),
      pid: process.pid,
      version: '1.0.0'
    };

    return await this.call('agents/register', payload);
  }

  /**
   * HTTP request helper
   */
  _httpRequest(url, options, payload) {
    return new Promise((resolve, reject) => {
      const client = url.startsWith('https:') ? https : http;
      const req = client.request(url, options, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(data);
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${data}`));
          }
        });
      });

      req.on('error', reject);
      req.write(payload);
      req.end();
    });
  }

  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export para CommonJS
module.exports = { ConvexClient };

// Mock/Stub para desarrollo local sin Convex
class MockConvexClient extends ConvexClient {
  constructor(config) {
    super(config);
    this.messages = [];
    this.tasks = new Map();
    this.agents = new Map();
    console.log(`[${this.agentId}] Using MOCK Convex client (no real connection)`);
  }

  async call(functionName, args) {
    console.log(`[${this.agentId}] MOCK call: ${functionName}`, JSON.stringify(args, null, 2));
    
    // Simular respuestas
    if (functionName === 'chat/sendMessage') {
      this.messages.push(args);
      return { success: true, messageId: `msg_${Date.now()}` };
    }
    
    if (functionName === 'tasks/getByAgent') {
      return Array.from(this.tasks.values()).filter(t => t.assignedTo === args.assignedTo);
    }
    
    if (functionName === 'tasks/getAll') {
      return Array.from(this.tasks.values());
    }
    
    if (functionName === 'tasks/updateStatus') {
      const task = this.tasks.get(args.taskId) || {};
      this.tasks.set(args.taskId, { ...task, ...args });
      return { success: true };
    }
    
    if (functionName === 'tasks/create') {
      const taskId = `task_${Date.now()}`;
      this.tasks.set(taskId, { ...args, id: taskId });
      return { success: true, taskId };
    }
    
    if (functionName === 'agents/heartbeat') {
      this.agents.set(args.agentId, args);
      return { success: true };
    }
    
    if (functionName === 'chat/getMessages') {
      return this.messages.filter(m => m.timestamp > args.since);
    }
    
    return { success: true, mock: true };
  }
}

module.exports.MockConvexClient = MockConvexClient;
