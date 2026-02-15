"""
Dutch Book Detector v2026021423
Generado por Gianfranco - 121 scans, 0 oportunidades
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
            return {
                "valid": True,
                "yes_price": yes_ask,
                "no_price": float(no_price),
                "total_cost": float(total_cost),
                "profit": float(profit),
                "profit_pct": float(profit_pct),
                "action": "BUY_BOTH"
            }
        
        return {"valid": False}

detector = DutchBookDetector(min_profit_pct=1.0)
