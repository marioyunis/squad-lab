#!/bin/bash

# Resource Monitor para OpenClaw, Vite y Convex
# Monitorea CPU/RAM y aplica límites automáticamente

# Configuración
CPU_THRESHOLD=70
RAM_THRESHOLD=80
CPU_LIMIT=50
LOG_FILE="/root/.openclaw/workspace/resource-monitor.log"
ALERT_FILE="/root/.openclaw/workspace/resource-alerts.log"

# Procesos a monitorear
PROCESSES=("openclaw" "vite" "convex")

# Función de logging
log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" >> "$LOG_FILE"
}

# Función de alertas
send_alert() {
    local message="$1"
    echo "$(date '+%Y-%m-%d %H:%M:%S') - ALERT: $message" >> "$ALERT_FILE"
    echo "🚨 RESOURCE ALERT: $message"
}

# Función para obtener CPU y memoria de un proceso
get_process_stats() {
    local process_name="$1"
    local pids=$(pgrep -f "$process_name")
    
    if [ -z "$pids" ]; then
        return 1
    fi
    
    local total_cpu=0
    local total_mem=0
    local count=0
    
    for pid in $pids; do
        if [ -d "/proc/$pid" ]; then
            # Obtener CPU y memoria usando ps
            local stats=$(ps -p "$pid" -o %cpu,%mem --no-headers 2>/dev/null)
            if [ -n "$stats" ]; then
                local cpu=$(echo "$stats" | awk '{print $1}')
                local mem=$(echo "$stats" | awk '{print $2}')
                total_cpu=$(echo "$total_cpu + $cpu" | bc -l)
                total_mem=$(echo "$total_mem + $mem" | bc -l)
                count=$((count + 1))
            fi
        fi
    done
    
    if [ $count -gt 0 ]; then
        echo "$total_cpu $total_mem $pids"
        return 0
    else
        return 1
    fi
}

# Función para limitar CPU usando cpulimit
apply_cpu_limit() {
    local process_name="$1"
    local pids="$2"
    
    for pid in $pids; do
        if [ -d "/proc/$pid" ]; then
            # Verificar si cpulimit ya está aplicado
            local existing_limit=$(pgrep -f "cpulimit.*$pid")
            if [ -z "$existing_limit" ]; then
                cpulimit -p "$pid" -l "$CPU_LIMIT" &
                log_message "Aplicado límite CPU ${CPU_LIMIT}% al proceso $process_name (PID: $pid)"
                send_alert "CPU limitada al ${CPU_LIMIT}% para proceso $process_name (PID: $pid)"
            fi
        fi
    done
}

# Función para verificar y instalar cpulimit
check_cpulimit() {
    if ! command -v cpulimit &> /dev/null; then
        log_message "cpulimit no encontrado, intentando instalar..."
        if command -v apt-get &> /dev/null; then
            apt-get update && apt-get install -y cpulimit
        elif command -v yum &> /dev/null; then
            yum install -y cpulimit
        else
            send_alert "No se puede instalar cpulimit automáticamente"
            return 1
        fi
    fi
    return 0
}

# Función principal de monitoreo
monitor_resources() {
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    log_message "=== Iniciando ciclo de monitoreo ==="
    
    # Obtener CPU total del sistema
    local system_cpu=$(top -bn1 | grep "Cpu(s)" | sed "s/.*, *\([0-9.]*\)%* id.*/\1/" | awk '{print 100 - $1}')
    local system_mem=$(free | grep Mem | awk '{printf("%.1f", $3/$2 * 100.0)}')
    
    log_message "Sistema - CPU: ${system_cpu}%, RAM: ${system_mem}%"
    
    # Monitorear cada proceso
    for process in "${PROCESSES[@]}"; do
        local stats=$(get_process_stats "$process")
        if [ $? -eq 0 ]; then
            local cpu=$(echo "$stats" | awk '{print $1}')
            local mem=$(echo "$stats" | awk '{print $2}')
            local pids=$(echo "$stats" | awk '{for(i=3;i<=NF;i++) printf "%s ", $i}')
            
            log_message "$process - CPU: ${cpu}%, RAM: ${mem}%, PIDs: $pids"
            
            # Verificar threshold de CPU
            if (( $(echo "$cpu > $CPU_THRESHOLD" | bc -l) )); then
                send_alert "$process excede límite CPU: ${cpu}% > ${CPU_THRESHOLD}%"
                
                # Aplicar límite si cpulimit está disponible
                if check_cpulimit; then
                    apply_cpu_limit "$process" "$pids"
                fi
            fi
            
            # Verificar threshold de RAM
            if (( $(echo "$mem > $RAM_THRESHOLD" | bc -l) )); then
                send_alert "$process excede límite RAM: ${mem}% > ${RAM_THRESHOLD}%"
            fi
        else
            log_message "$process - No encontrado o sin permisos"
        fi
    done
    
    log_message "=== Fin del ciclo de monitoreo ==="
    echo ""
}

