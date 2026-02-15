#!/bin/bash
# decision_coordinador.sh - Toma decisiones sobre secuencia de fixes

ESTADO_CENTRAL="/root/.openclaw/workspace/coordinador_login/ESTADO_CENTRAL.md"
CMD_FILE="/root/.openclaw/workspace/coordinador_login/coordinador_cmd.txt"

echo "=== DECISIÓN DE COORDINADOR ==="
echo "Analizando estado de agentes..."
echo ""

# Leer estados actuales
for i in 1 2 3; do
    STATUS_FILE="/root/.openclaw/workspace/coordinador_login/agente_login_${i}.status"
    if [ -f "$STATUS_FILE" ]; then
        ESTADO=$(grep "ESTADO:" "$STATUS_FILE" | cut -d':' -f2 | tr -d ' ')
        PROGRESO=$(grep "PROGRESO:" "$STATUS_FILE" | cut -d':' -f2 | tr -d ' ')
        echo "Agente $i: $ESTADO ($PROGRESO)"
    fi
done

echo ""
echo "=== SECUENCIA DECIDIDA ==="
echo "1. Agente 2 (Backend/Auth) - Primero - Sin dependencias"
echo "   └─ Autorizar análisis y fixes de autenticación"
echo ""
echo "2. Agente 3 (DB/Session) - Segundo - Depende de auth estable"
echo "   └─ Esperar confirmación de Agente 2, luego fixes de sesión"
echo ""
echo "3. Agente 1 (UI/Frontend) - Último - Depende de backend completo"
echo "   └─ Esperar Agentes 2 y 3, luego fixes de UI"
echo ""
echo "=== REGLAS DE PROTECCIÓN ==="
echo "✓ Dashboard protegido: /dashboard/* NO MODIFICAR"
echo "✓ Cada fix debe ser reversible"
echo "✓ Reportar cada 30 segundos obligatorio"
echo ""

# Actualizar comando para Agente 2
echo "Enviando autorización a Agente 2..."
echo "AGENTE_LOGIN_2: INICIAR_ANALISIS" >> "$CMD_FILE"
echo "FASE_ACTUAL: AGENTE_2_ANALIZANDO" >> "$CMD_FILE"

echo "=== LISTO PARA RECIBIR REPORTES ==="
