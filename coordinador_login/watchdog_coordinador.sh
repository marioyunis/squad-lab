#!/bin/bash
# watchdog_coordinador.sh - Monitorea reportes de agentes

echo "=== COORDINADOR LOGIN - WATCHDOG ==="
echo "Iniciando monitoreo de 3 agentes..."
echo "Intervalo: 30 segundos"
echo ""

CONTADOR=0
while true; do
    CONTADOR=$((CONTADOR + 1))
    TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S UTC')
    
    echo "=== CICLO #$CONTADOR - $TIMESTAMP ==="
    
    # Verificar reportes de cada agente
    for i in 1 2 3; do
        AGENTE_FILE="/root/.openclaw/workspace/coordinador_login/agente_login_${i}.status"
        
        if [ -f "$AGENTE_FILE" ]; then
            ULTIMA_MOD=$(stat -c %Y "$AGENTE_FILE" 2>/dev/null || echo "0")
            AHORA=$(date +%s)
            DIFERENCIA=$((AHORA - ULTIMA_MOD))
            
            if [ $DIFERENCIA -lt 60 ]; then
                ESTADO=$(grep "ESTADO:" "$AGENTE_FILE" 2>/dev/null | cut -d':' -f2 | tr -d ' ')
                PROGRESO=$(grep "PROGRESO:" "$AGENTE_FILE" 2>/dev/null | cut -d':' -f2 | tr -d ' ')
                echo "  [✓] Agente $i - $ESTADO - $PROGRESO (hace ${DIFERENCIA}s)"
            else
                echo "  [!] Agente $i - SIN REPORTE (hace ${DIFERENCIA}s)"
            fi
        else
            echo "  [✗] Agente $i - NO INICIADO"
        fi
    done
    
    echo ""
    echo "Presiona Ctrl+C para detener"
    echo "----------------------------------------"
    
    sleep 30
done
