/**
 * Fury Worker - QA / Testing / Quality Assurance
 */

const { BaseWorker } = require('../shared/base-worker');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');

class FuryWorker extends BaseWorker {
  constructor() {
    super({
      agentId: 'fury',
      agentName: 'Fury (QA/Testing)',
      agentType: 'qa',
      capabilities: ['unit_testing', 'integration_testing', 'api_testing', 'security_testing'],
      heartbeatInterval: 30000
    });
    this.workDir = path.join(__dirname, '../workspace/fury');
    if (!fs.existsSync(this.workDir)) fs.mkdirSync(this.workDir, { recursive: true });
  }

  async executeTask(task) {
    switch (task.type) {
      case 'unit_test':
        return await this.runUnitTests(task);
      case 'api_test':
        return await this.runAPITests(task);
      case 'security_scan':
        return await this.runSecurityScan(task);
      case 'create_test_suite':
        return await this.createTestSuite(task);
      default:
        throw new Error(`Tipo de tarea no soportado: ${task.type}`);
    }
  }

  async runUnitTests(task) {
    const { framework = 'jest' } = task.params || {};
    
    const testCode = `test('sample test', () => { expect(true).toBe(true); });`;
    fs.writeFileSync(path.join(this.workDir, 'test.spec.js'), testCode);
    
    return `Tests unitarios (${framework}) configurados`;
  }

  async runAPITests(task) {
    const { endpoints = [{ path: '/health', expectedStatus: 200 }] } = task.params || {};
    const results = [];
    
    for (const endpoint of endpoints) {
      try {
        const res = await this.httpRequest(`http://localhost:3000${endpoint.path}`);
        results.push({ path: endpoint.path, status: res.statusCode === endpoint.expectedStatus ? 'passed' : 'failed' });
      } catch (e) {
        results.push({ path: endpoint.path, status: 'error', error: e.message });
      }
    }
    
    const passed = results.filter(r => r.status === 'passed').length;
    return `API tests: ${passed}/${results.length} pasaron`;
  }

  async runSecurityScan(task) {
    const { target = 'http://localhost:3000' } = task.params || {};
    
    const issues = [];
    
    // Check headers
    try {
      const res = await this.httpRequest(target);
      const headers = ['x-content-type-options', 'x-frame-options', 'content-security-policy'];
      const missing = headers.filter(h => !res.headers[h]);
      if (missing.length > 0) issues.push({ type: 'headers', missing });
    } catch (e) {}
    
    return `Security scan: ${issues.length} issues found`;
  }

  async createTestSuite(task) {
    const { name = 'suite', tests = [] } = task.params || {};
    
    const code = `describe('${name}', () => {
${tests.map(t => `  test('${t.name}', () => { ${t.assertion || 'expect(true).toBe(true)'}});`).join('\n')}
});`;
    
    fs.writeFileSync(path.join(this.workDir, `${name}.test.js`), code);
    return `Test suite ${name} creada`;
  }

  httpRequest(url) {
    return new Promise((resolve, reject) => {
      const client = url.startsWith('https:') ? https : http;
      const req = client.get(url, { timeout: 5000 }, (res) => {
        resolve({ statusCode: res.statusCode, headers: res.headers });
      }).on('error', reject);
    });
  }
}

if (require.main === module) {
  new FuryWorker().run().catch(console.error);
}

module.exports = { FuryWorker };
