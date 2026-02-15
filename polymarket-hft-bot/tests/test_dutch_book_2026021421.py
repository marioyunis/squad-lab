"""
Tests para Dutch Book Strategy
Generado por Javier Agent - 2026-02-14T21:11:07.833748
"""
import pytest
from decimal import Decimal
from src.strategies.dutch_book import DutchBookStrategy

class TestDutchBookStrategy:
    @pytest.fixture
    def strategy(self):
        return DutchBookStrategy(min_profit_pct=1.0)
    
    def test_dutch_book_detection(self, strategy):
        """Test: Detectar oportunidad cuando Sí(0.48) + No(0.51) = 0.99"""
        result = strategy.analyze_market(yes_bid=0.48, yes_ask=0.49)
        assert result is not None
        assert result["profit"] > 0
        assert result["profit_pct"] >= 1.0
    
    def test_no_opportunity(self, strategy):
        """Test: No detectar cuando Sí(0.60) + No(0.45) = 1.05 > 1"""
        result = strategy.analyze_market(yes_bid=0.60, yes_ask=0.55)
        assert result is None
    
    def test_small_profit(self, strategy):
        """Test: Detectar profit pequeño pero válido"""
        result = strategy.analyze_market(yes_bid=0.495, yes_ask=0.495)
        assert result is not None
        assert result["profit"] == pytest.approx(0.01, abs=0.001)

if __name__ == "__main__":
    pytest.main([__file__, "-v"])
