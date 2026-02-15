/**
 * Manish Worker - Lead / Scrum Master / Project Manager
 */

const { BaseWorker } = require('../shared/base-worker');
const fs = require('fs');
const path = require('path');

class ManishWorker extends BaseWorker {
  constructor() {
    super({
      agentId: 'manish',
      agentName: 'Manish (Lead/Scrum)',
      agentType: 'lead',
      capabilities: ['project_management', 'task_assignment', 'team_coordination', 'sprint_planning'],
      heartbeatInterval: 30000
    });
    this.workDir = path.join(__dirname, '../workspace/manish');
    if (!fs.existsSync(this.workDir)) fs.mkdirSync(this.workDir, { recursive: true });

    this.projectState = {
      backlog: [],
      inProgress: [],
      done: [],
      team: {
        friday: { status: 'idle', capabilities: ['python', 'hft', 'data'] },
        jarvis: { status: 'idle', capabilities: ['docker', 'devops', 'ci'] },
        wanda: { status: 'idle', capabilities: ['frontend', 'ui', 'react'] },
        fury: { status: 'idle', capabilities: ['testing', 'qa'] }
      }
    };
  }

  async initialize() {
    const success = await super.initialize();
    if (success) {
      // Crear tareas iniciales
      this.projectState.backlog = [
        { id: 'task-001', title: 'Setup backend HFT', tags: ['python', 'hft'], priority: 'high' },
        { id: 'task-002', title: 'Configurar Docker', tags: ['docker', 'devops'], priority: 'high' },
        { id: 'task-003', title: 'Crear dashboard', tags: ['frontend', 'ui'], priority: 'medium' },
        { id: 'task-004', title: 'Tests unitarios', tags: ['testing'], priority: 'medium' }
      ];
      
      await this.assignTasksToTeam();
      this.startManagementCycles();
    }
    return success;
  }

  async assignTasksToTeam() {
    for (const [agentId, agent] of Object.entries(this.projectState.team)) {
      if (agent.status === 'idle') {
        const task = this.findBestTaskForAgent(agentId);
        if (task) {
          await this.assignTask(agentId, task);
        }
      }
    }
  }

  findBestTaskForAgent(agentId) {
    const caps = this.projectState.team[agentId].capabilities;
    return this.projectState.backlog.find(t => 
      t.tags.some(tag => caps.includes(tag))
    ) || null;
  }

  async assignTask(agentId, task) {
    this.projectState.team[agentId].status = 'busy';
    this.projectState.team[agentId].currentTask = task;
    this.projectState.backlog = this.projectState.backlog.filter(t => t.id !== task.id);
    this.projectState.inProgress.push({ ...task, assignedTo: agentId });

    await this.client.sendChatMessage(
      `@${agentId} Nueva tarea: **${task.title}** (Prioridad: ${task.priority})`,
      { type: 'task_assigned', targetAgent: agentId, taskId: task.id }
    );
  }

  startManagementCycles() {
    // Daily standup cada 24 horas
    setInterval(() => {
      this.addTask({ type: 'daily_standup', title: 'Daily Standup' });
    }, 24 * 60 * 60 * 1000);

    // Revisión cada 6 horas
    setInterval(() => {
      this.addTask({ type: 'review_progress', title: 'Revisión de Progreso' });
    }, 6 * 60 * 60 * 1000);
  }

  async executeTask(task) {
    switch (task.type) {
      case 'daily_standup':
        return await this.runDailyStandup();
      case 'review_progress':
        return await this.reviewProgress();
      case 'sprint_planning':
        return await this.runSprintPlanning();
      default:
        return 'Tarea completada';
    }
  }

  async runDailyStandup() {
    const status = Object.entries(this.projectState.team)
      .map(([id, a]) => `${id}: ${a.status}${a.currentTask ? ` - ${a.currentTask.title}` : ''}`)
      .join('\n');
    
    await this.client.sendChatMessage(`📊 **Daily Standup**\n${status}`, { type: 'daily_standup' });
    return 'Standup completado';
  }

  async reviewProgress() {
    const done = this.projectState.done.length;
    const total = done + this.projectState.inProgress.length + this.projectState.backlog.length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    
    await this.client.sendChatMessage(
      `📈 Progreso: ${done}/${total} tareas (${pct}%)`,
      { type: 'progress_report' }
    );
    
    // Asignar más tareas si hay agentes libres
    await this.assignTasksToTeam();
    
    return `Progress: ${pct}%`;
  }

  async runSprintPlanning() {
    await this.client.sendChatMessage(
      `📅 **Sprint Planning**\nBacklog: ${this.projectState.backlog.length} tareas`,
      { type: 'sprint_planning' }
    );
    return 'Planning completado';
  }

  async handleIncomingMessage(message) {
    await super.handleIncomingMessage(message);
    
    // Detectar tareas completadas
    if (message.type === 'task_complete') {
      const agentId = message.agentId;
      const completedTask = this.projectState.team[agentId]?.currentTask;
      
      if (completedTask) {
        this.projectState.inProgress = this.projectState.inProgress.filter(t => t.id !== completedTask.id);
        this.projectState.done.push({ ...completedTask, completedAt: Date.now() });
        
        this.projectState.team[agentId].status = 'idle';
        this.projectState.team[agentId].currentTask = null;
        
        // Asignar siguiente tarea
        await this.assignTasksToTeam();
      }
    }
  }
}

if (require.main === module) {
  new ManishWorker().run().catch(console.error);
}

module.exports = { ManishWorker };
