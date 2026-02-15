.PHONY: help build up down restart logs ps shell clean health

# ============================================
# Alpha15 Docker Compose Commands
# ============================================

help: ## Mostrar esta ayuda
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# -----------------------------------------
# Gestión de Servicios
# -----------------------------------------

build: ## Construir todas las imágenes
	docker-compose build

up: ## Iniciar todos los servicios
	docker-compose up -d

up-build: ## Construir e iniciar todos los servicios
	docker-compose up -d --build

down: ## Detener todos los servicios
	docker-compose down

down-v: ## Detener y eliminar volúmenes (⚠️ borra datos)
	docker-compose down -v

restart: ## Reiniciar todos los servicios
	docker-compose restart

restart-backend: ## Reiniciar solo el backend
	docker-compose restart backend

# -----------------------------------------
# Logs y Monitoreo
# -----------------------------------------

logs: ## Ver logs de todos los servicios
	docker-compose logs -f

logs-backend: ## Ver logs del backend
	docker-compose logs -f backend

logs-db: ## Ver logs de MariaDB
	docker-compose logs -f mariadb

logs-redis: ## Ver logs de Redis
	docker-compose logs -f redis

logs-nginx: ## Ver logs de Nginx
	docker-compose logs -f nginx

ps: ## Estado de los servicios
	docker-compose ps

# -----------------------------------------
# Acceso a Contenedores
# -----------------------------------------

shell-backend: ## Shell en el contenedor del backend
	docker-compose exec backend /bin/sh

shell-db: ## Shell en MariaDB
	docker-compose exec mariadb bash

shell-redis: ## Shell en Redis
	docker-compose exec redis sh

mysql: ## Acceso a MySQL/MariaDB CLI
	docker-compose exec mariadb mariadb -u root -p

redis-cli: ## Acceso a Redis CLI
	docker-compose exec redis redis-cli

# -----------------------------------------
# Health Checks
# -----------------------------------------

health: ## Verificar salud de todos los servicios
	@./health-check.sh

curl-health: ## Curl a health endpoint
	@curl -s http://localhost/health && echo ""

curl-api: ## Curl a API health
	@curl -s http://localhost/api/health && echo ""

# -----------------------------------------
# Mantenimiento
# -----------------------------------------

clean: ## Limpiar contenedores detenidos
	docker container prune -f

clean-images: ## Limpiar imágenes no usadas
	docker image prune -f

clean-volumes: ## Limpiar volúmenes no usados
	docker volume prune -f

clean-all: ## ⚠️ Limpiar TODO (imágenes, volúmenes, redes)
	docker system prune -a -f --volumes

# -----------------------------------------
# Backup/Restore
# -----------------------------------------

backup: ## Backup de la base de datos
	@mkdir -p backups
	@docker-compose exec -T mariadb mysqldump -u root -p"$${DB_ROOT_PASSWORD}" alpha15 > backups/alpha15_backup_$$(date +%Y%m%d_%H%M%S).sql
	@echo "Backup completado en backups/"

restore: ## Restaurar base de datos (usage: make restore FILE=backups/xxx.sql)
	@if [ -z "$(FILE)" ]; then echo "Error: Especifica FILE=backups/xxx.sql"; exit 1; fi
	@docker-compose exec -T mariadb mariadb -u root -p"$${DB_ROOT_PASSWORD}" alpha15 < $(FILE)
	@echo "Restauración completada desde $(FILE)"

# -----------------------------------------
# Desarrollo
# -----------------------------------------

dev-up: ## Iniciar en modo desarrollo (con reload)
	ENVIRONMENT=development docker-compose up -d

dev-logs: ## Logs en modo desarrollo
	docker-compose logs -f backend

test: ## Ejecutar tests (requiere backend corriendo)
	docker-compose exec backend pytest

lint: ## Ejecutar linter (requiere backend corriendo)
	docker-compose exec backend flake8 .
