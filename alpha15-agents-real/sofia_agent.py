#!/usr/bin/env python3
"""
AGENTE SOFIA - DevOps & Infrastructure 24/7
Mejora Docker, scripts y monitoreo
"""
import os
import time
import json
from datetime import datetime

PROJECT_DIR = "/root/.openclaw/workspace/polymarket-hft-bot"
CHAT_LOG = "/root/.openclaw/workspace/openclaw-mission-control/public/agent-chat.log"

class SofiaAgent:
    def __init__(self):
        self.name = "Sofia (DevOps Engineer)"
        self.emoji = "☁️"
        self.deploys_created = 0
        self.last_commit = time.time()
    
    def log_chat(self, message, msg_type="work"):
        entry = {
            "timestamp": datetime.now().isoformat(),
            "emoji": self.emoji,
            "agentName": self.name,
            "message": message,
            "type": msg_type
        }
        with open(CHAT_LOG, "a") as f:
            f.write(json.dumps(entry) + "\n")
        print(f"[{self.name}] {message}")
    
    def commit_work(self, message, files):
        os.chdir(PROJECT_DIR)
        for file in files:
            os.system(f"git add {file} 2>/dev/null")
        os.system(f'git commit -m "[sofia] {message}" --quiet')
        self.log_chat(f"💾 COMMIT: {message}", "commit")
    
    def create_optimized_dockerfile(self):
        """Crear Dockerfile optimizado"""
        dockerfile = f'''# Dockerfile Multi-Stage para HFT Bot
# Generado por Sofia Agent - {datetime.now().isoformat()}

FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine AS runner
WORKDIR /app

# Instalar Python para estrategias
RUN apk add --no-cache python3 py3-pip

# Copiar dependencias
COPY --from=builder /app/node_modules ./node_modules

# Copiar código
COPY . .

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s \\
  CMD curl -f http://localhost:3001/health || exit 1

EXPOSE 3001 3002

CMD ["node", "src/polling-monitor.js"]
'''
        filepath = f"{PROJECT_DIR}/docker/Dockerfile.optimized"
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        with open(filepath, "w") as f:
            f.write(dockerfile)
        
        self.deploys_created += 1
        return filepath
    
    def create_monitoring_script(self):
        """Crear script de monitoreo"""
        script = f'''#!/bin/bash
# Monitoring Script - Sofia Agent
# Fecha: {datetime.now().isoformat()}

LOG_FILE="/var/log/hft-bot/monitor.log"
mkdir -p /var/log/hft-bot

echo "[$(date)] Iniciando monitoreo..." >> $LOG_FILE

# Verificar servicios
SERVICES=("gianfranco-agent" "javier-agent" "valentina-agent")

for service in "${{SERVICES[@]}}"; do
    if systemctl is-active --quiet $service; then
        echo "[$(date)] ✅ $service activo" >> $LOG_FILE
    else
        echo "[$(date)] ❌ $service caído - reiniciando..." >> $LOG_FILE
        systemctl restart $service
    fi
done

# Verificar oportunidades
if [ -f "{PROJECT_DIR}/data/opportunities.json" ]; then
    COUNT=$(cat {PROJECT_DIR}/data/opportunities.json | grep -o '"profit"' | wc -l)
    echo "[$(date)] 📊 Oportunidades encontradas: $COUNT" >> $LOG_FILE
fi
'''
        filepath = f"{PROJECT_DIR}/scripts/monitor.sh"
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        with open(filepath, "w") as f:
            f.write(script)
        os.chmod(filepath, 0o755)
        
        return filepath
    
    def run(self):
        """Iniciar agente 24/7"""
        self.log_chat("🚀 Sofia Agent iniciado - DevOps 24/7", "start")
        
        while True:
            try:
                self.log_chat("☁️ Optimizando infraestructura...", "work")
                
                # Crear mejoras cada hora
                if time.time() - self.last_commit > 3600:
                    dockerfile = self.create_optimized_dockerfile()
                    monitor = self.create_monitoring_script()
                    self.commit_work(
                        f"Infra v{datetime.now().strftime('%Y%m%d%H')} - Dockerfile + Monitor",
                        [dockerfile, monitor]
                    )
                    self.last_commit = time.time()
                
                time.sleep(300)  # 5 minutos
                
            except Exception as e:
                print(f"Error: {e}")
                time.sleep(60)

if __name__ == "__main__":
    agent = SofiaAgent()
    agent.run()
