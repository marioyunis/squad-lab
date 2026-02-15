"""
Binance WebSocket Client - Precios en tiempo real
FRIDAY - Real Arbitrage Engine
"""
import asyncio
import json
import websockets
from typing import Dict, Callable, Optional
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class BinanceClient:
    """Cliente WebSocket para Binance - Obtiene precios en tiempo real"""
    
    BINANCE_WS_URL = "wss://stream.binance.com:9443/ws"
    
    def __init__(self, symbols: list = None):
        self.symbols = symbols or ["btcusdt", "ethusdt", "solusdt"]
        self.prices: Dict[str, float] = {}
        self.callbacks: list[Callable] = []
        self.ws = None
        self.running = False
        self._lock = asyncio.Lock()
        
    def add_callback(self, callback: Callable):
        """Añadir callback para notificaciones de precio"""
        self.callbacks.append(callback)
        
    async def connect(self):
        """Conectar al WebSocket de Binance"""
        streams = "/".join([f"{s}@ticker" for s in self.symbols])
        url = f"{self.BINANCE_WS_URL}/{streams}"
        
        logger.info(f"[BINANCE] Conectando a {url}")
        
        try:
            self.ws = await websockets.connect(url, ping_interval=20, ping_timeout=10)
            self.running = True
            logger.info("[BINANCE] ✅ Conexión WebSocket establecida")
            
            async for message in self.ws:
                await self._handle_message(message)
                
        except websockets.exceptions.ConnectionClosed:
            logger.warning("[BINANCE] ⚠️ Conexión cerrada, reconectando...")
            await asyncio.sleep(5)
            await self.connect()
        except Exception as e:
            logger.error(f"[BINANCE] ❌ Error: {e}")
            await asyncio.sleep(5)
            await self.connect()
            
    async def _handle_message(self, message: str):
        """Procesar mensaje de precio"""
        try:
            data = json.loads(message)
            
            if 's' in data and 'c' in data:
                symbol = data['s'].lower()
                price = float(data['c'])  # Precio actual
                
                async with self._lock:
                    old_price = self.prices.get(symbol)
                    self.prices[symbol] = price
                    
                # Notificar callbacks
                for callback in self.callbacks:
                    try:
                        await callback('binance', symbol, price, old_price)
                    except Exception as e:
                        logger.error(f"[BINANCE] Error en callback: {e}")
                        
        except json.JSONDecodeError:
            logger.error(f"[BINANCE] Mensaje JSON inválido")
        except Exception as e:
            logger.error(f"[BINANCE] Error procesando mensaje: {e}")
            
    def get_price(self, symbol: str) -> Optional[float]:
        """Obtener precio actual de un símbolo"""
        return self.prices.get(symbol.lower())
    
    def get_all_prices(self) -> Dict[str, float]:
        """Obtener todos los precios actuales"""
        return self.prices.copy()
    
    async def disconnect(self):
        """Desconectar WebSocket"""
        self.running = False
        if self.ws:
            await self.ws.close()
            logger.info("[BINANCE] Desconectado")
            
    async def health_check(self) -> dict:
        """Verificar estado de la conexión"""
        return {
            "connected": self.ws is not None and self.ws.open,
            "symbols_tracked": len(self.symbols),
            "prices_cached": len(self.prices),
            "last_prices": {k: f"${v:,.2f}" for k, v in list(self.prices.items())[:3]}
        }