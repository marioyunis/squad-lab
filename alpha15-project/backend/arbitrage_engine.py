"""
Arbitrage Engine - Motor principal de arbitraje
FRIDAY - Real Arbitrage Engine
"""
import asyncio
import json
import logging
from typing import Dict, List, Optional
from dataclasses import dataclass, asdict
from datetime import datetime
import sys
import os

# Añadir directorio al path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from binance_client import BinanceClient
from polymarket_client import PolymarketClient
from risk_manager import RiskManager, RiskConfig

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@dataclass
class ArbitrageOpportunity:
    """Oportunidad de arbitraje detectada"""
    symbol: str
    buy_exchange: str
    sell_exchange: str
    buy_price: float
    sell_price: float
    spread_pct: float
    profit_potential: float
    timestamp: str
    confidence: float
    
    def to_dict(self):
        return asdict(self)

class ArbitrageEngine:
    """
    Motor principal de arbitraje entre Binance y Polymarket
    Detecta discrepancias de precio y ejecuta oportunidades
    """
    
    def __init__(self, 
                 symbols: List[str] = None,
                 min_spread: float = 0.005,  # 0.5% mínimo
                 poll_interval: int = 5):
        
        self.symbols = symbols or ["btcusdt", "ethusdt", "solusdt"]
        self.min_spread = min_spread
        self.poll_interval = poll_interval
        
        # Clientes
        self.binance = BinanceClient(self.symbols)
        self.polymarket = PolymarketClient()
        
        # Risk Manager
        risk_config = RiskConfig(
            max_position_size_usd=500.0,
            max_portfolio_exposure=0.15,
            max_single_trade_pct=0.03,
            min_profit_threshold=0.001,
            stop_loss_pct=0.015,
            take_profit_pct=0.03
        )
        self.risk_manager = RiskManager(risk_config, portfolio_value=10000.0)
        
        # Estado
        self.running = False
        self.opportunities: List[ArbitrageOpportunity] = []
        self.last_prices: Dict[str, Dict[str, float]] = {}
        self.stats = {
            "checks": 0,
            "opportunities_found": 0,
            "trades_executed": 0,
            "errors": 0,
            "start_time": None
        }
        
        # Callback para precios
        self.binance.add_callback(self._on_price_update)
        
    async def _on_price_update(self, exchange: str, symbol: str, 
                               new_price: float, old_price: Optional[float]):
        """Callback cuando hay actualización de precio"""
        if symbol not in self.last_prices:
            self.last_prices[symbol] = {}
        self.last_prices[symbol][exchange] = new_price
        
        # Trigger check de arbitraje
        await self._check_arbitrage(symbol)
        
    async def _check_arbitrage(self, symbol: str):
        """Verificar oportunidades de arbitraje para un símbolo"""
        prices = self.last_prices.get(symbol, {})
        
        if len(prices) < 2:
            return  # Necesitamos precios de ambos exchanges
            
        binance_price = prices.get('binance')
        polymarket_price = prices.get('polymarket')
        
        if not binance_price or not polymarket_price:
            return
            
        self.stats["checks"] += 1
        
        # Calcular spreads en ambas direcciones
        # Escenario 1: Comprar en Binance, vender en Polymarket
        spread_1 = (polymarket_price - binance_price) / binance_price
        
        # Escenario 2: Comprar en Polymarket, vender en Binance  
        spread_2 = (binance_price - polymarket_price) / polymarket_price
        
        # Detectar mejor oportunidad
        best_spread = max(spread_1, spread_2)
        
        if best_spread >= self.min_spread:
            if spread_1 > spread_2:
                opportunity = ArbitrageOpportunity(
                    symbol=symbol.upper(),
                    buy_exchange="Binance",
                    sell_exchange="Polymarket",
                    buy_price=binance_price,
                    sell_price=polymarket_price,
                    spread_pct=spread_1 * 100,
                    profit_potential=self._calculate_profit(binance_price, polymarket_price),
                    timestamp=datetime.now().isoformat(),
                    confidence=self._calculate_confidence(spread_1, symbol)
                )
            else:
                opportunity = ArbitrageOpportunity(
                    symbol=symbol.upper(),
                    buy_exchange="Polymarket",
                    sell_exchange="Binance",
                    buy_price=polymarket_price,
                    sell_price=binance_price,
                    spread_pct=spread_2 * 100,
                    profit_potential=self._calculate_profit(polymarket_price, binance_price),
                    timestamp=datetime.now().isoformat(),
                    confidence=self._calculate_confidence(spread_2, symbol)
                )
                
            self.opportunities.append(opportunity)
            self.stats["opportunities_found"] += 1
            
            logger.info(f"\n{'='*60}")
            logger.info(f"🎯 ARBITRAJE DETECTADO - {opportunity.symbol}")
            logger.info(f"{'='*60}")
            logger.info(f"   Comprar en:  {opportunity.buy_exchange} @ ${opportunity.buy_price:,.2f}")
            logger.info(f"   Vender en:   {opportunity.sell_exchange} @ ${opportunity.sell_price:,.2f}")
            logger.info(f"   Spread:      {opportunity.spread_pct:.3f}%")
            logger.info(f"   Profit Est:  ${opportunity.profit_potential:,.2f}")
            logger.info(f"   Confianza:   {opportunity.confidence:.2%}")
            logger.info(f"{'='*60}\n")
            
            # Intentar ejecutar trade si pasa validación de riesgo
            await self._evaluate_execution(opportunity)
            
    def _calculate_profit(self, buy_price: float, sell_price: float) -> float:
        """Calcular profit potencial en USD"""
        # Asumir tamaño de posición base de $1000
        position_size = 1000.0
        quantity = position_size / buy_price
        gross_profit = quantity * (sell_price - buy_price)
        
        # Restar fees estimados (0.1% Binance + 0.5% Polymarket aprox)
        fees = position_size * 0.006
        
        return gross_profit - fees
        
    def _calculate_confidence(self, spread: float, symbol: str) -> float:
        """Calcular nivel de confianza basado en spread y volatilidad"""
        base_confidence = min(spread * 10, 0.95)  # Máximo 95%
        
        # Ajustar por liquidez del par
        if symbol in ['btcusdt', 'ethusdt']:
            base_confidence *= 1.1  # Más líquido = más confianza
            
        return min(base_confidence, 0.99)
        
    async def _evaluate_execution(self, opportunity: ArbitrageOpportunity):
        """Evaluar si ejecutar el trade basado en gestión de riesgo"""
        try:
            position = self.risk_manager.open_position(
                symbol=opportunity.symbol,
                buy_exchange=opportunity.buy_exchange.lower(),
                sell_exchange=opportunity.sell_exchange.lower(),
                buy_price=opportunity.buy_price,
                sell_price=opportunity.sell_price
            )
            
            if position:
                self.stats["trades_executed"] += 1
                logger.info(f"[ENGINE] ✅ Trade ejecutado: {position.symbol}")
            else:
                logger.info(f"[ENGINE] ⏸️ Oportunidad rechazada por gestión de riesgo")
                
        except Exception as e:
            logger.error(f"[ENGINE] ❌ Error evaluando ejecución: {e}")
            self.stats["errors"] += 1
            
    async def _update_polymarket_prices(self):
        """Actualizar precios de Polymarket periódicamente"""
        while self.running:
            try:
                for symbol in self.symbols:
                    price = await self.polymarket.get_crypto_price(symbol)
                    if price:
                        if symbol not in self.last_prices:
                            self.last_prices[symbol] = {}
                        self.last_prices[symbol]['polymarket'] = price
                        
                        # Verificar arbitraje
                        await self._check_arbitrage(symbol)
                        
                await asyncio.sleep(self.poll_interval)
                
            except Exception as e:
                logger.error(f"[ENGINE] Error actualizando Polymarket: {e}")
                self.stats["errors"] += 1
                await asyncio.sleep(self.poll_interval)
                
    async def _update_positions(self):
        """Actualizar estado de posiciones abiertas"""
        while self.running:
            try:
                for position_id, position in list(self.risk_manager.positions.items()):
                    if position.status == "open":
                        # Obtener precios actuales
                        prices = self.last_prices.get(position.symbol.lower(), {})
                        current_buy = prices.get(position.buy_exchange)
                        current_sell = prices.get(position.sell_exchange)
                        
                        if current_buy and current_sell:
                            self.risk_manager.update_position(
                                position_id, current_buy, current_sell
                            )
                            
                await asyncio.sleep(2)  # Check frecuente para stops
                
            except Exception as e:
                logger.error(f"[ENGINE] Error actualizando posiciones: {e}")
                await asyncio.sleep(2)
                
    async def _status_reporter(self):
        """Reportar estado periódicamente"""
        while self.running:
            try:
                runtime = 0
                if self.stats["start_time"]:
                    runtime = (datetime.now() - self.stats["start_time"]).total_seconds()
                    
                report = {
                    "timestamp": datetime.now().isoformat(),
                    "runtime_seconds": int(runtime),
                    "status": "running" if self.running else "stopped",
                    "prices": {
                        sym: {
                            ex: f"${p:,.2f}" 
                            for ex, p in prices.items()
                        }
                        for sym, prices in list(self.last_prices.items())[:3]
                    },
                    "stats": self.stats,
                    "risk": self.risk_manager.get_risk_report()
                }
                
                logger.info(f"\n📊 STATUS REPORT - {datetime.now().strftime('%H:%M:%S')}")
                logger.info(f"   Runtime: {runtime:.0f}s | Checks: {self.stats['checks']}")
                logger.info(f"   Oportunidades: {self.stats['opportunities_found']} | Trades: {self.stats['trades_executed']}")
                logger.info(f"   PnL Total: {self.risk_manager.get_risk_report()['total_pnl']}")
                logger.info(f"   Open Positions: {self.risk_manager.get_risk_report()['open_positions']}")
                
            except Exception as e:
                logger.error(f"[ENGINE] Error en status reporter: {e}")
                
            await asyncio.sleep(30)  # Reportar cada 30 segundos
            
    async def run(self):
        """Iniciar el motor de arbitraje"""
        logger.info("\n" + "="*60)
        logger.info("🚀 FRIDAY ARBITRAGE ENGINE - INICIANDO")
        logger.info("="*60)
        logger.info(f"Símbolos: {self.symbols}")
        logger.info(f"Min Spread: {self.min_spread:.2%}")
        logger.info(f"Poll Interval: {self.poll_interval}s")
        logger.info("="*60 + "\n")
        
        self.running = True
        self.stats["start_time"] = datetime.now()
        
        # Cargar mercados de Polymarket
        logger.info("[ENGINE] Cargando mercados de Polymarket...")
        await self.polymarket.get_markets(limit=50)
        
        # Iniciar todas las tareas
        tasks = [
            asyncio.create_task(self.binance.connect()),
            asyncio.create_task(self._update_polymarket_prices()),
            asyncio.create_task(self._update_positions()),
            asyncio.create_task(self._status_reporter())
        ]
        
        try:
            await asyncio.gather(*tasks)
        except asyncio.CancelledError:
            logger.info("[ENGINE] Tareas canceladas")
        except Exception as e:
            logger.error(f"[ENGINE] Error fatal: {e}")
        finally:
            await self.stop()
            
    async def stop(self):
        """Detener el motor"""
        logger.info("\n[ENGINE] Deteniendo motor de arbitraje...")
        self.running = False
        
        await self.binance.disconnect()
        await self.polymarket.close()
        
        # Reporte final
        logger.info("\n" + "="*60)
        logger.info("📊 REPORTE FINAL")
        logger.info("="*60)
        logger.info(f"Tiempo de ejecución: {self.stats['start_time']}")
        logger.info(f"Checks realizados: {self.stats['checks']}")
        logger.info(f"Oportunidades encontradas: {self.stats['opportunities_found']}")
        logger.info(f"Trades ejecutados: {self.stats['trades_executed']}")
        logger.info(f"Errores: {self.stats['errors']}")
        logger.info(f"\nRisk Metrics:")
        for key, value in self.risk_manager.get_risk_report().items():
            logger.info(f"   {key}: {value}")
        logger.info("="*60)
        
    def get_full_report(self) -> dict:
        """Obtener reporte completo del motor"""
        return {
            "engine_status": "running" if self.running else "stopped",
            "stats": self.stats,
            "current_prices": self.last_prices,
            "recent_opportunities": [opp.to_dict() for opp in self.opportunities[-10:]],
            "risk_report": self.risk_manager.get_risk_report(),
            "positions": [
                {
                    "symbol": p.symbol,
                    "status": p.status,
                    "pnl": p.pnl,
                    "buy_exchange": p.buy_exchange,
                    "sell_exchange": p.sell_exchange
                }
                for p in self.risk_manager.positions.values()
            ]
        }

# Entry point
async def main():
    """Función principal"""
    engine = ArbitrageEngine(
        symbols=["btcusdt", "ethusdt", "solusdt"],
        min_spread=0.003,  # 0.3% mínimo
        poll_interval=5
    )
    
    try:
        await engine.run()
    except KeyboardInterrupt:
        logger.info("\n[MAIN] Interrupción de usuario detectada")
        await engine.stop()

if __name__ == "__main__":
    # Ejecutar
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n[MAIN] Programa terminado por usuario")
        sys.exit(0)