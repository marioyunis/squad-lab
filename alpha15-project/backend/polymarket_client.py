"""
Polymarket CLOB Client - API de predicción de mercados
FRIDAY - Real Arbitrage Engine
"""
import asyncio
import aiohttp
import json
from typing import Dict, Optional, List
from dataclasses import dataclass
import logging
from decimal import Decimal

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class Market:
    """Representa un mercado en Polymarket"""
    id: str
    slug: str
    question: str
    outcome_prices: Dict[str, float]
    volume: float
    liquidity: float
    
@dataclass  
class OrderBook:
    """Libro de órdenes para un mercado"""
    market_id: str
    bids: List[tuple]  # (precio, tamaño)
    asks: List[tuple]  # (precio, tamaño)
    timestamp: float

class PolymarketClient:
    """Cliente para Polymarket CLOB API"""
    
    BASE_URL = "https://clob.polymarket.com"
    REST_URL = "https://api.polymarket.com"
    
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key
        self.markets: Dict[str, Market] = {}
        self.orderbooks: Dict[str, OrderBook] = {}
        self.session: Optional[aiohttp.ClientSession] = None
        self.running = False
        
    async def _get_session(self) -> aiohttp.ClientSession:
        """Obtener o crear sesión HTTP"""
        if self.session is None or self.session.closed:
            headers = {
                "Accept": "application/json",
                "Content-Type": "application/json"
            }
            if self.api_key:
                headers["Authorization"] = f"Bearer {self.api_key}"
            self.session = aiohttp.ClientSession(headers=headers)
        return self.session
        
    async def get_markets(self, limit: int = 100) -> List[Market]:
        """Obtener lista de mercados activos"""
        session = await self._get_session()
        
        try:
            # Markets relacionados con crypto para arbitraje
            crypto_keywords = ["bitcoin", "ethereum", "crypto", "btc", "eth"]
            markets = []
            
            for keyword in crypto_keywords:
                url = f"{self.REST_URL}/markets?active=true&search={keyword}&limit=20"
                
                async with session.get(url) as response:
                    if response.status == 200:
                        data = await response.json()
                        
                        for market_data in data:
                            market = Market(
                                id=market_data.get('market_slug', market_data.get('id', '')),
                                slug=market_data.get('market_slug', ''),
                                question=market_data.get('question', ''),
                                outcome_prices=self._parse_outcomes(market_data),
                                volume=float(market_data.get('volume', 0)),
                                liquidity=float(market_data.get('liquidity', 0))
                            )
                            markets.append(market)
                            self.markets[market.id] = market
                            
            logger.info(f"[POLYMARKET] ✅ Cargados {len(markets)} mercados crypto")
            return markets
            
        except Exception as e:
            logger.error(f"[POLYMARKET] ❌ Error obteniendo mercados: {e}")
            return []
            
    def _parse_outcomes(self, data: dict) -> Dict[str, float]:
        """Parsear precios de outcomes"""
        outcomes = {}
        try:
            outcomes_data = data.get('outcomes', [])
            prices = data.get('outcomePrices', [])
            
            for i, outcome in enumerate(outcomes_data):
                if i < len(prices):
                    price = float(prices[i]) if isinstance(prices[i], (int, float, str)) else 0.0
                    outcomes[outcome] = price
        except Exception as e:
            logger.warning(f"[POLYMARKET] Error parseando outcomes: {e}")
            
        return outcomes
        
    async def get_orderbook(self, market_id: str) -> Optional[OrderBook]:
        """Obtener libro de órdenes para un mercado"""
        session = await self._get_session()
        
        try:
            url = f"{self.BASE_URL}/book/{market_id}"
            
            async with session.get(url) as response:
                if response.status == 200:
                    data = await response.json()
                    
                    # Parsear bids y asks
                    bids = [(float(b['price']), float(b['size'])) for b in data.get('bids', [])]
                    asks = [(float(a['price']), float(a['size'])) for a in data.get('asks', [])]
                    
                    orderbook = OrderBook(
                        market_id=market_id,
                        bids=sorted(bids, reverse=True),
                        asks=sorted(asks),
                        timestamp=asyncio.get_event_loop().time()
                    )
                    
                    self.orderbooks[market_id] = orderbook
                    return orderbook
                    
        except Exception as e:
            logger.error(f"[POLYMARKET] Error obteniendo orderbook para {market_id}: {e}")
            
        return None
        
    async def get_crypto_price(self, symbol: str) -> Optional[float]:
        """
        Obtener precio de cripto en Polymarket
        Busca mercados de predicción relacionados con el precio
        """
        # Mapeo de símbolos a posibles mercados
        market_mapping = {
            'btcusdt': ['bitcoin-above-100k', 'bitcoin-price', 'btc'],
            'ethusdt': ['ethereum-price', 'eth-above', 'ethereum'],
            'solusdt': ['solana-price', 'sol-above', 'solana']
        }
        
        keywords = market_mapping.get(symbol.lower(), [symbol.lower()])
        
        try:
            # Buscar en mercados cargados
            for market_id, market in self.markets.items():
                for keyword in keywords:
                    if keyword in market.question.lower() or keyword in market.slug.lower():
                        # Calcular precio implícito del outcome "Yes"
                        yes_price = market.outcome_prices.get('Yes', 0)
                        if yes_price > 0:
                            # El precio en Polymarket es 0-1, representa probabilidad
                            # Para precios de cripto, necesitamos mapear
                            return self._convert_to_usd_price(symbol, yes_price, market.question)
                            
        except Exception as e:
            logger.error(f"[POLYMARKET] Error buscando precio para {symbol}: {e}")
            
        return None
        
    def _convert_to_usd_price(self, symbol: str, polymarket_price: float, question: str) -> float:
        """
        Convertir precio de Polymarket (0-1) a precio USD estimado
        basado en la pregunta del mercado
        """
        # Las preguntas típicamente son "Will BTC be above $X on date?"
        # El precio Polymarket es la probabilidad de que ocurra
        
        import re
        
        # Buscar precio de ejercicio en la pregunta
        numbers = re.findall(r'\$[\d,]+(?:\.\d+)?|\d{1,3}(?:,\d{3})*(?:\.\d+)?', question)
        
        if numbers:
            # Tomar el primer número como precio de referencia
            strike_str = numbers[0].replace('$', '').replace(',', '')
            try:
                strike = float(strike_str)
                # Si el mercado es "above X", y probabilidad es p
                # El precio esperado es aproximadamente X / (1-p) si p es alta
                # o X * (1+p) si usamos otro modelo
                # Simplificación: precio estimado = strike * (0.5 + polymarket_price)
                estimated_price = strike * (0.5 + polymarket_price)
                return estimated_price
            except:
                pass
                
        # Fallback: usar precio directo si es un mercado de precio directo
        if 'price' in question.lower() and polymarket_price > 10:
            return polymarket_price
            
        return 0.0
        
    async def subscribe_to_orderbook_updates(self, market_ids: List[str], callback):
        """Suscribirse a actualizaciones de libro de órdenes"""
        while self.running:
            for market_id in market_ids:
                try:
                    orderbook = await self.get_orderbook(market_id)
                    if orderbook:
                        await callback('polymarket', market_id, orderbook)
                except Exception as e:
                    logger.error(f"[POLYMARKET] Error en suscripción: {e}")
                    
            await asyncio.sleep(5)  # Actualizar cada 5 segundos
            
    async def health_check(self) -> dict:
        """Verificar estado de la conexión"""
        session = await self._get_session()
        
        try:
            async with session.get(f"{self.REST_URL}/health") as resp:
                api_status = resp.status == 200
        except:
            api_status = False
            
        return {
            "api_connected": api_status,
            "markets_cached": len(self.markets),
            "orderbooks_cached": len(self.orderbooks),
            "last_markets": list(self.markets.keys())[:5] if self.markets else []
        }
        
    async def close(self):
        """Cerrar sesión HTTP"""
        if self.session and not self.session.closed:
            await self.session.close()
            logger.info("[POLYMARKET] Sesión cerrada")