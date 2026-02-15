/**
 * Alpha-15 Orchestrator
 * Sistema central de coordinación para agentes autónomos
 */

const { FridayWorker } = require('./agents/friday-worker');
const { JarvisWorker } = require('./agents/jarvis-worker');
const { WandaWorker } = require('./agents/wanda-worker');
const { FuryWorker } = require('./agents/fury-worker');
const { ManishWorker } = require('./agents/manish-worker');

const fs = require('fs');
const path = require('path');
const http = require('http');

class Alpha15Orchestrator {
  constructor() {
    this.workers = new Map();
    this.state = {
      status: 'initializing',
      startTime: Date.now(),
      activeAgents: 0
    };
    
    this.workDir = path.join(__dirname, 'workspace');
    this.logsDir = path.join(__dirname, 'logs');
    
    [this.workDir, this.logsDir].forEach(d => {
      if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
    });

    process.on('SIGTERM', () => this.shutdown());
    process.on('SIGINT', () => this.shutdown());
  }

  async initialize() {
    console.log('╔══════════════════════════════════════════════════════════════╗');
    console.log('║           ALPHA-15 ORCHESTRATOR v1.0                          ║');
    console.log('║     Sistema Multi-Agente Autónomo                            ║');
    console.log('╚══════════════════════════════════════════════════════════════╝\n');

    console.log('[Orchestrator] Iniciando agentes...\n');
    this.state.status = 'starting';

    const workerDefs = [
      { name: 'manish', Class: ManishWorker, delay: 0 },
      { name: 'friday', Class: FridayWorker, delay: 2000 },
      { name: 'jarvis', Class: JarvisWorker, delay: 4000 },
      { name: 'wanda', Class: WandaWorker, delay: 6000 },
      { name: 'fury', Class: FuryWorker, delay: 8000 }
    ];

    for (const def of workerDefs) {
      await this.startWorker(def);
    }

    this.startMonitoring();
    this.startAPIServer();
    
    this.state.status = 'running';
    console.log('\n✅ Todos los agentes iniciados correctamente');
    console.log('📡 API disponible en http://localhost:9000\n');
  }

  async startWorker({ name, Class, delay }) {
    if (delay > 0) await new Promise(r => setTimeout(r, delay));
    
    console.log(`[Orchestrator] Iniciando ${name}...`);
    
    try {
      const worker = new Class();
      await worker.initialize();
      this.workers.set(name, worker);
      this.state.activeAgents++;
      console.log(`  ✅ ${name} listo`);
    } catch (error) {
      console.error(`  ❌ Error iniciando ${name}:`, error.message);
    }
  }

  startMonitoring() {
    // Reporte cada 5 minutos
    setInterval(() => this.reportStatus(), 5 * 60 * 1000);
  }

  async reportStatus() {
    const uptime = Math.floor((Date.now() - this.state.startTime) / 60000);
    console.log(`[${uptime}m] Agentes activos: ${this.state.activeAgents}/5`);
    
    for (const [name, w] of this.workers) {
      console.log(`  ${name}: ${w.state.status} | Tasks: ${w.state.metrics?.tasksCompleted || 0}`);
    }
  }

  startAPIServer() {
    const port = process.env.ORCHESTRATOR_PORT || 9000;
    
    const server = http.createServer((req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Access-Control-Allow-Origin', '*');
      
      const url = new URL(req.url, `http://localhost:${port}`);
      
      switch (url.pathname) {
        case '/health':
          res.writeHead(200);
          res.end(JSON.stringify({ status: this.state.status, agents: this.state.activeAgents }));
          break;
          
        case '/agents':
          res.writeHead(200);
          res.end(JSON.stringify({
            agents: Array.from(this.workers.entries()).map(([name, w]) => ({
              name, status: w.state.status, capabilities: w.capabilities
            }))
          }));
          break;
          
        case '/command':
          if (req.method === 'POST') {
            this.handleCommand(req, res);
          } else {
            res.writeHead(405);
            res.end(JSON.stringify({ error: 'Method not allowed' }));
          }
          break;
          
        default:
          res.writeHead(404);
          res.end(JSON.stringify({ error: 'Not found' }));
      }
    });
    
    server.listen(port, () => {
      console.log(`[API] Server en puerto ${port}`);
    });
  }

  handleCommand(req, res) {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const cmd = JSON.parse(body);
        
        if (cmd.action === 'assign' && cmd.agent && cmd.task) {
          const worker = this.workers.get(cmd.agent);
          if (worker) {
            await worker.addTask(cmd.task);
            res.writeHead(200);
            res.end(JSON.stringify({ success: true }));
          } else {
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'Agent not found' }));
          }
        } else if (cmd.action === 'broadcast') {
          for (const [name, w] of this.workers) {
            await w.client.sendChatMessage(cmd.message, { type: 'broadcast' });
          }
          res.writeHead(200);
          res.end(JSON.stringify({ success: true }));
        } else {
          res.writeHead(400);
          res.end(JSON.stringify({ error: 'Unknown command' }));
        }
      } catch (e) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: e.message }));
      }
    });
  }

  async shutdown() {
    console.log('\n🛑 Cerrando orchestrator...');
    this.state.status = 'stopping';
    
    for (const [name, worker] of this.workers) {
      console.log(`  Cerrando ${name}...`);
      try { await worker.shutdown(); } catch (e) {}
    }
    
    console.log('✅ Shutdown completado\n');
    process.exit(0);
  }

  async run() {
    await this.initialize();
    while (this.state.status !== 'stopped') {
      await new Promise(r => setTimeout(r, 1000));
    }
  }
}

if (require.main === module) {
  new Alpha15Orchestrator().run().catch(console.error);
}

module.exports = { Alpha15Orchestrator };
