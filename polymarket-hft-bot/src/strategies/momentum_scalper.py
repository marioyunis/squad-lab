"""
Momentum Scalper - Estrategia de 15 minutos
Entra en la última ventana de 5 min antes del cierre
"""
import numpy as np
from dataclasses import dataclass
from typing import Optional

@dataclass
class Signal:
    direction: str  # 'buy' | 'sell'
    confidence: float
    market: str
    entry_price: float
    stop_loss: float
    take_profit: float

class MomentumScalper:
    def __init__(self, timeframe: int = 15):
        self.timeframe = timeframe
        self.lookback = 20  # Periodos para análisis
        
    def analyze(self, prices: list, volumes: list) -> Optional[Signal]:
        """Analizar momentum y generar señal"""
        if len(prices) < self.lookback:
            return None
            
        # Cálculo real de momentum
        returns = np.diff(prices[-self.lookback:]) / prices[-self.lookback:-1]
        momentum = np.mean(returns)
        
        if abs(momentum) < 0.001:
            return None
            
        direction = "buy" if momentum > 0 else "sell"
        
        return Signal(
            direction=direction,
            confidence=min(abs(momentum) * 1000, 1.0),
            market="",
            entry_price=prices[-1],
            stop_loss=prices[-1] * (0.98 if direction == "buy" else 1.02),
            take_profit=prices[-1] * (1.03 if direction == "buy" else 0.97)
        )
