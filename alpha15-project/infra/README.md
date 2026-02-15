# Alpha15 Arbitrage Engine - Infraestructura Docker

Infraestructura completa basada en Docker para el motor de arbitraje de criptomonedas.

## 🏗️ Arquitectura

```
┌─────────────┐
│   Nginx     │  ← Reverse Proxy (Puerto 80/443)
│  (Alpine)   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Backend   │  ← Python FastAPI (Puerto 8000)
│  (Python)   │
└──────┬──────┘
       │
   ┌───┴───┐
   ▼       ▼
┌──────┐ ┌──────┐
│MariaDB│ │ Redis│  ← Datos y Cache
│(11.2) │ │ (v7) │
└───────┘ └──────┘
```

## 📁 Estructura

```
infra/
├── docker-compose.yml      # Orquestación de servicios
├── .env.example            # Variables de entorno de ejemplo
├── backend/
│   └── Dockerfile          # Imagen del backend Python
├── db/
│   ├── init/
│   │   └── 01-init.sql     # Script de inicialización DB
│   ├── my.cnf              # Configuración MariaDB
│   └── redis.conf          # Configuración Redis
└── nginx/
    ├── nginx.conf          # Configuración principal Nginx
    └── conf.d/
        └── default.conf    # Virtual host
```

## 🚀 Inicio Rápido

### 1. Preparar Variables de Entorno

```bash
cd /root/.openclaw/workspace/alpha15-project/infra
cp .env.example .env
# Editar .env con tus configuraciones
nano .env
```

### 2. Iniciar Servicios

```bash
# Construir e iniciar
docker-compose up -d --build

# Ver logs
docker-compose logs -f

# Ver estado
docker-compose ps
```

### 3. Acceder a los Servicios

| Servicio | URL | Descripción |
|----------|-----|-------------|
| API | http://localhost/api | Backend API |
| Health | http://localhost/health | Health check Nginx |
| API Health | http://localhost/api/health | Health check Backend |
| MariaDB | localhost:3306 | Base de datos |
| Redis | localhost:6379 | Cache |

### 4. Comandos Útiles

```bash
# Ver logs de un servicio específico
docker-compose logs -f backend

# Reiniciar un servicio
docker-compose restart backend

# Escalar workers del backend
docker-compose up -d --scale backend=3

# Acceder a la base de datos
docker-compose exec mariadb mariadb -u root -p

# Acceder a Redis
docker-compose exec redis redis-cli

# Backup de la base de datos
docker-compose exec mariadb mysqldump -u root -p alpha15 > backup.sql

# Detener todo
docker-compose down

# Detener y eliminar volúmenes (⚠️ borra datos)
docker-compose down -v
```

## 🔧 Configuración

### Base de Datos (MariaDB)

- **Versión**: 11.2
- **Puerto**: 3306
- **Volúmenes**: `mariadb_data` (persistente)
- **Health Check**: Cada 10s

### Cache (Redis)

- **Versión**: 7-alpine
- **Puerto**: 6379
- **Persistencia**: AOF + RDB
- **Límite memoria**: 512MB (LRU)

### Backend (Python)

- **Versión**: Python 3.11
- **Puerto**: 8000
- **Workers**: Uvicorn con auto-reload (dev)
- **Health Check**: Cada 30s

### Nginx (Reverse Proxy)

- **Versión**: Alpine
- **Puertos**: 80, 443
- **Rate Limiting**: 10 req/s (API), 5 req/min (auth)
- **WebSocket**: Soportado

## 🏥 Health Checks

Todos los servicios tienen health checks configurados:

```bash
# Verificar estado de salud
docker-compose ps

# Health checks individuales
curl http://localhost/health        # Nginx
curl http://localhost/api/health    # Backend
docker-compose exec mariadb mariadb-admin ping  # MariaDB
docker-compose exec redis redis-cli ping        # Redis
```

## 📊 Monitoreo

Los logs se almacenan en volúmenes Docker:

```bash
# Ver logs del backend
ls -la /var/lib/docker/volumes/alpha15_backend_logs/_data/

# Ver logs de Nginx
ls -la /var/lib/docker/volumes/alpha15_nginx_logs/_data/
```

## 🔒 Seguridad

- Cambiar todas las contraseñas por defecto en `.env`
- Usar secretos de Docker Swarm en producción
- Configurar SSL/TLS con certificados reales
- Limitar exposición de puertos en producción

## 🐛 Troubleshooting

### Problemas comunes

1. **Puerto ya en uso**:
   ```bash
   sudo lsof -i :3306  # Ver qué usa el puerto
   sudo kill -9 <PID>  # Matar proceso
   ```

2. **Permisos de volúmenes**:
   ```bash
   sudo chown -R $USER:$USER ./db/init
   ```

3. **Limpiar todo y reiniciar**:
   ```bash
   docker-compose down -v
   docker system prune -a
   docker-compose up -d --build
   ```

## 📚 Referencias

- [Docker Compose Docs](https://docs.docker.com/compose/)
- [MariaDB Docker](https://hub.docker.com/_/mariadb)
- [Redis Docker](https://hub.docker.com/_/redis)
- [Nginx Docker](https://hub.docker.com/_/nginx)
