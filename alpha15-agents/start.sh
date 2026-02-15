#!/bin/bash

# Alpha-15 Agent System - Startup Script
# Inicia todos los agentes del sistema

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║           ALPHA-15 AGENT SYSTEM                              ║"
echo "║     Iniciando sistema multi-agente...                        ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado"
    exit 1
fi

echo "✅ Node.js: $(node --version)"

# Verificar directorio
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Crear directorios necesarios
mkdir -p workspace/{friday,jarvis,wanda,fury,manish}
mkdir -p logs

# Verificar node_modules
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
fi

echo

case "${1:-all}" in
    all)
        echo "🚀 Iniciando Orchestrator (todos los agentes)..."
        node orchestrator.js
        ;;
    manish)
        echo "🚀 Iniciando Manish (Lead)..."
        node agents/manish-worker.js
        ;;
    friday)
        echo "🚀 Iniciando Friday (Backend/HFT)..."
        node agents/friday-worker.js
        ;;
    jarvis)
        echo "🚀 Iniciando Jarvis (DevOps)..."
        node agents/jarvis-worker.js
        ;;
    wanda)
        echo "🚀 Iniciando Wanda (Frontend)..."
        node agents/wanda-worker.js
        ;;
    fury)
        echo "🚀 Iniciando Fury (QA)..."
        node agents/fury-worker.js
        ;;
    status)
        echo "📊 Estado del sistema:"
        curl -s http://localhost:9000/health 2>/dev/null || echo "Orchestrator no responde"
        ;;
    *)
        echo "Uso: $0 [all|manish|friday|jarvis|wanda|fury|status]"
        exit 1
        ;;
esac
