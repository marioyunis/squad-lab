# 🤖 Alpha-15 Agent System

Sistema multi-agente autónomo para gestión de proyectos tecnológicos. Cada agente opera como un proceso independiente 24/7, ejecuta código real, reporta progreso cada 30 segundos y se coordina con otros agentes.

## 🎭 Agentes

| Agente | Rol | Capacidades | Archivo |
|--------|-----|-------------|---------|
| **Friday** | Backend/HFT | Python, algoritmos trading, análisis de datos | `agents/friday-worker.js` |
| **Jarvis** | DevOps/Docker | Contenedores, CI/CD, infraestructura | `agents/jarvis-worker.js` |
| **Wanda** | Frontend/Dashboard | React, UI/UX, dashboards | `agents/wanda-worker.js` |
| **Fury** | QA/Testing | Testing unitario, API, seguridad | `agents/fury-worker.js` |
| **Manish** | Lead/Scrum | Gestión de proyecto, asignación de tareas | `agents/manish-worker.js` |

## 🚀 Inicio Rápido

```bash
cd alpha15-agents
npm install
npm start
```

## 📂 Estructura del Proyecto

```
alpha15-agents/
├── orchestrator.js              # Coordinador central
├── package.json
├── README.md
├── start.sh                     # Script de inicio
├── agents/
│   ├── friday-worker.js         # Backend Python/HFT
│   ├── jarvis-worker.js         # DevOps/Docker
│   ├── wanda-worker.js          # Frontend/Dashboard
│   ├── fury-worker.js           # QA/Testing
│   └── manish-worker.js         # Lead/Scrum
├── shared/
│   ├── convex-client.js         # Cliente Convex (chat/tareas)
│   └── base-worker.js           # Clase base para workers
└── workspace/                   # Workspace de cada agente
    ├── friday/
    ├── jarvis/
    ├── wanda/
    ├── fury/
    └── manish/
```

## 📡 API del Orchestrator

Puerto: `9000`

```bash
# Health check
curl http://localhost:9000/health

# Listar agentes
curl http://localhost:9000/agents

# Asignar tarea
curl -X POST http://localhost:9000/command \
  -H "Content-Type: application/json" \
  -d '{"action":"assign","agent":"friday","task":{"type":"python_script","title":"Test","code":"print(1+1)"}}'

# Broadcast a todos
curl -X POST http://localhost:9000/command \
  -H "Content-Type: application/json" \
  -d '{"action":"broadcast","message":"📢 Hola equipo"}'
```

## 🔄 Funcionamiento

1. **Orchestrator** inicia todos los agentes con staggered delays (0s, 2s, 4s, 6s, 8s)
2. **Manish** (Lead) crea backlog inicial y asigna tareas según capacidades
3. Cada agente reporta **heartbeat cada 30 segundos** al chat de Convex
4. Los agentes escuchan mensajes vía polling cada 10 segundos para coordinación
5. Al completar tarea, agente notifica y Manish asigna la siguiente

## 📋 Tipos de Tareas

### Friday (Backend)
- `python_script` - Ejecuta código Python real
- `hft_backtest` - Simula backtesting de estrategias
- `data_analysis` - Análisis de datos

### Jarvis (DevOps)
- `build_image` - Crea Dockerfile y build
- `create_compose` - Genera docker-compose.yml
- `ci_pipeline` - Ejecuta pasos de CI

### Wanda (Frontend)
- `create_react_app` - Crea proyecto React
- `create_dashboard` - Genera componente dashboard
- `create_component` - Crea componente React

### Fury (QA)
- `unit_test` - Configura tests
- `api_test` - Test endpoints HTTP
- `security_scan` - Escanea headers y vulnerabilidades
- `create_test_suite` - Genera suite de tests

### Manish (Lead)
- `daily_standup` - Reporte de estado
- `review_progress` - Métricas de sprint
- `sprint_planning` - Planificación

## ⚙️ Configuración

Variables de entorno:

```bash
# Convex (opcional - funciona en modo MOCK sin esto)
CONVEX_URL=https://tu-deployment.convex.cloud
CONVEX_API_KEY=sk_...

# Orchestrator
ORCHESTRATOR_PORT=9000
```

## 🧪 Testing

```bash
# Iniciar orchestrator
npm start

# Ver estado
curl http://localhost:9000/health

# Ver agentes activos
curl http://localhost:9000/agents
```

## 📝 Logs

Los logs se guardan en `logs/` con timestamp.

## 🛠️ Desarrollo

Para extender un agente:
1. Editar archivo en `agents/[agente]-worker.js`
2. Agregar caso en método `executeTask()`
3. Implementar lógica

Para crear nuevo agente:
1. Crear archivo en `agents/nombre-worker.js`
2. Extender `BaseWorker`
3. Registrar en `orchestrator.js`

## 📄 Licencia

MIT
