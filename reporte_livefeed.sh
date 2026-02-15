#!/bin/bash
# Reporte automático cada 1 minuto para Mario

COORDINADOR_FILE="/root/.openclaw/workspace/coordinador_livefeed.json"
REPORTE_FILE="/root/.openclaw/workspace/reporte_mario_$(date +%Y%m%d_%H%M).txt"

echo "🎮 REPORTE LIVEFEED - $(date '+%Y-%m-%d %H:%M UTC')" > $REPORTE_FILE
echo "================================" >> $REPORTE_FILE
echo "" >> $REPORTE_FILE

# Extraer estados del JSON
SPRITE_ESTADO=$(cat $COORDINADOR_FILE | grep -o '"sprite_artist"[^}]*}' | grep -o '"estado": "[^"]*"' | cut -d'"' -f4)
SPRITE_PROG=$(cat $COORDINADOR_FILE | grep -o '"sprite_artist"[^}]*}' | grep -o '"progreso": [0-9]*' | grep -o '[0-9]*')

FRONTEND_ESTADO=$(cat $COORDINADOR_FILE | grep -o '"frontend_livefeed"[^}]*}' | grep -o '"estado": "[^"]*"' | cut -d'"' -f4)
FRONTEND_PROG=$(cat $COORDINADOR_FILE | grep -o '"frontend_livefeed"[^}]*}' | grep -o '"progreso": [0-9]*' | grep -o '[0-9]*')

TRACKER_ESTADO=$(cat $COORDINADOR_FILE | grep -o '"conversation_tracker"[^}]*}' | grep -o '"estado": "[^"]*"' | cut -d'"' -f4)
TRACKER_PROG=$(cat $COORDINADOR_FILE | grep -o '"conversation_tracker"[^}]*}' | grep -o '"progreso": [0-9]*' | grep -o '[0-9]*')

KANBAN_ESTADO=$(cat $COORDINADOR_FILE | grep -o '"kanban_coordinator"[^}]*}' | grep -o '"estado": "[^"]*"' | cut -d'"' -f4)
KANBAN_PROG=$(cat $COORDINADOR_FILE | grep -o '"kanban_coordinator"[^}]*}' | grep -o '"progreso": [0-9]*' | grep -o '[0-9]*')

echo "🎨 Sprite Artist: ${SPRITE_PROG}% - ${SPRITE_ESTADO}" >> $REPORTE_FILE
echo "💻 Frontend: ${FRONTEND_PROG}% - ${FRONTEND_ESTADO}" >> $REPORTE_FILE
echo "🧠 Conversation Tracker: ${TRACKER_PROG}% - ${TRACKER_ESTADO}" >> $REPORTE_FILE
echo "📊 Kanban: ${KANBAN_PROG}% - ${KANBAN_ESTADO}" >> $REPORTE_FILE
echo "" >> $REPORTE_FILE

# Verificar archivos creados
echo "📁 ARCHIVOS CREADOS:" >> $REPORTE_FILE
find /root/.openclaw/workspace/src -type f 2>/dev/null | head -10 >> $REPORTE_FILE
find /root/.openclaw/workspace/public/sprites -type f 2>/dev/null | head -10 >> $REPORTE_FILE

echo "" >> $REPORTE_FILE
echo "Fase Actual: $(cat $COORDINADOR_FILE | grep -o '"fase_actual": "[^"]*"' | cut -d'"' -f4)" >> $REPORTE_FILE

cat $REPORTE_FILE
