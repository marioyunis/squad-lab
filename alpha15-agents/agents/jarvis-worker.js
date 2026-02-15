/**
 * Jarvis Worker - DevOps / Docker / Infrastructure
 */

const { BaseWorker } = require('../shared/base-worker');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class JarvisWorker extends BaseWorker {
  constructor() {
    super({
      agentId: 'jarvis',
      agentName: 'Jarvis (DevOps/Docker)',
      agentType: 'devops',
      capabilities: ['docker_management', 'ci_cd_pipelines', 'infrastructure', 'nginx_config'],
      heartbeatInterval: 30000
    });
    this.workDir = path.join(__dirname, '../workspace/jarvis');
    if (!fs.existsSync(this.workDir)) fs.mkdirSync(this.workDir, { recursive: true });
  }

  async executeTask(task) {
    switch (task.type) {
      case 'build_image':
        return await this.buildDockerImage(task);
      case 'create_compose':
        return await this.createDockerCompose(task);
      case 'ci_pipeline':
        return await this.runCIPipeline(task);
      default:
        throw new Error(`Tipo de tarea no soportado: ${task.type}`);
    }
  }

  async execCommand(command, options = {}) {
    return new Promise((resolve, reject) => {
      const child = spawn('bash', ['-c', command], {
        cwd: options.cwd || this.workDir,
        timeout: options.timeout || 120000
      });
      let stdout = '', stderr = '';
      child.stdout.on('data', (data) => stdout += data);
      child.stderr.on('data', (data) => stderr += data);
      child.on('close', (code) => {
        if (code === 0 || options.allowError) resolve({ stdout, stderr, code });
        else reject(new Error(`Exit ${code}: ${stderr}`));
      });
    });
  }

  async buildDockerImage(task) {
    const { imageName = 'app', tag = 'latest' } = task.params || {};
    
    const dockerfile = `FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm install
CMD ["node", "index.js"]`;
    
    fs.writeFileSync(path.join(this.workDir, 'Dockerfile'), dockerfile);
    
    try {
      await this.execCommand(`docker build -t ${imageName}:${tag} .`, { timeout: 300000 });
      return `Imagen ${imageName}:${tag} construida`;
    } catch (e) {
      return `Dockerfile creado (docker no disponible: ${e.message})`;
    }
  }

  async createDockerCompose(task) {
    const { services = {} } = task.params || {};
    
    const compose = {
      version: '3.8',
      services: services.app || {
        app: { build: '.', ports: ['3000:3000'] }
      }
    };
    
    const yaml = JSON.stringify(compose, null, 2).replace(/"([^"]+)":/g, '$1:');
    fs.writeFileSync(path.join(this.workDir, 'docker-compose.yml'), yaml);
    
    return 'docker-compose.yml creado';
  }

  async runCIPipeline(task) {
    const { steps = [{ name: 'test', command: 'echo "Running tests"' }] } = task.params || {};
    
    for (const step of steps) {
      await this.client.sendChatMessage(`⏳ CI: ${step.name}`, { type: 'task_progress' });
      await this.execCommand(step.command, { allowError: true });
    }
    
    return `Pipeline: ${steps.length} pasos ejecutados`;
  }
}

if (require.main === module) {
  new JarvisWorker().run().catch(console.error);
}

module.exports = { JarvisWorker };
