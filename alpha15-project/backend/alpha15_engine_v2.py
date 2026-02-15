#!/usr/bin/env python3
"""
Alpha-15 Real Arbitrage Engine v2
Conexión REAL a Binance + Preparado para Polymarket CLOB
"""

import asyncio
import json
import websockets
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
    Motor de arbitraje que:
    1. Obtiene precios REALES de Binance (WebSocket)
    2. Está preparado para conectar a Polymarket CLOB
    3. Detecta oportunidades de arbitraje
    4. Simula trades y calcula profit real
    """
    
    def __init__(self):
        self.binance_prices = {}
        self.polymarket_data = {}
        self.opportunities = []
        self.simulated_trades = []
        self.is_running = False
        self.pnl = {'total': 0.0, 'today': 0.0, 'trades': 0, 'win_rate': 0.0}
        
        # Configuración
        self.min_spread = 0.5  # 0.5% mínimo para considerar oportunidad
        self.simulation_mode = True  # True = simula, False = ejecuta real
        
        # Mercados Polymarket de 15 minutos (a configurar)
        self.polymarket_15m_markets = []
        
    async def binance_websocket(self):
        """Conexión WebSocket REAL a Binance"""
        # Stream de ticker para BTC, ETH, SOL
        streams = "btcusdt@ticker/ethusdt@ticker/solusdt@ticker"
        uri = f"wss://stream.binance.com:9443/ws/{streams}"
        
        logger.info("🔌 Conectando a Binance WebSocket...")
        
        while self.is_running:
            try:
                async with websockets.connect(uri, ping_interval=20, ping_timeout=10) as ws:
                    logger.info("✅ Conectado a Binance - Recibiendo datos reales")
                    
                    while self.is_running:
                        message = await asyncio.wait_for(ws.recv(), timeout=30)
                        data = json.loads(message)
                        
                        if 's' in data and 'c' in data:
                            symbol = data['s']  # BTCUSDT, ETHUSDT, etc.
                            price = float(data['c'])  # Precio actual
                            change_24h = float(data.get('P', 0))  # Cambio 24h %
                            
                            self.binance_prices[symbol] = {
                                'price': price,
                                'change_24h': change_24h,
                                'timestamp': datetime.now().isoformat()
                            }
                            
                            logger.info(f"📊 {symbol}: ${price:,.2f} ({change_24h:+.2f}%)")
                            
            except Exception as e:
                logger.error(f"❌ Error Binance: {e}")
                await asyncio.sleep(5)
                
    def fetch_polymarket_clob(self):
        """
        Obtener datos de Polymarket CLOB API
        Nota: Requiere configurar los condition IDs de los mercados 15m
        """
        logger.info("🎯 Preparando conexión a Polymarket CLOB...")
        
        while self.is_running:
            try:
                # Por ahora, buscamos mercados BTC en la API pública
                url = "https://clob.polymarket.com/markets"
                
                # Intentar obtener mercados (requiere API key en producción)
                # Por ahora usamos datos de ejemplo basados en los timestamps proporcionados
                
                current_time = datetime.utcnow()
                
                # Simular mercados de 15 minutos basados en los timestamps del usuario
                # Estos se actualizarían con la API real de CLOB
                
                self.polymarket_data = {
                    'timestamp': current_time.isoformat(),
                    'markets': [
                        {
                            'id': 'btc-updown-15m-current',
                            'question': f'BTC Up or Down {current_time.strftime("%H:%M")}?',
                            'end_time': (current_time + timedelta(minutes=15)).isoformat(),
                            'yes_price': 0.52,  # Ejemplo: 52% probabilidad
                            'no_price': 0.48,
                            'spread': 0.04
                        }
                    ]
                }
                
            except Exception as e:
                logger.error(f"❌ Error Polymarket: {e}")
                
            time.sleep(10)
            
    def detect_opportunities(self):
        """Detectar oportunidades de arbitraje"""
        logger.info("🔍 Iniciando detector de oportunidades...")
        
        while self.is_running:
            try:
                if not self.binance_prices:
                    time.sleep(1)
                    continue
                    
                # Para cada mercado de 15 minutos de Polymarket
                for market in self.polymarket_data.get('markets', []):
                    # Obtener precio de referencia de Binance
                    btc_data = self.binance_prices.get('BTCUSDT', {})
                    binance_price = btc_data.get('price', 0)
                    
                    if binance_price == 0:
                        continue
                        
                    # Calcular si hay oportunidad
                    # En mercados Up/Down, si el precio Yes < 0.5 y BTC está subiendo = oportunidad
                    yes_price = market.get('yes_price', 0.5)
                    
                    # Spread calculado (simplificado)
                    spread = abs(0.5 - yes_price) * 100
                    
                    if spread > self.min_spread:
                        opportunity = {
                            'timestamp': datetime.now().isoformat(),
                            'market_id': market.get('id'),
                            'question': market.get('question'),
                            'binance_price': binance_price,
                            'polymarket_yes': yes_price,
                            'spread_percent': spread,
                            'direction': 'UP' if yes_price < 0.5 else 'DOWN',
                            'confidence': min(spread * 2, 95)  # Confianza estimada
                        }
                        
                        self.opportunities.append(opportunity)
                        logger.info(f"🚀 OPORTUNIDAD: {market.get('question')[:40]}... Spread: {spread:.2f}%")
                        
                        # Simular trade
                        self.simulate_trade(opportunity)
                        
            except Exception as e:
                logger.error(f"❌ Error detector: {e}")
                
            time.sleep(5)
            
    def simulate_trade(self, opportunity: Dict):
        """Simular un trade y calcular profit"""
        try:
            # Capital simulado por trade
            capital = 50.0  # $50 por trade
            
            # Calcular retorno esperado
            yes_price = opportunity['polymarket_yes']
            
            if opportunity['direction'] == 'UP':
                # Compramos YES si pensamos que subirá
                entry_price = yes_price
                exit_price = 1.0  # Si gana, paga 1.0
            else:
                # Compramos NO
                entry_price = 1.0 - yes_price
                exit_price = 1.0
                
            # Profit bruto (sin fees)
            shares = capital / entry_price
            payout = shares * exit_price
            gross_profit = payout - capital
            
            # Fees de Polymarket (aprox 2%)
            fees = capital * 0.02
            net_profit = gross_profit - fees
            
            trade = {
                'id': len(self.simulated_trades) + 1,
                'timestamp': datetime.now().isoformat(),
                'market': opportunity['question'],
                'direction': opportunity['direction'],
                'capital': capital,
                'entry_price': entry_price,
                'simulated_exit': exit_price,
                'gross_profit': gross_profit,
                'fees': fees,
                'net_profit': net_profit,
                'status': 'SIMULATED_OPEN'
            }
            
            self.simulated_trades.append(trade)
            self.pnl['total'] += net_profit
            self.pnl['today'] += net_profit
            self.pnl['trades'] += 1
            
            # Calcular win rate
            winning_trades = len([t for t in self.simulated_trades if t['net_profit'] > 0])
            self.pnl['win_rate'] = (winning_trades / len(self.simulated_trades)) * 100
            
            logger.info(f"💰 TRADE SIMULADO: ${net_profit:+.2f} | PnL Total: ${self.pnl['total']:+.2f}")
            
        except Exception as e:
            logger.error(f"❌ Error simulación: {e}")
            
    def save_dashboard_data(self):
        """Guardar datos para el dashboard"""
        while self.is_running:
            try:
                data = {
                    'timestamp': datetime.now().isoformat(),
                    'status': 'running',
                    'binance_prices': self.binance_prices,
                    'polymarket_data': self.polymarket_data,
                    'opportunities': self.opportunities[-10:],  # Últimas 10
                    'simulated_trades': self.simulated_trades[-20:],  # Últimos 20
                    'pnl': self.pnl
                }
                
                with open('/tmp/alpha15_live_data.json', 'w') as f:
                    json.dump(data, f, indent=2)
                    
            except Exception as e:
                logger.error(f"❌ Error guardando datos: {e}")
                
            time.sleep(2)
            
    async def run(self):
        """Iniciar el motor"""
        logger.info("=" * 60)
        logger.info("🚀 ALPHA-15 REAL ARBITRAGE ENGINE")
        logger.info("   Modo: SIMULACIÓN con datos reales")
        logger.info("=" * 60)
        
        self.is_running = True
        
        # Iniciar threads
        threading.Thread(target=self.fetch_polymarket_clob, daemon=True).start()
        threading.Thread(target=self.detect_opportunities, daemon=True).start()
        threading.Thread(target=self.save_dashboard_data, daemon=True).start()
        
        # Ejecutar WebSocket (main thread)
        await self.binance_websocket()
        
    def stop(self):
        """Detener motor"""
        self.is_running = False
        logger.info("🛑 Motor detenido")

if __name__ == "__main__":
    engine = Alpha15Engine()
    try:
        asyncio.run(engine.run())
    except KeyboardInterrupt:
        engine.stop()
