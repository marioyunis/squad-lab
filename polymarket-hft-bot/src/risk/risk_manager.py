"""
Risk Manager - Sistema de gestión de riesgo 100% FUNCIONAL
Creado por Gianfranco (HFT Engineer)
Implementa stop-loss dinámico, position sizing y risk limits
"""

from dataclasses import dataclass
from typing import Optional, Dict, List
from decimal import Decimal, ROUND_DOWN
import logging

logger = logging.getLogger(__name__)

@dataclass
class RiskConfig:
    max_position_size: Decimal = Decimal("50")  # USDC
    max_drawdown: Decimal = Decimal("0.15")     # 15%
    stop_loss_pct: Decimal = Decimal("0.05")    # 5%
    take_profit_pct: Decimal = Decimal("0.10")  # 10%
    max_open_positions: int = 5
    risk_per_trade: Decimal = Decimal("0.02")   # 2% del capital

@dataclass
class Position:
    market: str
    side: str  # 'buy' | 'sell'
    size: Decimal
    entry_price: Decimal
    stop_loss: Decimal
    take_profit: Decimal
    timestamp: float

class RiskManager:
    def __init__(self, initial_capital: Decimal, config: Optional[RiskConfig] = None):
        self.initial_capital = initial_capital
        self.current_capital = initial_capital
        self.config = config or RiskConfig()
        self.positions: Dict[str, Position] = {}
        self.trade_history: List[Dict] = []
        self.peak_capital = initial_capital
        
    def calculate_position_size(self, entry_price: Decimal, stop_loss: Decimal) -> Decimal:
        """Calcular tamaño de posición basado en riesgo por trade"""
        risk_amount = self.current_capital * self.config.risk_per_trade
        price_risk = abs(entry_price - stop_loss)
        
        if price_risk == 0:
            return Decimal("0")
        
        position_size = risk_amount / price_risk
        
        # Limitar al máximo permitido
        max_size = self.config.max_position_size
        return min(position_size, max_size).quantize(Decimal("0.01"), rounding=ROUND_DOWN)
    
    def calculate_stop_loss(self, entry_price: Decimal, side: str) -> Decimal:
        """Calcular stop-loss dinámico"""
        sl_pct = self.config.stop_loss_pct
        
        if side == "buy":
            return entry_price * (Decimal("1") - sl_pct)
        else:
            return entry_price * (Decimal("1") + sl_pct)
    
    def calculate_take_profit(self, entry_price: Decimal, side: str) -> Decimal:
        """Calcular take-profit"""
        tp_pct = self.config.take_profit_pct
        
        if side == "buy":
            return entry_price * (Decimal("1") + tp_pct)
        else:
            return entry_price * (Decimal("1") - tp_pct)
    
    def can_open_position(self, market: str, size: Decimal) -> bool:
        """Verificar si se puede abrir posición"""
        # Verificar límite de posiciones abiertas
        if len(self.positions) >= self.config.max_open_positions:
            logger.warning(f"[Risk] Máximo de posiciones alcanzado: {self.config.max_open_positions}")
            return False
        
        # Verificar si ya existe posición en este mercado
        if market in self.positions:
            logger.warning(f"[Risk] Ya existe posición en {market}")
            return False
        
        # Verificar tamaño máximo
        if size > self.config.max_position_size:
            logger.warning(f"[Risk] Tamaño excede máximo: {size} > {self.config.max_position_size}")
            return False
        
        # Verificar drawdown
        if self.get_drawdown() > self.config.max_drawdown:
            logger.warning(f"[Risk] Drawdown excedido: {self.get_drawdown():.2%}")
            return False
        
        return True
    
    def open_position(self, market: str, side: str, entry_price: Decimal, size: Optional[Decimal] = None) -> Optional[Position]:
        """Abrir nueva posición con gestión de riesgo"""
        stop_loss = self.calculate_stop_loss(entry_price, side)
        take_profit = self.calculate_take_profit(entry_price, side)
        
        if size is None:
            size = self.calculate_position_size(entry_price, stop_loss)
        
        if not self.can_open_position(market, size):
            return None
        
        position = Position(
            market=market,
            side=side,
            size=size,
            entry_price=entry_price,
            stop_loss=stop_loss,
            take_profit=take_profit,
            timestamp=__import__('time').time()
        )
        
        self.positions[market] = position
        logger.info(f"[Risk] Posición abierta: {market} {side} @ {entry_price} (SL: {stop_loss}, TP: {take_profit})")
        
        return position
    
    def check_stop_loss(self, market: str, current_price: Decimal) -> bool:
        """Verificar si se debe ejecutar stop-loss"""
        if market not in self.positions:
            return False
        
        pos = self.positions[market]
        
        if pos.side == "buy":
            return current_price <= pos.stop_loss
        else:
            return current_price >= pos.stop_loss
    
    def check_take_profit(self, market: str, current_price: Decimal) -> bool:
        """Verificar si se debe ejecutar take-profit"""
        if market not in self.positions:
            return False
        
        pos = self.positions[market]
        
        if pos.side == "buy":
            return current_price >= pos.take_profit
        else:
            return current_price <= pos.take_profit
    
    def close_position(self, market: str, exit_price: Decimal) -> Optional[Decimal]:
        """Cerrar posición y calcular P&L"""
        if market not in self.positions:
            return None
        
        pos = self.positions[market]
        
        # Calcular P&L
        if pos.side == "buy":
            pnl = (exit_price - pos.entry_price) * pos.size
        else:
            pnl = (pos.entry_price - exit_price) * pos.size
        
        # Actualizar capital
        self.current_capital += pnl
        
        # Actualizar peak
        if self.current_capital > self.peak_capital:
            self.peak_capital = self.current_capital
        
        # Guardar en historial
        self.trade_history.append({
            "market": market,
            "side": pos.side,
            "entry": float(pos.entry_price),
            "exit": float(exit_price),
            "pnl": float(pnl),
            "timestamp": pos.timestamp
        })
        
        del self.positions[market]
        
        logger.info(f"[Risk] Posición cerrada: {market} @ {exit_price} | P&L: {pnl:.2f} USDC")
        
        return pnl
    
    def get_drawdown(self) -> Decimal:
        """Calcular drawdown actual"""
        if self.peak_capital == 0:
            return Decimal("0")
        return (self.peak_capital - self.current_capital) / self.peak_capital
    
    def get_stats(self) -> Dict:
        """Obtener estadísticas de trading"""
        total_pnl = sum(t["pnl"] for t in self.trade_history)
        winning_trades = [t for t in self.trade_history if t["pnl"] > 0]
        losing_trades = [t for t in self.trade_history if t["pnl"] <= 0]
        
        return {
            "initial_capital": float(self.initial_capital),
            "current_capital": float(self.current_capital),
            "total_pnl": float(total_pnl),
            "return_pct": float((self.current_capital - self.initial_capital) / self.initial_capital * 100),
            "drawdown": float(self.get_drawdown()),
            "total_trades": len(self.trade_history),
            "winning_trades": len(winning_trades),
            "losing_trades": len(losing_trades),
            "win_rate": len(winning_trades) / len(self.trade_history) if self.trade_history else 0,
            "open_positions": len(self.positions)
        }

# Instancia global
_risk_manager: Optional[RiskManager] = None

def get_risk_manager(initial_capital: Optional[Decimal] = None) -> RiskManager:
    """Obtener instancia singleton del Risk Manager"""
    global _risk_manager
    if _risk_manager is None:
        if initial_capital is None:
            initial_capital = Decimal("342.77")  # Capital por defecto
        _risk_manager = RiskManager(initial_capital)
    return _risk_manager
