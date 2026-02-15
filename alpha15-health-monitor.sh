#!/bin/bash
# Alpha-15 Health Monitor - Revisa estado cada 30 minutos
# Guarda logs en /tmp/alpha15-health.log

LOG_FILE="/tmp/alpha15-health.log"
TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')

log() {
    echo "[$TIMESTAMP] $1" | tee -a $LOG_FILE
}

log "=========================================="
log "🔍 HEALTH CHECK - Alpha-15 System"
log "=========================================="

# Contador de errores
ERRORS=0

# 1. Verificar Mission Control (Puerto 5173)
if ss -tlnp | grep -q ':5173'; then
    log "✅ Mission Control (5173): OK"
else
    log "❌ Mission Control (5173): CAÍDO - Reiniciando..."
    cd /root/.openclaw/workspace/openclaw-mission-control
    nohup npx vite --host 0.0.0.0 --port 5173 > /tmp/vite-mission.log 2>&1 &
    sleep 5
    ((ERRORS++))
fi

# 2. Verificar Convex Backend (Puerto 3210)
if ss -tlnp | grep -q ':3210'; then
    log "✅ Convex Backend (3210): OK"
else
    log "❌ Convex Backend (3210): CAÍDO - Reiniciando..."
    cd /root/.openclaw/workspace/openclaw-mission-control
    nohup npx convex dev > /tmp/convex.log 2>&1 &
    sleep 10
    ((ERRORS++))
fi

# 3. Verificar Dashboard (Puerto 8888)
if ss -tlnp | grep -q ':8888'; then
    log "✅ Alpha-15 Dashboard (8888): OK"
else
    log "❌ Dashboard (8888): CAÍDO - Reiniciando..."
    cd /root/.openclaw/workspace/alpha15-project/frontend
    nohup python3 -m http.server 8888 --bind 0.0.0.0 > /tmp/dashboard-server.log 2>&1 &
    sleep 3
    ((ERRORS++))
fi

# 4. Verificar .env.local (crítico para Mission Control)
ENV_FILE="/root/.openclaw/workspace/openclaw-mission-control/.env.local"
if grep -q "VITE_CONVEX_URL=http://127.0.0.1:3210" $ENV_FILE; then
    log "⚠️  .env.local tiene IP incorrecta (127.0.0.1) - Corrigiendo..."
    sed -i 's|VITE_CONVEX_URL=http://127.0.0.1:3210|VITE_CONVEX_URL=http://178.156.239.108:3210|' $ENV_FILE
    sed -i 's|VITE_CONVEX_SITE_URL=http://127.0.0.1:3211|VITE_CONVEX_SITE_URL=http://178.156.239.108:3211|' $ENV_FILE
    # Reiniciar Vite para aplicar cambios
    pkill -f "vite.*5173"
    sleep 2
    cd /root/.openclaw/workspace/openclaw-mission-control
    nohup npx vite --host 0.0.0.0 --port 5173 > /tmp/vite-mission.log 2>&1 &
    log "✅ Vite reiniciado con IP correcta"
    ((ERRORS++))
else
    log "✅ .env.local: Configuración correcta"
fi

# 5. Verificar espacio en disco
DISK_USAGE=$(df / | tail -1 | awk '{print $5}' | sed 's/%//')
if [ $DISK_USAGE -gt 85 ]; then
    log "⚠️  Espacio en disco: ${DISK_USAGE}% (ALTO)"
    # Limpiar logs antiguos
    find /tmp -name "*.log" -mtime +7 -delete 2>/dev/null
    log "🧹 Logs antiguos eliminados"
else
    log "✅ Espacio en disco: ${DISK_USAGE}%"
fi

# 6. Verificar memoria RAM
MEM_USAGE=$(free | grep Mem | awk '{printf "%.0f", $3/$2 * 100.0}')
if [ $MEM_USAGE -gt 90 ]; then
    log "⚠️  Uso de RAM: ${MEM_USAGE}% (ALTO)"
else
    log "✅ Uso de RAM: ${MEM_USAGE}%"
fi

# Resumen
log ""
if [ $ERRORS -eq 0 ]; then
    log "🎉 TODOS LOS SERVICIOS FUNCIONANDO CORRECTAMENTE"
else
    log "⚠️  $ERRORS servicios reiniciados"
fi
log "=========================================="
log ""

# Enviar notificación si hay errores (opcional)
if [ $ERRORS -gt 0 ]; then
    # Aquí se puede agregar notificación a WhatsApp si se configura
    echo "$ERRORS servicios reiniciados en Alpha-15" > /tmp/alpha15-alert.txt
fi