# Función para mostrar estadísticas
show_stats() {
    echo "📊 ESTADÍSTICAS DE RECURSOS"
    echo "=========================="
    echo "Timestamp: $(date)"
    echo ""
    
    # CPU y memoria del sistema
    local system_cpu=$(top -bn1 | grep "Cpu(s)" | sed "s/.*, *\([0-9.]*\)%* id.*/\1/" | awk '{print 100 - $1}')
    local system_mem=$(free | grep Mem | awk '{printf("%.1f", $3/$2 * 100.0)}')
    
    echo "🖥️  SISTEMA:"
    echo "   CPU: ${system_cpu}%"
    echo "   RAM: ${system_mem}%"
    echo ""
    
    # Estadísticas por proceso
    for process in "${PROCESSES[@]}"; do
        local stats=$(get_process_stats "$process")
        if [ $? -eq 0 ]; then
            local cpu=$(echo "$stats" | awk '{print $1}')
            local mem=$(echo "$stats" | awk '{print $2}')
            local pids=$(echo "$stats" | awk '{for(i=3;i<=NF;i++) printf "%s ", $i}')
            
            echo "🔧 $process:"
            echo "   CPU: ${cpu}%"
            echo "   RAM: ${mem}%"
            echo "   PIDs: $pids"
            
            # Estado del límite
            local limited_pids=""
            for pid in $pids; do
                if pgrep -f "cpulimit.*$pid" &>/dev/null; then
                    limited_pids="$limited_pids $pid"
                fi
            done
            
            if [ -n "$limited_pids" ]; then
                echo "   🚦 Limitado: PIDs$limited_pids (${CPU_LIMIT}%)"
            fi
        else
            echo "🔧 $process: No encontrado"
        fi
        echo ""
    done
}

# Función para limpiar límites
cleanup_limits() {
    echo "🧹 Limpiando límites de CPU..."
    pkill cpulimit
    log_message "Límites de CPU removidos"
    echo "Límites removidos."
}

# Función de ayuda
show_help() {
    echo "Resource Monitor para OpenClaw, Vite y Convex"
    echo ""
    echo "Uso: $0 [OPCIÓN]"
    echo ""
    echo "Opciones:"
    echo "  monitor     Ejecutar un ciclo de monitoreo"
    echo "  daemon      Ejecutar en modo daemon (cada 60 segundos)"
    echo "  stats       Mostrar estadísticas actuales"
    echo "  cleanup     Remover todos los límites de CPU"
    echo "  logs        Mostrar logs recientes"
    echo "  alerts      Mostrar alertas recientes"
    echo "  help        Mostrar esta ayuda"
    echo ""
    echo "Configuración actual:"
    echo "  CPU Threshold: ${CPU_THRESHOLD}%"
    echo "  RAM Threshold: ${RAM_THRESHOLD}%"
    echo "  CPU Limit: ${CPU_LIMIT}%"
}

# Función para mostrar logs
show_logs() {
    if [ -f "$LOG_FILE" ]; then
        echo "📋 LOGS RECIENTES (últimas 20 líneas):"
        echo "======================================"
        tail -20 "$LOG_FILE"
    else
        echo "No hay logs disponibles."
    fi
}

# Función para mostrar alertas
show_alerts() {
    if [ -f "$ALERT_FILE" ]; then
        echo "🚨 ALERTAS RECIENTES (últimas 10):"
        echo "=================================="
        tail -10 "$ALERT_FILE"
    else
        echo "No hay alertas registradas."
    fi
}

# Main
case "${1:-monitor}" in
    "monitor")
        monitor_resources
        ;;
    "daemon")
        echo "🔄 Iniciando Resource Monitor en modo daemon..."
        log_message "Resource Monitor iniciado en modo daemon"
        while true; do
            monitor_resources
            sleep 60
        done
        ;;
    "stats")
        show_stats
        ;;
    "cleanup")
        cleanup_limits
        ;;
    "logs")
        show_logs
        ;;
    "alerts")
        show_alerts
        ;;
    "help"|"-h"|"--help")
        show_help
        ;;
    *)
        echo "Opción desconocida: $1"
        echo "Use '$0 help' para ver las opciones disponibles."
        exit 1
        ;;
esac