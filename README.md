# Squad Lab - Multi-Agent Development Team

Equipo de desarrollo multi-agente con OpenClaw, sandboxes aislados y GitHub como fuente de verdad.

## 🎯 Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                     SQUAD LAB                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐       │
│  │ Agent   │  │ Agent   │  │ Agent   │  │ Agent   │       │
│  │ PM      │  │ Backend │  │ Frontend│  │ DevOps  │       │
│  │ 🎯      │  │ ⚙️      │  │ 🎨      │  │ ☁️      │       │
│  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘       │
│       │            │            │            │             │
│  ┌────┴────┐  ┌────┴────┐  ┌────┴────┐  ┌────┴────┐       │
│  │ Agent   │  │ Agent   │  │         │  │         │       │
│  │ QA      │  │ Docs    │  │         │  │         │       │
│  │ 🔍      │  │ 📝      │  │         │  │         │       │
│  └────┬────┘  └────┬────┘  └─────────┘  └─────────┘       │
│       │            │                                       │
│       └────────────┴──────────────────┐                   │
│                                       │                     │
│                              ┌────────┴────────┐           │
│                              │  openclaw_net   │           │
│                              │  (Docker Net)   │           │
│                              └────────┬────────┘           │
│                                       │                     │
│                              ┌────────┴────────┐           │
│                              │ OpenClaw Gateway│           │
│                              │   (Puerto 18789)│           │
│                              └─────────────────┘           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 👥 Agentes

| Agente | Rol | Emoji | Tools | Mem/CPU |
|--------|-----|-------|-------|---------|
| Agent-PM | Product Manager | 🎯 | read, search (no exec) | 512m / 0.5 |
| Agent-Backend | Backend Dev | ⚙️ | full dev (no docker) | 768m / 0.75 |
| Agent-Frontend | Frontend Dev | 🎨 | full dev (no docker) | 768m / 0.75 |
| Agent-DevOps | DevOps Engineer | ☁️ | full + docker | 512m / 0.5 |
| Agent-QA | QA Engineer | 🔍 | test + validation | 512m / 0.5 |
| Agent-Docs | Documentation | 📝 | read + write docs | 384m / 0.25 |

## 🚀 Quick Start

```bash
# Iniciar todos los agentes
cd /opt/openclaw/compose
docker-compose -f docker-compose.agents.yml up -d

# Ver estado
docker-compose -f docker-compose.agents.yml ps

# Logs de un agente
docker logs -f squad-backend
```

## 📁 Estructura

```
/opt/openclaw/
├── compose/
│   ├── docker-compose.agents.yml
│   └── agents/
│       ├── pm/{Dockerfile,init.sh}
│       ├── backend/{Dockerfile,init.sh}
│       ├── frontend/{Dockerfile,init.sh}
│       ├── devops/{Dockerfile,init.sh}
│       ├── qa/{Dockerfile,init.sh}
│       └── docs/{Dockerfile,init.sh}
├── config/
│   ├── agent-pm.json
│   ├── agent-backend.json
│   ├── agent-frontend.json
│   ├── agent-devops.json
│   ├── agent-qa.json
│   └── agent-docs.json
├── workspaces/
│   ├── agent-pm/
│   ├── agent-backend/
│   ├── agent-frontend/
│   ├── agent-devops/
│   ├── agent-qa/
│   └── agent-docs/
├── logs/
├── runbooks/
└── secrets/
```

## 🔒 Seguridad

- Cada agente corre en su propio contenedor
- Red dedicada `openclaw_net` para aislamiento
- Tool allowlist/denylist por rol
- Límites de recursos (memoria/CPU)
- Secrets en `/opt/openclaw/secrets` (chmod 700)

## 📝 Documentación

- [Runbook](docs/RUNBOOK.md) - Operación diaria
- [Arquitectura](docs/ARCHITECTURE.md) - Detalles técnicos
- [Agentes](docs/AGENTS.md) - Configuración de agentes
- [CI/CD](docs/CI.md) - Integración continua

## 🤝 Workflow

1. **PM** crea tareas en `docs/TASKS.md`
2. **Backend/Frontend** desarrollan en sus workspaces
3. **QA** valida con tests
4. **DevOps** deploya
5. **Docs** actualiza documentación
6. Todo se commitea al repo

## 📊 Monitoreo

```bash
# Estado de agentes
./scripts/status.sh

# Uso de recursos
docker stats --no-stream

# Logs centralizados
tail -f /opt/openclaw/logs/*/agent.log
```

## ⚡ Control de Costos (Anti-170K)

Cada agente tiene:
- **Token limit**: 15K-25K según rol
- **Context reset**: cada 8-15 interacciones
- **External memory**: archivos en `/workspace/docs/`

Ver [docs/AGENTS.md](docs/AGENTS.md) para detalles.

---

**Repo**: https://github.com/marioyunis/squad-lab  
**VPS**: Ubuntu 24.04 @ OpenClaw
