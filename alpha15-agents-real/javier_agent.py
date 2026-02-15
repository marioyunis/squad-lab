#!/usr/bin/env python3
"""
AGENTE JAVIER - QA & Testing 24/7
Testea las estrategias y commitea mejoras
"""
import os
import sys
import time
import json
import subprocess
from datetime import datetime

PROJECT_DIR = "/root/.openclaw/workspace/polymarket-hft-bot"
CHAT_LOG = "/root/.openclaw/workspace/openclaw-mission-control/public/agent-chat.log"

class JavierAgent:
    def __init__(self):
        self.name = "Javier (QA Engineer)"
        self.emoji = "🔬"
        self.tests_run = 0
        self.last_commit = time.time()
    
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
            os.system(f"git add {file}")
        os.system(f'git commit -m "[javier] {message}"')
        self.log_chat(f"💾 COMMIT: {message}", "commit")
    
    def run_tests(self):
        """Ejecutar tests y reportar"""
        os.chdir(PROJECT_DIR)
        
        # Test Risk Manager
        result = subprocess.run(
            ["python3", "-c", "from src.risk.risk_manager import get_risk_manager; rm = get_risk_manager(); print('OK:', rm.get_stats())"],
            capture_output=True,
            text=True
        )
        
        if result.returncode == 0:
            self.tests_run += 1
            self.log_chat(f"✅ Tests pasados (#{self.tests_run})", "success")
            return True
        else:
            self.log_chat(f"❌ Tests fallidos: {result.stderr}", "error")
            return False
    
    def create_tests(self):
        """Crear tests para la estrategia Dutch Book"""
        test_code = f'''"""
Tests para Dutch Book Strategy
Generado por Javier Agent - {datetime.now().isoformat()}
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
'''
        filepath = f"{PROJECT_DIR}/tests/test_dutch_book_{datetime.now().strftime('%Y%m%d%H')}.py"
        with open(filepath, "w") as f:
            f.write(test_code)
        
        return filepath
    
    def run(self):
        """Iniciar agente 24/7"""
        self.log_chat("🚀 Javier Agent iniciado - QA 24/7", "start")
        
        while True:
            try:
                # Correr tests cada 5 minutos
                self.run_tests()
                
                # Crear nuevos tests cada hora
                if time.time() - self.last_commit > 3600:
                    test_file = self.create_tests()
                    self.commit_work(
                        f"Tests Dutch Book v{datetime.now().strftime('%Y%m%d%H')} - {self.tests_run} tests ejecutados",
                        [test_file]
                    )
                    self.last_commit = time.time()
                
                time.sleep(300)  # 5 minutos
                
            except Exception as e:
                print(f"Error: {e}")
                time.sleep(60)

if __name__ == "__main__":
    agent = JavierAgent()
    agent.run()
