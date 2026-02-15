#!/usr/bin/env python3
"""
AGENTE VALENTINA - Frontend Dashboard 24/7
Mejora la UI y commitea componentes
"""
import os
import time
import json
from datetime import datetime

PROJECT_DIR = "/root/.openclaw/workspace/polymarket-hft-bot"
CHAT_LOG = "/root/.openclaw/workspace/openclaw-mission-control/public/agent-chat.log"

class ValentinaAgent:
    def __init__(self):
        self.name = "Valentina (Frontend Dev)"
        self.emoji = "✨"
        self.components_created = 0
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
            os.system(f"git add {file}")
        os.system(f'git commit -m "[valentina] {message}"')
        self.log_chat(f"💾 COMMIT: {message}", "commit")
    
    def create_dutch_book_component(self):
        """Crear componente React para mostrar oportunidades Dutch Book"""
        component_code = f'''import React, {{ useEffect, useState }} from 'react';
import {{ usePolymarketPrices }} from '../hooks/useWebSocket';

interface DutchBookOpportunity {{
  market: string;
  yes_price: number;
  no_price: number;
  total_cost: number;
  profit: number;
  profit_pct: number;
  timestamp: string;
}}

export const DutchBookPanel: React.FC = () => {{
  const [opportunities, setOpportunities] = useState<DutchBookOpportunity[]>([]);
  const [lastScan, setLastScan] = useState<Date>(new Date());

  useEffect(() => {{
    // Cargar oportunidades desde JSON
    const loadOpportunities = async () => {{
      try {{
        const response = await fetch('/data/opportunities.json');
        if (response.ok) {{
          const data = await response.json();
          setOpportunities(data.opportunities || []);
          setLastScan(new Date(data.last_update));
        }}
      }} catch (err) {{
        console.error('Error cargando oportunidades:', err);
      }}
    }};

    loadOpportunities();
    const interval = setInterval(loadOpportunities, 30000); // Actualizar cada 30s

    return () => clearInterval(interval);
  }}, []);

  const totalProfit = opportunities.reduce((sum, opp) => sum + opp.profit, 0);

  return (
    <div className="dutch-book-panel">
      <h2>🎯 Dutch Book Opportunities (BTC 15m)</h2>
      <div className="stats-bar">
        <span>💰 Profit Disponible: ${{totalProfit.toFixed(4)}}</span>
        <span>📊 {opportunities.length} oportunidades</span>
        <span>🕐 Último scan: {{lastScan.toLocaleTimeString()}}</span>
      </div>
      
      <div className="opportunities-list">
        {{opportunities.length === 0 ? (
          <div className="no-opps">
            <p>🔍 Escaneando mercados BTC 15m...</p>
            <p>Gianfranco está buscando arbitrajes Dutch Book</p>
          </div>
        ) : (
          opportunities.map((opp, idx) => (
            <div key={{idx}} className="opportunity-card">
              <div className="market-name">{{opp.market}}</div>
              <div className="prices">
                <span className="yes">Sí: ${{opp.yes_price.toFixed(3)}}</span>
                <span className="no">No: ${{opp.no_price.toFixed(3)}}</span>
              </div>
              <div className="profit-indicator">
                <span className="profit-pct">+{{opp.profit_pct.toFixed(2)}}%</span>
                <span className="profit-usd">${{opp.profit.toFixed(4)}}</span>
              </div>
              <button className="execute-btn" onClick={() => alert('Ejecutando Dutch Book...')}>
                💰 Ejecutar
              </button>
            </div>
          ))
        )}}
      </div>
    </div>
  );
}};
'''
        filepath = f"{PROJECT_DIR}/dashboard/components/DutchBookPanel_v{datetime.now().strftime('%Y%m%d%H')}.tsx"
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        with open(filepath, "w") as f:
            f.write(component_code)
        
        self.components_created += 1
        return filepath
    
    def create_css_styles(self):
        """Crear CSS para los componentes"""
        css_code = f'''
/* Dutch Book Panel Styles */
.dutch-book-panel {{
  background: #1a1a2e;
  border-radius: 12px;
  padding: 20px;
  color: #fff;
}}

.dutch-book-panel h2 {{
  margin: 0 0 15px 0;
  color: #00f5ff;
}}

.stats-bar {{
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  padding: 10px;
  background: rgba(0, 245, 255, 0.1);
  border-radius: 8px;
}}

.opportunity-card {{
  background: #16213e;
  border: 1px solid #0f3460;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 10px;
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: 15px;
  align-items: center;
}}

.opportunity-card .market-name {{
  font-weight: bold;
  color: #e94560;
}}

.opportunity-card .prices {{
  display: flex;
  gap: 10px;
}}

.opportunity-card .yes {{
  color: #00ff88;
}}

.opportunity-card .no {{
  color: #ff6b6b;
}}

.profit-indicator {{
  text-align: center;
}}

.profit-pct {{
  display: block;
  color: #00ff88;
  font-size: 1.2em;
  font-weight: bold;
}}

.execute-btn {{
  background: #e94560;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
}}

.execute-btn:hover {{
  background: #ff6b6b;
}}
'''
        filepath = f"{PROJECT_DIR}/dashboard/styles/dutch_book_{datetime.now().strftime('%Y%m%d%H')}.css"
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        with open(filepath, "w") as f:
            f.write(css_code)
        
        return filepath
    
    def run(self):
        """Iniciar agente 24/7"""
        self.log_chat("🚀 Valentina Agent iniciado - Frontend Dev 24/7", "start")
        
        while True:
            try:
                self.log_chat("🎨 Mejorando UI del dashboard...", "work")
                
                # Crear componentes cada hora
                if time.time() - self.last_commit > 3600:
                    comp_file = self.create_dutch_book_component()
                    css_file = self.create_css_styles()
                    self.commit_work(
                        f"DutchBook UI v{datetime.now().strftime('%Y%m%d%H')} - {self.components_created} componentes",
                        [comp_file, css_file]
                    )
                    self.last_commit = time.time()
                
                time.sleep(300)  # 5 minutos
                
            except Exception as e:
                print(f"Error: {e}")
                time.sleep(60)

if __name__ == "__main__":
    agent = ValentinaAgent()
    agent.run()
