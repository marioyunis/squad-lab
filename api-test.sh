#!/bin/bash

echo "🚀 TESTING ALTERNATIVO - MISSION CONTROL API"
echo "=============================================="

BASE_URL="http://178.156.239.108:5173"

echo -e "\n1️⃣ VERIFICANDO CONECTIVIDAD..."
if curl -s -o /dev/null -w "%{http_code}" "$BASE_URL" | grep -q "200"; then
    echo "   ✅ Servidor respondiendo (HTTP 200)"
else
    echo "   ❌ Servidor no responde correctamente"
fi

echo -e "\n2️⃣ BUSCANDO ENDPOINTS DE API..."

# Comprobar endpoints comunes de API
API_ENDPOINTS=(
    "/api/auth/login"
    "/api/login"
    "/auth/login" 
    "/api/agents"
    "/api/tasks"
    "/api/dashboard"
    "/login"
    "/graphql"
)

for endpoint in "${API_ENDPOINTS[@]}"; do
    response=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}${endpoint}")
    if [[ "$response" != "404" ]]; then
        echo "   ✅ Endpoint encontrado: $endpoint (HTTP $response)"
    fi
done

echo -e "\n3️⃣ INSPECCIONANDO RECURSOS ESTÁTICOS..."

# Buscar archivos JS/CSS que puedan contener rutas de API
STATIC_FILES=(
    "/assets"
    "/src"
    "/static"
    "/js"
    "/css"
)

for path in "${STATIC_FILES[@]}"; do
    response=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}${path}")
    if [[ "$response" == "200" ]]; then
        echo "   ✅ Ruta estática accesible: $path"
    fi
done

echo -e "\n4️⃣ ANALIZANDO RESPUESTA HTML..."
html_content=$(curl -s "$BASE_URL")
echo "   Título: $(echo "$html_content" | grep -o '<title>.*</title>' | sed 's/<[^>]*>//g')"
echo "   Contiene React: $(echo "$html_content" | grep -q 'react' && echo 'SÍ' || echo 'NO')"
echo "   Contiene Vite: $(echo "$html_content" | grep -q 'vite' && echo 'SÍ' || echo 'NO')"

echo -e "\n5️⃣ TESTING CON DATOS DE LOGIN..."
# Intentar enviar datos de login a endpoints comunes
LOGIN_DATA='{
    "email": "myunis@zimplifai.net",
    "password": "Zimplifai2026!"
}'

LOGIN_ENDPOINTS=(
    "/api/auth/login"
    "/api/login"
    "/auth/login"
    "/login"
)

for endpoint in "${LOGIN_ENDPOINTS[@]}"; do
    response=$(curl -s -w "\nHTTP_CODE:%{http_code}" \
        -H "Content-Type: application/json" \
        -X POST \
        -d "$LOGIN_DATA" \
        "${BASE_URL}${endpoint}")
    
    http_code=$(echo "$response" | grep "HTTP_CODE:" | cut -d: -f2)
    content=$(echo "$response" | sed '/HTTP_CODE:/d')
    
    if [[ "$http_code" != "404" ]] && [[ "$http_code" != "405" ]]; then
        echo "   📡 Respuesta en $endpoint (HTTP $http_code):"
        echo "       $content" | head -3
    fi
done

echo -e "\n6️⃣ BUSCANDO WEBSOCKETS..."
# Verificar si hay conexiones WebSocket
if netstat -tuln 2>/dev/null | grep -q ":5173"; then
    echo "   ✅ Puerto 5173 está escuchando"
else
    echo "   ⚠️ No se pudo verificar el puerto"
fi

echo -e "\n✅ TESTING API COMPLETO"
echo "======================================"