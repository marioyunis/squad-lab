#!/bin/bash
# Script de deploy automatizado
set -e

echo "🚀 Deploy del Bot HFT"

# Tests
echo "Running tests..."
pytest tests/ -v

# Build
echo "Building Docker image..."
docker build -f docker/Dockerfile.bot -t polymarket-hft:latest .

# Deploy
echo "Deploying..."
docker-compose -f docker/docker-compose.prod.yml down
docker-compose -f docker/docker-compose.prod.yml up -d

echo "✅ Deploy completado!"
docker ps | grep polymarket
