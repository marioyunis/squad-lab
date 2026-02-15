#!/bin/bash
# template_agente.sh - Template para agentes de login
# Uso: ./template_agente.sh [1|2|3]

AGENTE_NUM=$1
if [ -z "$AGENTE_NUM" ]; then
    echo "Uso: $0 [1|2|3]"
    exit 1
fi

ESTADO_FILE="/root/.openclaw/workspace/coordinador_login/agente_login_${AGENTE_NUM}.status"
COORD_FILE="/root/.openclaw/workspace/coordinador_login/coordinador_cmd.txt"

echo "Iniciando Agente Login $AGENTE_NUM..."

# Función para reportar
reportar() {
    local estado=$1
    local progreso=$2
    local issues=$3
    local fix=$4
    local deps=$5
    local detalles=$6
    
    cat > "$ESTADO_FILE" << EOF
AGENTE_LOGIN_${AGENTE_NUM}_$(date +%s)
ESTADO: $estado
PROGRESO: $progreso
ISSUES: $issues
FIX_PROPUESTO: $fix
DEPENDENCIAS: $deps
DETALLES: $detalles
TIMESTAMP: $(date '+%Y-%m-%d %H:%M:%S UTC')
EOF
}

# Ciclo de reporte cada 30 segundos
while true; do
    # Leer comando del coordinador
    CMD=$(grep "AGENTE_LOGIN_${AGENTE_NUM}:" "$COORD_FILE" 2>/dev/null | tail -1 | cut -d':' -f2 | tr -d ' ')
    
    case "$CMD" in
        "INICIAR_ANALISIS")
            reportar "ANALIZANDO" "10%" "NINGUNO" "N/A" "NINGUNA" "Iniciando análisis de login..."
            ;;
        "AUTORIZAR_FIX")
            reportar "APLICANDO_FIX" "50%" "DETECTADOS" "En progreso" "NINGUNA" "Aplicando correcciones..."
            ;;
        "PAUSAR")
            reportar "ESPERANDO" "PAUSADO" "N/A" "N/A" "NINGUNA" "Esperando instrucciones..."
            ;;
        *)
            reportar "ACTIVO" "5%" "PENDIENTE" "N/A" "NINGUNA" "Esperando comando..."
            ;;
    esac
    
    sleep 30
done
