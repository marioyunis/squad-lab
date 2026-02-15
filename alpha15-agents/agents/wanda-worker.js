/**
 * Wanda Worker - Frontend / Dashboard / UI
 */

const { BaseWorker } = require('../shared/base-worker');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class WandaWorker extends BaseWorker {
  constructor() {
    super({
      agentId: 'wanda',
      agentName: 'Wanda (Frontend/Dashboard)',
      agentType: 'frontend',
      capabilities: ['react_development', 'dashboard_creation', 'ui_components', 'data_visualization'],
      heartbeatInterval: 30000
    });
    this.workDir = path.join(__dirname, '../workspace/wanda');
    if (!fs.existsSync(this.workDir)) fs.mkdirSync(this.workDir, { recursive: true });
  }

  async executeTask(task) {
    switch (task.type) {
      case 'create_react_app':
        return await this.createReactApp(task);
      case 'create_dashboard':
        return await this.createDashboard(task);
      case 'create_component':
        return await this.createComponent(task);
      default:
        throw new Error(`Tipo de tarea no soportado: ${task.type}`);
    }
  }

  async createReactApp(task) {
    const { projectName = 'dashboard' } = task.params || {};
    const projectPath = path.join(this.workDir, projectName);
    
    fs.mkdirSync(projectPath, { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'src', 'components'), { recursive: true });
    
    fs.writeFileSync(path.join(projectPath, 'package.json'), JSON.stringify({
      name: projectName,
      version: '0.1.0',
      dependencies: { react: '^18.2.0', 'react-dom': '^18.2.0', 'react-scripts': '5.0.1' },
      scripts: { start: 'react-scripts start', build: 'react-scripts build' }
    }, null, 2));
    
    fs.writeFileSync(path.join(projectPath, 'src', 'App.js'), `import React from 'react';
export default function App() {
  return <div><h1>${projectName}</h1><p>Powered by Wanda</p></div>;
}`);

    return `React app ${projectName} creada en ${projectPath}`;
  }

  async createDashboard(task) {
    const { title = 'Dashboard', widgets = [] } = task.params || {};
    const dashPath = path.join(this.workDir, 'src', 'Dashboard.js');
    
    fs.mkdirSync(path.dirname(dashPath), { recursive: true });
    
    const widgetList = widgets.length > 0 ? widgets.map(w => `<div className="widget">${w.title}</div>`).join('\n') : '<div className="widget">Metrics</div>';
    
    const code = `import React from 'react';
export default function Dashboard() {
  return (
    <div className="dashboard">
      <h1>${title}</h1>
      <div className="grid">${widgetList}</div>
    </div>
  );
}`;
    
    fs.writeFileSync(dashPath, code);
    return `Dashboard ${title} creado`;
  }

  async createComponent(task) {
    const { name = 'Component', props = [] } = task.params || {};
    
    const code = `import React from 'react';
export default function ${name}({ ${props.join(', ')} }) {
  return <div className="${name.toLowerCase()}">${name} Component</div>;
}`;
    
    fs.writeFileSync(path.join(this.workDir, `${name}.js`), code);
    return `Componente ${name} creado`;
  }
}

if (require.main === module) {
  new WandaWorker().run().catch(console.error);
}

module.exports = { WandaWorker };
