"""
Risk Manager - Gestión de riesgo para arbitraje
FRIDAY - Real Arbitrage Engine
"""
from dataclasses import dataclass
from typing import Optional, Dict, List
from decimal import Decimal, ROUND_DOWN
import logging
from datetime import datetime

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class RiskConfig:
    """Configuración de gestión de riesgo"""
    max_position_size_usd: float = 1000.0
    max_portfolio_exposure: float = 0.2  # 20% del capital
    max_single_trade_pct: float = 0.05   # 5% por trade
    min_profit_threshold: float = 0.001  # 0.1% mínimo de profit
    max_slippage: float = 0.005          # 0.5% slippage máximo
    stop_loss_pct: float = 0.02          # 2% stop loss
    take_profit_pct: float = 0.05        # 5% take profit
    max_open_positions: int = 3
    cooldown_seconds: int = 60
    
@dataclass
class Position:
    """Posición abierta"""
    symbol: str
    buy_exchange: str
    sell_exchange: str
    entry_price_buy: float
    entry_price_sell: float
    size: float
    timestamp: datetime
    stop_loss: float
    take_profit: float
    pnl: float = 0.0
    status: str = "open"  # open, closed, stopped
    
class RiskManager:
    """Gestiona el riesgo del motor de arbitraje"""
    
    def __init__(self, config: RiskConfig = None, portfolio_value: float = 10000.0):
        self.config = config or RiskConfig()
        self.portfolio_value = portfolio_value
        self.positions: Dict[str, Position] = {}
        self.trade_history: List[dict] = []
        self.daily_pnl: float = 0.0
        self.daily_trades: int = 0
        self.last_trade_time: Optional[datetime] = None
        self._risk_metrics = {
            "total_trades": 0,
            "winning_trades": 0,
            "losing_trades": 0,
            "total_pnl": 0.0,
            "max_drawdown": 0.0,
            "current_drawdown": 0.0,
            "peak_value": portfolio_value
        }
        
    def calculate_position_size(self, symbol: str, entry_price: float, 
                                confidence: float = 1.0) -> float:
        """
        Calcular tamaño de posición basado en riesgo
        """
        # Calcular máximo basado en porcentaje de portfolio
        max_by_portfolio = self.portfolio_value * self.config.max_single_trade_pct
        
        # Calcular máximo absoluto
        max_absolute = self.config.max_position_size_usd
        
        # Tomar el mínimo
        max_position = min(max_by_portfolio, max_absolute)
        
        # Ajustar por confianza (0-1)
        adjusted_size = max_position * confidence
        
        # Calcular cantidad de monedas
        quantity = adjusted_size / entry_price
        
        # Redondear a 6 decimales
        quantity = float(Decimal(str(quantity)).quantize(Decimal('0.000001'), rounding=ROUND_DOWN))
        
        logger.info(f"[RISK] Position size for {symbol}: {quantity} @ ${entry_price:,.2f} = ${quantity * entry_price:,.2f}")
        
        return quantity
        
    def validate_trade(self, symbol: str, buy_price: float, sell_price: float,
                       buy_exchange: str, sell_exchange: str) -> tuple[bool, str]:
        """
        Validar si un trade cumple con las reglas de riesgo
        Retorna: (es_válido, mensaje)
        """
        # 1. Verificar cooldown
        if self.last_trade_time:
            seconds_since_last = (datetime.now() - self.last_trade_time).total_seconds()
            if seconds_since_last < self.config.cooldown_seconds:
                return False, f"Cooldown activo: {seconds_since_last:.0f}s restantes"
                
        # 2. Verificar límite de posiciones abiertas
        open_positions = len([p for p in self.positions.values() if p.status == "open"])
        if open_positions >= self.config.max_open_positions:
            return False, f"Máximo de posiciones alcanzado: {open_positions}"
            
        # 3. Calcular profit potencial
        profit_pct = (sell_price - buy_price) / buy_price
        if profit_pct < self.config.min_profit_threshold:
            return False, f"Profit insuficiente: {profit_pct:.4%} < {self.config.min_profit_threshold:.4%}"
            
        # 4. Verificar exposición total
        total_exposure = sum(p.size * p.entry_price_buy for p in self.positions.values() if p.status == "open")
        new_exposure = self.calculate_position_size(symbol, buy_price) * buy_price
        total_exposure_pct = (total_exposure + new_exposure) / self.portfolio_value
        
        if total_exposure_pct > self.config.max_portfolio_exposure:
            return False, f"Exposición excesiva: {total_exposure_pct:.2%} > {self.config.max_portfolio_exposure:.2%}"
            
        # 5. Verificar slippage estimado
        estimated_slippage = self._estimate_slippage(symbol, buy_exchange, sell_exchange)
        if estimated_slippage > self.config.max_slippage:
            return False, f"Slippage estimado alto: {estimated_slippage:.4%}"
            
        return True, "Trade válido"
        
    def _estimate_slippage(self, symbol: str, buy_exchange: str, sell_exchange: str) -> float:
        """Estimar slippage basado en exchanges y volatilidad"""
        # Slippage base por exchange
        base_slippage = 0.001  # 0.1%
        
        # Ajustar por liquidez de exchange
        if buy_exchange == "polymarket" or sell_exchange == "polymarket":
            base_slippage += 0.002  # Menos liquidez en Polymarket
            
        return base_slippage
        
    def open_position(self, symbol: str, buy_exchange: str, sell_exchange: str,
                      buy_price: float, sell_price: float) -> Optional[Position]:
        """Abrir una nueva posición de arbitraje"""
        # Validar trade
        is_valid, message = self.validate_trade(symbol, buy_price, sell_price, buy_exchange, sell_exchange)
        if not is_valid:
            logger.warning(f"[RISK] Trade rechazado: {message}")
            return None
            
        # Calcular tamaño
        size = self.calculate_position_size(symbol, buy_price)
        
        if size <= 0:
            logger.warning(f"[RISK] Tamaño de posición inválido: {size}")
            return None
            
        # Calcular stop loss y take profit
        stop_loss = buy_price * (1 - self.config.stop_loss_pct)
        take_profit = sell_price * (1 + self.config.take_profit_pct)
        
        # Crear posición
        position = Position(
            symbol=symbol,
            buy_exchange=buy_exchange,
            sell_exchange=sell_exchange,
            entry_price_buy=buy_price,
            entry_price_sell=sell_price,
            size=size,
            timestamp=datetime.now(),
            stop_loss=stop_loss,
            take_profit=take_profit
        )
        
        position_id = f"{symbol}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        self.positions[position_id] = position
        self.last_trade_time = datetime.now()
        
        logger.info(f"[RISK] ✅ Posición abierta: {position_id}")
        logger.info(f"       Buy: {buy_exchange} @ ${buy_price:,.2f}")
        logger.info(f"       Sell: {sell_exchange} @ ${sell_price:,.2f}")
        logger.info(f"       Size: {size} | Stop: ${stop_loss:,.2f} | TP: ${take_profit:,.2f}")
        
        return position
        
    def update_position(self, position_id: str, current_buy_price: float, 
                        current_sell_price: float) -> Optional[Position]:
        """Actualizar PnL de posición y verificar stops"""
        position = self.positions.get(position_id)
        if not position or position.status != "open":
            return None
            
        # Calcular PnL no realizado
        buy_value = position.size * position.entry_price_buy
        current_sell_value = position.size * current_sell_price
        position.pnl = current_sell_value - buy_value
        
        # Verificar stop loss
        if current_buy_price <= position.stop_loss:
            logger.warning(f"[RISK] 🛑 STOP LOSS activado para {position_id}")
            position.status = "stopped"
            self._close_position(position_id, "stop_loss")
            
        # Verificar take profit
        elif current_sell_price >= position.take_profit:
            logger.info(f"[RISK] 🎯 TAKE PROFIT alcanzado para {position_id}")
            position.status = "closed"
            self._close_position(position_id, "take_profit")
            
        return position
        
    def _close_position(self, position_id: str, reason: str):
        """Cerrar posición y actualizar métricas"""
        position = self.positions.get(position_id)
        if not position:
            return
            
        # Actualizar métricas
        self._risk_metrics["total_trades"] += 1
        self.daily_trades += 1
        self.daily_pnl += position.pnl
        self._risk_metrics["total_pnl"] += position.pnl
        
        if position.pnl > 0:
            self._risk_metrics["winning_trades"] += 1
        else:
            self._risk_metrics["losing_trades"] += 1
            
        # Actualizar drawdown
        current_value = self.portfolio_value + self._risk_metrics["total_pnl"]
        if current_value > self._risk_metrics["peak_value"]:
            self._risk_metrics["peak_value"] = current_value
        else:
            drawdown = (self._risk_metrics["peak_value"] - current_value) / self._risk_metrics["peak_value"]
            self._risk_metrics["current_drawdown"] = drawdown
            if drawdown > self._risk_metrics["max_drawdown"]:
                self._risk_metrics["max_drawdown"] = drawdown
                
        # Guardar en historial
        self.trade_history.append({
            "position_id": position_id,
            "symbol": position.symbol,
            "pnl": position.pnl,
            "pnl_pct": position.pnl / (position.size * position.entry_price_buy),
            "reason": reason,
            "timestamp": datetime.now().isoformat()
        })
        
        logger.info(f"[RISK] 📊 Posición cerrada: {position_id}")
        logger.info(f"       PnL: ${position.pnl:,.2f} ({position.pnl / (position.size * position.entry_price_buy):.2%})")
        logger.info(f"       Razón: {reason}")
        
    def get_risk_report(self) -> dict:
        """Obtener reporte de riesgo actual"""
        win_rate = 0
        if self._risk_metrics["total_trades"] > 0:
            win_rate = self._risk_metrics["winning_trades"] / self._risk_metrics["total_trades"]
            
        avg_trade = 0
        if self._risk_metrics["total_trades"] > 0:
            avg_trade = self._risk_metrics["total_pnl"] / self._risk_metrics["total_trades"]
            
        return {
            "portfolio_value": self.portfolio_value,
            "total_pnl": self._risk_metrics["total_pnl"],
            "current_value": self.portfolio_value + self._risk_metrics["total_pnl"],
            "win_rate": f"{win_rate:.2%}",
            "total_trades": self._risk_metrics["total_trades"],
            "winning_trades": self._risk_metrics["winning_trades"],
            "losing_trades": self._risk_metrics["losing_trades"],
            "avg_trade_pnl": f"${avg_trade:,.2f}",
            "max_drawdown": f"{self._risk_metrics['max_drawdown']:.2%}",
            "current_drawdown": f"{self._risk_metrics['current_drawdown']:.2%}",
            "daily_pnl": f"${self.daily_pnl:,.2f}",
            "daily_trades": self.daily_trades,
            "open_positions": len([p for p in self.positions.values() if p.status == "open"]),
            "exposure_pct": self._calculate_exposure_pct()
        }
        
    def _calculate_exposure_pct(self) -> str:
        """Calcular porcentaje de exposición actual"""
        total_exposure = sum(
            p.size * p.entry_price_buy 
            for p in self.positions.values() 
            if p.status == "open"
        )
        pct = total_exposure / self.portfolio_value if self.portfolio_value > 0 else 0
        return f"{pct:.2%}"