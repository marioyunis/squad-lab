#!/bin/bash
# ============================================
# Alpha15 Health Check Script
# ============================================

echo "🏥 Alpha15 Health Check"
echo "========================"

# Colores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

check_service() {
    local name=$1
    local url=$2
    local cmd=$3
    
    if [ -n "$cmd" ]; then
        if eval "$cmd" > /dev/null 2>&1; then
            echo -e "${GREEN}✓${NC} $name: OK"
            return 0
        else
            echo -e "${RED}✗${NC} $name: FAIL"
            return 1
        fi
    else
        if curl -sf "$url" > /dev/null 2>&1; then
            echo -e "${GREEN}✓${NC} $name: OK"
            return 0
        else
            echo -e "${RED}✗${NC} $name: FAIL"
            return 1
        fi
    fi
}

echo ""
echo "Servicios HTTP:"
check_service "Nginx" "http://localhost/health"
check_service "Backend API" "http://localhost/api/health"

echo ""
echo "Base de Datos:"
check_service "MariaDB" "" "docker-compose exec -T mariadb mariadb-admin ping -h localhost --silent"
check_service "Redis" "" "docker-compose exec -T redis redis-cli ping | grep -q PONG"

echo ""
echo "Containers:"
docker-compose ps --format "table {{.Name}}\t{{.Status}}\t{{.State}}"

echo ""
echo "========================"
echo "✅ Health check completado"
