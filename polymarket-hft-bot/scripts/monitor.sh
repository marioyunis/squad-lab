#!/bin/bash
# Monitoring Script - Sofia Agent
# Fecha: 2026-02-14T23:14:33.430199

LOG_FILE="/var/log/hft-bot/monitor.log"
mkdir -p /var/log/hft-bot

echo "[$(date)] Iniciando monitoreo..." >> $LOG_FILE

# Verificar servicios
SERVICES=("gianfranco-agent" "javier-agent" "valentina-agent")

for service in "${SERVICES[@]}"; do
    if systemctl is-active --quiet $service; then
        echo "[$(date)] ✅ $service activo" >> $LOG_FILE
    else
        echo "[$(date)] ❌ $service caído - reiniciando..." >> $LOG_FILE
        systemctl restart $service
    fi
done

# Verificar oportunidades
if [ -f "/root/.openclaw/workspace/polymarket-hft-bot/data/opportunities.json" ]; then
    COUNT=$(cat /root/.openclaw/workspace/polymarket-hft-bot/data/opportunities.json | grep -o '"profit"' | wc -l)
    echo "[$(date)] 📊 Oportunidades encontradas: $COUNT" >> $LOG_FILE
fi
