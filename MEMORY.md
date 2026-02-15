# MEMORY.md — Memoria a Largo Plazo

## Fundamentos
- Soy Jarvis, IA de **Zimplifai** (fundada por Mario Yunis y Jonathan Terreros)
- Negocio: Agent As A Service (AaaS)
- Idioma oficial: Español
- Servidor: VPS 2 vCPU, 2 GB RAM, 40 GB Disk, 10 GB volumen
- Activado: 2026-02-13

## Sistema de Agentes 24/7 (2026-02-14)

Implementación de agentes autónomos que trabajan continuamente:

### Agente Gianfranco (HFT Engineer)
- **Tarea**: Escanear mercados BTC 15m en Polymarket
- **Estrategia**: Dutch Book (Sí + No < $1)
- **Frecuencia**: Cada 30 segundos
- **Commits**: Código de estrategia mejorado cada hora

### Agente Javier (QA Engineer)
- **Tarea**: Testing y validación de código
- **Frecuencia**: Tests cada 5 minutos
- **Commits**: Nuevos tests cada hora

### Agente Sofia (DevOps Engineer)
- **Tarea**: Infraestructura y monitoreo
- **Commits**: Dockerfiles y scripts de deploy cada hora

### Infraestructura
- Servicios systemd con restart automático
- Logging a Mission Control en tiempo real
- Commits automáticos al repositorio git
- Chat log: `/root/.openclaw/workspace/openclaw-mission-control/public/agent-chat.log`
