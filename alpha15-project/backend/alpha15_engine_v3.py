#!/usr/bin/env python3
"""
Alpha-15 Real Arbitrage Engine v3
Usando REST API (Binance bloquea WebSockets desde VPS)
"""

import json
import requests
from datetime import datetime, timedelta
import time
import threading
from typing import Dict, List
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(message)s',
    handlers=[
        logging.FileHandler('/tmp/alpha15_engine.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger('Alpha15')

class Alpha15Engine:
    """
    Motor de arbitraje usando REST API (compatible con VPS)
    """
    
    def __init__(self):
        self.binance_prices = {}
        self.polymarket_data = {}
        self.opportunities = []
        self.simulated_trades = []
        self.is_running = False
        self.pnl = {'total': 0.0, 'today': 0.0, 'trades': 0, 'win_rate': 0.0}
        
        # Configuración
        self.min_spread = 0.5
        self.simulation_mode = True
        
    def fetch_binance_prices(self):
        """Obtener precios de Binance via REST API"""
        logger.info("🔌 Conectando a Binance REST API...")
        
        while self.is_running:
            try:
                # Obtener precios de tickers
                url = "https://api.binance.com/api/v3/ticker/24hr"
                symbols = ["BTCUSDT", "ETHUSDT", "SOLUSDT"]
                
                for symbol in symbols:
                    params = {'symbol': symbol}
                    response = requests.get(url, params=params, timeout=10)
                    
                    if response.status_code == 200:
                        data = response.json()
                        price = float(data['lastPrice'])
                        change_24h = float(data['priceChangePercent'])
                        
                        self.binance_prices[symbol] = {
                            'price': price,
                            'change_24h': change_24h,
                            'timestamp': datetime.now().isoformat()
                        }
                        
                        logger.info(f"📊 {symbol}: ${price:,.2f} ({change_24h:+.2f}%)")
                    else:
                        logger.warning(f"⚠️ Binance HTTP {response.status_code}")
                        
            except Exception as e:
                logger.error(f"❌ Error Binance: {e}")
                
            time.sleep(5)  # Actualizar cada 5 segundos
            
    def fetch_polymarket_data(self):
        """Obtener datos de Polymarket"""
        logger.info("🎯 Obteniendo datos de Polymarket...")
        
        while self.is_running:
            try:
                # Obtener mercados activos
                url = "https://gamma-api.polymarket.com/markets"
                params = {
                    "active": "true",
                    "archived": "false",
                    "limit": "20"
                }
                
                response = requests.get(url, params=params, timeout=10)
                
                if response.status_code == 200:
                    markets = response.json()
                    
                    # Buscar mercados BTC/ETH
                    crypto_markets = []
                    for market in markets:
                        question = market.get('question', '').lower()
                        if 'bitcoin' in question or 'btc' in question or 'ethereum' in question or 'eth' in question:
                            prices = market.get('outcomePrices', [0, 0])
                            crypto_markets.append({
                                'question': market.get('question'),
                                'slug': market.get('marketSlug'),
                                'yes_price': float(prices[0]) if len(prices) > 0 else 0,
                                'no_price': float(prices[1]) if len(prices) > 1 else 0,
                                'volume': market.get('volume', 0),
                                'timestamp': datetime.now().isoformat()
                            })
                    
                    self.polymarket_data = {
                        'timestamp': datetime.now().isoformat(),
                        'markets': crypto_markets
                    }
                    
                    if crypto_markets:
                        logger.info(f"🎯 Polymarket: {len(crypto_markets)} mercados crypto encontrados")
                        for m in crypto_markets[:2]:
                            logger.info(f"   - {m['question'][:50]}... Yes: {m['yes_price']:.3f}")
                    
            except Exception as e:
                logger.error(f"❌ Error Polymarket: {e}")
                
            time.sleep(10)
            
    def detect_opportunities(self):
        """Detectar oportunidades de arbitraje"""
        logger.info("🔍 Detector de oportunidades iniciado...")
        
        while self.is_running:
            try:
                if not self.binance_prices or not self.polymarket_data.get('markets'):
                    time.sleep(1)
                    continue
                
                btc_price = self.binance_prices.get('BTCUSDT', {}).get('price', 0)
                eth_price = self.binance_prices.get('ETHUSDT', {}).get('price', 0)
                
                for market in self.polymarket_data['markets']:
                    question = market.get('question', '').lower()
                    yes_price = market.get('yes_price', 0.5)
                    
                    # Detectar dirección del mercado
                    is_btc = 'bitcoin' in question or 'btc' in question
                    is_eth = 'ethereum' in question or 'eth' in question
                    
                    if not (is_btc or is_eth):
                        continue
                    
                    # Calcular spread (simplificado)
                    # Si yes_price < 0.5, el mercado favorece NO (precio bajo)
                    # Si yes_price > 0.5, el mercado favorece YES (precio alto)
                    
                    spread = abs(0.5 - yes_price) * 100
                    
                    if spread > self.min_spread:
                        direction = 'UP' if yes_price < 0.5 else 'DOWN'
                        
                        opportunity = {
                            'timestamp': datetime.now().isoformat(),
                            'market': market.get('question'),
                            'slug': market.get('slug'),
                            'asset': 'BTC' if is_btc else 'ETH',
                            'binance_price': btc_price if is_btc else eth_price,
                            'polymarket_yes': yes_price,
                            'spread_percent': spread,
                            'direction': direction,
                            'confidence': min(spread * 2, 95)
                        }
                        
                        self.opportunities.append(opportunity)
                        logger.info(f"🚀 OPORTUNIDAD: {market.get('question')[:40]}... Spread: {spread:.2f}%")
                        
                        # Simular trade
                        self.simulate_trade(opportunity)
                        
            except Exception as e:
                logger.error(f"❌ Error detector: {e}")
                
            time.sleep(3)
            
    def simulate_trade(self, opportunity: Dict):
        """Simular un trade"""
        try:
            capital = 50.0
            yes_price = opportunity['polymarket_yes']
            
            if opportunity['direction'] == 'UP':
                entry_price = yes_price
                exit_price = 1.0
            else:
                entry_price = 1.0 - yes_price
                exit_price = 1.0
            
            shares = capital / entry_price
            payout = shares * exit_price
            gross_profit = payout - capital
            fees = capital * 0.02
            net_profit = gross_profit - fees
            
            trade = {
                'id': len(self.simulated_trades) + 1,
                'timestamp': datetime.now().isoformat(),
                'market': opportunity['market'],
                'asset': opportunity['asset'],
                'direction': opportunity['direction'],
                'capital': capital,
                'entry_price': entry_price,
                'simulated_exit': exit_price,
                'gross_profit': gross_profit,
                'fees': fees,
                'net_profit': net_profit,
                'status': 'SIMULATED'
            }
            
            self.simulated_trades.append(trade)
            self.pnl['total'] += net_profit
            self.pnl['today'] += net_profit
            self.pnl['trades'] += 1
            
            winning = len([t for t in self.simulated_trades if t['net_profit'] > 0])
            self.pnl['win_rate'] = (winning / len(self.simulated_trades)) * 100
            
            logger.info(f"💰 TRADE: ${net_profit:+.2f} | Total: ${self.pnl['total']:+.2f} | Win Rate: {self.pnl['win_rate']:.1f}%")
            
        except Exception as e:
            logger.error(f"❌ Error trade: {e}")
            
    def save_data(self):
        """Guardar datos para dashboard"""
        while self.is_running:
            try:
                data = {
                    'timestamp': datetime.now().isoformat(),
                    'status': 'running',
                    'binance_prices': self.binance_prices,
                    'polymarket_data': self.polymarket_data,
                    'opportunities': self.opportunities[-10:],
                    'simulated_trades': self.simulated_trades[-20:],
                    'pnl': self.pnl
                }
                
                with open('/tmp/alpha15_live_data.json', 'w') as f:
                    json.dump(data, f, indent=2)
                    
            except Exception as e:
                logger.error(f"❌ Error guardando: {e}")
                
            time.sleep(2)
            
    def run(self):
        """Iniciar motor"""
        logger.info("=" * 60)
        logger.info("🚀 ALPHA-15 REAL ARBITRAGE ENGINE v3")
        logger.info("   Usando REST API (datos reales)")
        logger.info("=" * 60)
        
        self.is_running = True
        
        # Iniciar threads
        threading.Thread(target=self.fetch_binance_prices, daemon=True).start()
        threading.Thread(target=self.fetch_polymarket_data, daemon=True).start()
        threading.Thread(target=self.detect_opportunities, daemon=True).start()
        threading.Thread(target=self.save_data, daemon=True).start()
        
        # Mantener vivo
        try:
            while self.is_running:
                time.sleep(1)
        except KeyboardInterrupt:
            self.stop()
            
    def stop(self):
        """Detener"""
        self.is_running = False
        logger.info("🛑 Motor detenido")

if __name__ == "__main__":
    engine = Alpha15Engine()
    engine.run()
