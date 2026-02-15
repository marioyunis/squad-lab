# Protocolo de Reportes - Agente Login

## Formato de Reporte
Cada agente debe escribir su reporte en formato:

```
AGENTE_LOGIN_[N]_[TIMESTAMP_UNIX]
ESTADO: [INICIANDO|ANALIZANDO|ESPERANDO|APLICANDO_FIX|COMPLETADO|ERROR]
PROGRESO: [0-100]%
ISSUES: [lista separada por comas o 'NINGUNO']
FIX_PROPUESTO: [descripción o 'N/A']
DEPENDENCIAS: [lista de agentes bloqueantes o 'NINGUNA']
DETALLES: [información adicional]
---
```

## Archivos de Estado por Agente
- Agente 1: `agente_login_1.status`
- Agente 2: `agente_login_2.status`
- Agente 3: `agente_login_3.status`

## Comandos del Coordinador
Los agentes deben monitorear `coordinador_cmd.txt` para:
- `AUTORIZAR_FIX_[N]`: Autorizar fix del agente N
- `PAUSAR_[N]`: Pausar trabajo del agente N
- `CONTINUAR_[N]`: Continuar trabajo
- `PRIORIDAD_[N]`: Cambiar prioridad
- `SINCRONIZAR`: Sincronización general

## Protección Dashboard
⚠️ NUNCA modificar:
- `/dashboard/*`
- Archivos de configuración del sistema
- Variables de entorno de OpenClaw
