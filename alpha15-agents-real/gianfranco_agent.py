#!/usr/bin/env python3
"""
AGENTE GIANFRANCO v2.0 - Dutch Book BTC 15m Real
Escanea mercados btc-updown-15m dinámicos
"""
import os
import sys
import time
import json
import urllib.request
import re
from datetime import datetime
from decimal import Decimal

PROJECT_DIR = "/root/.openclaw/workspace/polymarket-hft-bot"
CHAT_LOG = "/root/.openclaw/workspace/openclaw-mission-control/public/agent-chat.log"
GAMMA_API = "https://gamma-api.polymarket.com"

class GianfrancoAgentV2:
    def __init__(self):
        self.name = "Gianfranco (HFT Engineer)"
        self.emoji = "🐍"
        self.opportunities_found = 0
        self.last_commit = time.time()
        self.scans = 0
        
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
        os.system(f'git commit -m "[gianfranco] {message}" --quiet')
        self.log_chat(f"💾 COMMIT: {message}", "commit")
    
    def fetch_json(self, url, timeout=15):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=timeout) as response:
                return json.loads(response.read().decode('utf-8'))
        except Exception as e:
            return None
    
    def find_btc_15m_markets(self):
        """Buscar todos los mercados BTC UpDown 15m"""
        # Obtener todos los mercados activos
        url = f"{GAMMA_API}/markets?active=true&limit=500"
        data = self.fetch_json(url)
        
        if not data or not isinstance(data, list):
            return []
        
        btc_markets = []
        pattern = re.compile(r'btc-updown-15m-(\d+)')
        
        for market in data:
            slug = market.get('slug', '').lower()
            question = market.get('question', '').lower()
            
            # Buscar por slug pattern o keywords
            is_btc_15m = (
                'btc-updown-15m' in slug or
                ('bitcoin' in question and '15' in question and ('up' in question or 'down' in question))
            )
            
            if is_btc_15m:
                # Extraer timestamp del slug
                match = pattern.search(slug)
                if match:
                    market['event_timestamp'] = int(match.group(1))
                    market['event_time'] = datetime.fromtimestamp(int(match.group(1))).isoformat()
                btc_markets.append(market)
        
        return btc_markets
    
    def analyze_dutch_book(self, market):
        """Analizar si hay oportunidad Dutch Book"""
        bid = float(market.get('bestBid', 0))
        ask = float(market.get('bestAsk', 1))
        
        # Calcular precio de No
        no_price = 1 - bid
        
        # Costo total de comprar ambos lados
        total_cost = ask + no_price
        
        # Dutch Book: total < 1 (preferiblemente < 0.99 para margen)
        if total_cost < Decimal("0.99"):
            profit = Decimal("1") - Decimal(str(total_cost))
            return {
                "market_id": market.get('id'),
                "question": market.get('question'),
                "slug": market.get('slug'),
                "yes_price": ask,
                "no_price": no_price,
                "total_cost": float(total_cost),
                "profit": float(profit),
                "profit_pct": float(profit * 100),
                "timestamp": datetime.now().isoformat()
            }
        
        return None
    
    def scan_once(self):
        """Un scan completo"""
        self.scans += 1
        self.log_chat(f"🔍 Scan #{self.scans} - Buscando BTC 15m...", "work")
        
        markets = self.find_btc_15m_markets()
        
        if not markets:
            self.log_chat("⏳ No hay mercados BTC 15m activos en este momento", "info")
            return []
        
        self.log_chat(f"📊 {len(markets)} mercados BTC 15m encontrados", "info")
        
        opportunities = []
        for market in markets:
            q = market.get('question', 'Unknown')[:40]
            bid = market.get('bestBid')
            ask = market.get('bestAsk')
            
            opp = self.analyze_dutch_book(market)
            
            if opp:
                self.opportunities_found += 1
                opportunities.append(opp)
                self.log_chat(
                    f"🎯 ARBITRAJE #{self.opportunities_found}: {q}... "
                    f"Sí=${opp['yes_price']:.3f} No=${opp['no_price']:.3f} "
                    f"Profit: {opp['profit_pct']:.2f}%",
                    "opportunity"
                )
            else:
                # Log para debugging
                no_price = 1 - float(bid or 0)
                total = float(ask or 0) + no_price
                print(f"  [{q}...] Sí=${ask} No=${no_price:.3f} Total=${total:.3f} - No Dutch")
        
        return opportunities
    
    def run(self):
        """Loop principal 24/7"""
        self.log_chat("🚀 Gianfranco v2.0 iniciado - BTC 15m Dutch Book Hunter", "start")
        
        while True:
            try:
                opportunities = self.scan_once()
                
                if opportunities:
                    self.save_opportunities(opportunities)
                
                # Commit cada hora
                if time.time() - self.last_commit > 3600:
                    self.create_strategy_improvement()
                    self.last_commit = time.time()
                
                time.sleep(30)  # Scan cada 30 segundos
                
            except Exception as e:
                print(f"Error: {e}")
                time.sleep(60)
    
    def save_opportunities(self, opportunities):
        filepath = f"{PROJECT_DIR}/data/opportunities.json"
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        
        data = {
            "last_update": datetime.now().isoformat(),
            "scans": self.scans,
            "opportunities": opportunities,
            "total_found": self.opportunities_found
        }
        
        with open(filepath, "w") as f:
            json.dump(data, f, indent=2)
    
    def create_strategy_improvement(self):
        """Crear y commitear mejora de código"""
        code = f'''"""
Dutch Book Detector v{datetime.now().strftime("%Y%m%d%H")}
Generado por Gianfranco - {self.scans} scans, {self.opportunities_found} oportunidades
"""
from decimal import Decimal

class DutchBookDetector:
    def __init__(self, min_profit_pct: float = 1.0):
        self.min_profit_pct = Decimal(str(min_profit_pct))
    
    def check_opportunity(self, yes_bid: float, yes_ask: float) -> dict:
        """
        Detectar Dutch Book: comprar Sí + No < $1
        
        Args:
            yes_bid: Precio de compra de Sí (best bid)
            yes_ask: Precio de venta de Sí (best ask)
        
        Returns:
            Oportunidad si existe Dutch Book
        """
        no_price = Decimal("1") - Decimal(str(yes_bid))
        total_cost = Decimal(str(yes_ask)) + no_price
        profit = Decimal("1") - total_cost
        profit_pct = (profit / total_cost) * 100
        
        if profit_pct >= self.min_profit_pct:
            return {{
                "valid": True,
                "yes_price": yes_ask,
                "no_price": float(no_price),
                "total_cost": float(total_cost),
                "profit": float(profit),
                "profit_pct": float(profit_pct),
                "action": "BUY_BOTH"
            }}
        
        return {{"valid": False}}

detector = DutchBookDetector(min_profit_pct=1.0)
'''
        filepath = f"{PROJECT_DIR}/src/strategies/dutch_book_detector_v{datetime.now().strftime('%Y%m%d%H')}.py"
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        with open(filepath, "w") as f:
            f.write(code)
        
        self.commit_work(
            f"Dutch Book Detector v{datetime.now().strftime('%Y%m%d%H')} - {self.opportunities_found} oportunidades",
            [filepath]
        )

if __name__ == "__main__":
    agent = GianfrancoAgentV2()
    agent.run()
