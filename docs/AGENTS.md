# Agentes - Configuración y Control de Tokens

## 🧠 Política de Memoria (Anti-170K Tokens)

### Principio
**"Externaliza o muere"**: Todo conocimiento persistente debe ir al repo, no quedarse en contexto.

### Estructura de Memoria por Agente

Cada agente tiene en su workspace:

```
/workspace/docs/
├── STATUS.md      # Estado actual de tareas
├── DECISIONS.md   # Decisiones técnicas
├── TASKS.md       # Plan de trabajo
└── CHANGELOG.md   # Cambios realizados
```

### Ciclo de Vida de Sesión

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   START     │────▶│   WORK      │────▶│   RESET     │
│  (leer docs)│     │  (ejecutar) │     │ (guardar)   │
└─────────────┘     └─────────────┘     └──────┬──────┘
      ▲─────────────────────────────────────────┘
```

1. **Al iniciar**: Leer docs/STATUS.md y docs/TASKS.md
2. **Durante trabajo**: Solo mantener objetivo + estado actual
3. **Al resetear**: Guardar todo a docs/ antes de limpiar contexto

## 📊 Límites por Agente

| Agente | Token Limit | Reset Interval | Contexto Máx |
|--------|-------------|----------------|--------------|
| PM | 20,000 | 10 interacciones | Objetivo + Plan |
| Backend | 25,000 | 15 interacciones | Objetivo + Código actual |
| Frontend | 25,000 | 15 interacciones | Objetivo + Código actual |
| DevOps | 20,000 | 10 interacciones | Objetivo + Infra actual |
| QA | 20,000 | 12 interacciones | Objetivo + Tests pendientes |
| Docs | 15,000 | 8 interacciones | Objetivo + Docs pendientes |

### ¿Qué NO guardar en contexto?

❌ Historial completo de comandos  
❌ Output de logs largos  
❌ Conversaciones pasadas  
❌ Código que ya está en el repo  

### ¿Qué SÍ guardar en contexto?

✅ Objetivo actual de la tarea  
✅ Estado actual ("compilando", "testeando")  
✅ Decisiones pendientes de tomar  
✅ Links a commits/PRs relevantes  

## 🔄 Proceso de Reset

Cuando un agente alcanza su límite:

1. **Compresión**: Resumir trabajo realizado
2. **Persistencia**: Guardar a docs/STATUS.md
3. **Limpieza**: Archivar conversación antigua
4. **Continuación**: Cargar solo estado resumido

### Ejemplo de STATUS.md

```markdown
# Status Agent-Backend

## Tarea Actual
Implementar endpoint /health

## Progreso
- [x] Definir schema
- [x] Implementar handler
- [ ] Tests unitarios (en progreso)

## Decisiones
- Usar FastAPI sobre Express (performance)

## Links
- Commit: abc123
- PR: #5

## Próximos Pasos
1. Terminar tests
2. Solicitar review QA
```

## 🛡️ Tool Allowlist por Agente

### PM (🎯) - Solo lectura/planning
```json
["read", "web_search", "web_fetch", "memory_search"]
```

### Backend (⚙️) - Desarrollo
```json
["read", "write", "edit", "exec", "web_search"]
```

### Frontend (🎨) - Desarrollo
```json
["read", "write", "edit", "exec", "web_search"]
```

### DevOps (☁️) - Infra completa
```json
["read", "write", "edit", "exec", "docker", "web_search"]
```

### QA (🔍) - Testing
```json
["read", "write", "edit", "exec", "web_search"]
```

### Docs (📝) - Documentación
```json
["read", "write", "edit", "web_search"]
```

## 🚀 Comandos de Operación

```bash
# Ver logs de un agente
docker logs squad-backend -f

# Ejecutar comando en agente
docker exec squad-backend python3 -m pytest

# Reset manual de agente
docker restart squad-backend

# Estado de todos los agentes
docker-compose -f /opt/openclaw/compose/docker-compose.agents.yml ps
```

## 📈 Métricas

Monitorear en `/opt/openclaw/logs/<agente>/`:
- `agent.log` - Actividad
- `tokens.log` - Uso de tokens
- `context.log` - Resets de contexto

---

**Regla de Oro**: Si no está en el repo, no existe.
