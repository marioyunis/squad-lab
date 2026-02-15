#!/usr/bin/env python3
"""
Alpha-15 Arbitrage Engine - Real Data Collection
Conecta a Binance y Polymarket CLOB para obtener datos reales
"""

import asyncio
import json
import websockets
import requests
from datetime import datetime, timedelta
import time
import threading
from typing import Dict, Optional, List
import logging

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(message)s')
logger = logging.getLogger(__name__)

class RealArbitrageMonitor:
    """Monitor de arbitraje con datos REALES de Binance y Polymarket"""
    
    def __init__(self):
        self.binance_prices = {}
        self.polymarket_prices = {}
        self.opportunities = []
        self.trades = []
        self.is_running = False
        
        # Mercados de 15 minutos de Polymarket (BTC Up/Down)
        # Estos deben actualizarse dinámicamente
        self.polymarket_markets = [
            {
                'name': 'BTC Up/Down 15m',
                'condition_id': None,  # Se descubrirá dinámicamente
                'asset': 'BTCUSDT'
            }
        ]
        
    async def connect_binance(self):
        """Conectar a WebSocket de Binance para precios en tiempo real"""
        uri = "wss://stream.binance.com:9443/ws/btcusdt@ticker"
        logger.info("🔗 Conectando a Binance WebSocket...")
        
        try:
            async with websockets.connect(uri) as websocket:
                logger.info("✅ Conectado a Binance")
                while self.is_running:
                    try:
                        message = await websocket.recv()
                        data = json.loads(message)
                        
                        if 'c' in data:
                            price = float(data['c'])
                            self.binance_prices['BTCUSDT'] = price
                            logger.info(f"📊 Binance BTC: ${price:,.2f}")
                            
                    except Exception as e:
                        logger.error(f"❌ Error Binance: {e}")
                        await asyncio.sleep(5)
                        
        except Exception as e:
            logger.error(f"❌ Error conexión Binance: {e}")
            
    def fetch_polymarket_data(self):
        """Obtener datos de Polymarket CLOB API"""
        # Por ahora usamos REST API de Polymarket
        # Los mercados de 15 minutos tienen slugs como: btc-updown-15m-{timestamp}
        
        while self.is_running:
            try:
                # Buscar mercados BTC activos
                url = "https://gamma-api.polymarket.com/markets"
                params = {
                    "active": "true",
                    "archived": "false",
                    "limit": "100"
                }
                
                response = requests.get(url, params=params, timeout=10)
                if response.status_code == 200:
                    markets = response.json()
                    
                    # Filtrar mercados de 15 minutos
                    for market in markets:
                        slug = market.get('marketSlug', '')
                        if 'btc' in slug.lower() and '15m' in slug.lower():
                            question = market.get('question', '')
                            prices = market.get('outcomePrices', [0, 0])
                            
                            # Precio implícito (probabilidad * 100 para comparar con % de cambio)
                            yes_price = float(prices[0]) if len(prices) > 0 else 0
                            
                            self.polymarket_markets.append({
                                'slug': slug,
                                'question': question,
                                'yes_price': yes_price,
                                'timestamp': datetime.now().isoformat()
                            })
                            
                            logger.info(f"🎯 Polymarket: {question[:50]}... @ {yes_price:.3f}")
                            
            except Exception as e:
                logger.error(f"❌ Error Polymarket: {e}")
                
            time.sleep(10)  # Actualizar cada 10 segundos
            
    def calculate_opportunities(self):
        """Calcular oportunidades de arbitraje"""
        while self.is_running:
            try:
                if 'BTCUSDT' in self.binance_prices and self.polymarket_markets:
                    binance_price = self.binance_prices['BTCUSDT']
                    
                    for market in self.polymarket_markets[-5:]:  # Últimos 5 mercados
                        yes_price = market.get('yes_price', 0)
                        
                        if yes_price > 0:
                            # Simular cálculo de spread
                            # En mercados Up/Down de 15m, el precio "Yes" representa
                            # la probabilidad implícita de que suba
                            
                            spread = abs(binance_price / 1000 - yes_price * 100)
                            
                            if spread > 0.5:  # Umbral mínimo de 0.5%
                                opportunity = {
                                    'timestamp': datetime.now().isoformat(),
                                    'market': market.get('question', 'N/A'),
                                    'slug': market.get('slug', 'N/A'),
                                    'binance_price': binance_price,
                                    'polymarket_yes': yes_price,
                                    'spread_percent': spread,
                                    'recommendation': 'SIMULATE_BUY' if yes_price < 0.5 else 'SIMULATE_SELL'
                                }
                                
                                self.opportunities.append(opportunity)
                                logger.info(f"🚀 OPORTUNIDAD: Spread {spread:.2f}% - {market.get('slug', 'N/A')}")
                                
            except Exception as e:
                logger.error(f"❌ Error cálculo: {e}")
                
            time.sleep(5)
            
    def save_data(self):
        """Guardar datos para el dashboard"""
        while self.is_running:
            try:
                data = {
                    'timestamp': datetime.now().isoformat(),
                    'binance_prices': self.binance_prices,
                    'polymarket_markets': self.polymarket_markets[-10:],
                    'opportunities': self.opportunities[-20:],
                    'status': 'running'
                }
                
                with open('/tmp/alpha15_real_data.json', 'w') as f:
                    json.dump(data, f, indent=2)
                    
            except Exception as e:
                logger.error(f"❌ Error guardando: {e}")
                
            time.sleep(2)
            
    async def run(self):
        """Ejecutar monitor"""
        logger.info("🚀 Iniciando Alpha-15 Real Arbitrage Monitor")
        self.is_running = True
        
        # Iniciar threads para operaciones bloqueantes
        threading.Thread(target=self.fetch_polymarket_data, daemon=True).start()
        threading.Thread(target=self.calculate_opportunities, daemon=True).start()
        threading.Thread(target=self.save_data, daemon=True).start()
        
        # Ejecutar WebSocket de Binance
        await self.connect_binance()
        
    def stop(self):
        """Detener monitor"""
        self.is_running = False
        logger.info("🛑 Monitor detenido")

if __name__ == "__main__":
    monitor = RealArbitrageMonitor()
    try:
        asyncio.run(monitor.run())
    except KeyboardInterrupt:
        monitor.stop()
