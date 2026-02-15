#!/bin/bash

# Script de instalación para el Resource Monitor

echo "🚀 Instalando Resource Monitor para OpenClaw..."

# Verificar permisos de root
if [ "$EUID" -ne 0 ]; then
    echo "❌ Este script debe ejecutarse como root"
    exit 1
fi

# Instalar dependencias
echo "📦 Instalando dependencias..."

# Instalar bc para cálculos decimales
if ! command -v bc &> /dev/null; then
    if command -v apt-get &> /dev/null; then
        apt-get update && apt-get install -y bc
    elif command -v yum &> /dev/null; then
        yum install -y bc
    fi
fi

# Instalar cpulimit
if ! command -v cpulimit &> /dev/null; then
    echo "Instalando cpulimit..."
    if command -v apt-get &> /dev/null; then
        apt-get install -y cpulimit
    elif command -v yum &> /dev/null; then
        yum install -y cpulimit
    else
        echo "⚠️  No se puede instalar cpulimit automáticamente"
        echo "   Instálalo manualmente para habilitar limitación de CPU"
    fi
fi

# Crear directorios necesarios
mkdir -p /root/.openclaw/workspace

# Copiar archivos si no estamos ya en el directorio correcto
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
if [ "$SCRIPT_DIR" != "/root/.openclaw/workspace" ]; then
    cp "$SCRIPT_DIR/resource-monitor.sh" /root/.openclaw/workspace/
    cp "$SCRIPT_DIR/resource-monitor.service" /root/.openclaw/workspace/
    chmod +x /root/.openclaw/workspace/resource-monitor.sh
fi

# Instalar el servicio systemd
echo "⚙️  Configurando servicio systemd..."
cp resource-monitor.service /etc/systemd/system/
systemctl daemon-reload

# Habilitar pero no iniciar automáticamente (el usuario puede decidir)
systemctl enable resource-monitor.service

echo ""
echo "✅ Resource Monitor instalado correctamente!"
echo ""
echo "📋 COMANDOS DISPONIBLES:"
echo "  ./resource-monitor.sh stats    - Ver estadísticas actuales"
echo "  ./resource-monitor.sh monitor  - Ejecutar un ciclo de monitoreo"
echo "  ./resource-monitor.sh logs     - Ver logs recientes"
echo "  ./resource-monitor.sh alerts   - Ver alertas recientes"
echo "  ./resource-monitor.sh cleanup  - Remover límites de CPU"
echo ""
echo "🔧 CONTROL DEL SERVICIO:"
echo "  sudo systemctl start resource-monitor    - Iniciar servicio"
echo "  sudo systemctl stop resource-monitor     - Parar servicio"
echo "  sudo systemctl status resource-monitor   - Ver estado"
echo "  sudo journalctl -u resource-monitor -f   - Ver logs en tiempo real"
echo ""
echo "⚡ El servicio monitoreará cada 60 segundos y:"
echo "   - Alertará si CPU > 70%"
echo "   - Alertará si RAM > 80%"
echo "   - Limitará CPU automáticamente al 50% si excede el umbral"
echo ""
echo "Para iniciar el monitoreo: sudo systemctl start resource-monitor"