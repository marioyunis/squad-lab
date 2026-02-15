"""
Polymarket CLOB Real API Connector
====================================
Módulo para conectarse a Polymarket CLOB API real y obtener:
- Mercados activos de crypto (BTC, ETH)
- Orderbook (bids/asks) para calcular spread real
- Datos guardados en JSON para análisis

Endpoints:
- Gamma API: https://gamma-api.polymarket.com (market discovery)
- CLOB API: https://clob.polymarket.com (orderbook, prices)

NOTA: Esta API es de solo lectura pública. No requiere API key para:
- Obtener mercados
- Consultar orderbooks
- Ver precios

Para trading real se requiere:
1. Wallet compatible (MetaMask, etc.)
2. Autenticación mediante firmas EIP-712
3. Depósito de USDC en Polygon

Documentación: https://docs.polymarket.com
"""

import requests
import json
import time
from datetime import datetime
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass, asdict


# Endpoints API
GAMMA_API_BASE = "https://gamma-api.polymarket.com"
CLOB_API_BASE = "https://clob.polymarket.com"


@dataclass
class OrderBookLevel:
    """Nivel individual del orderbook (bid o ask)"""
    price: float
    size: float
    
    def to_dict(self) -> Dict:
        return {"price": self.price, "size": self.size}


@dataclass
class OrderBook:
    """Orderbook completo con bids y asks"""
    market: str  # conditionId
    asset_id: str  # token_id
    timestamp: int
    bids: List[OrderBookLevel]
    asks: List[OrderBookLevel]
    last_trade_price: Optional[float]
    min_order_size: float
    tick_size: float
    
    def best_bid(self) -> Optional[OrderBookLevel]:
        """Mejor bid (precio más alto para comprar)"""
        return self.bids[0] if self.bids else None
    
    def best_ask(self) -> Optional[OrderBookLevel]:
        """Mejor ask (precio más bajo para vender)"""
        return self.asks[0] if self.asks else None
    
    def spread(self) -> Optional[float]:
        """Spread como porcentaje del mid price"""
        best_bid = self.best_bid()
        best_ask = self.best_ask()
        if not best_bid or not best_ask:
            return None
        mid = (best_bid.price + best_ask.price) / 2
        if mid == 0:
            return None
        return ((best_ask.price - best_bid.price) / mid) * 100
    
    def spread_absolute(self) -> Optional[float]:
        """Spread absoluto"""
        best_bid = self.best_bid()
        best_ask = self.best_ask()
        if not best_bid or not best_ask:
            return None
        return best_ask.price - best_bid.price
    
    def mid_price(self) -> Optional[float]:
        """Precio medio"""
        best_bid = self.best_bid()
        best_ask = self.best_ask()
        if not best_bid or not best_ask:
            return None
        return (best_bid.price + best_ask.price) / 2
    
    def to_dict(self) -> Dict:
        return {
            "market": self.market,
            "asset_id": self.asset_id,
            "timestamp": self.timestamp,
            "timestamp_iso": datetime.fromtimestamp(self.timestamp / 1000).isoformat(),
            "bids": [b.to_dict() for b in self.bids[:10]],  # Top 10
            "asks": [a.to_dict() for a in self.asks[:10]],  # Top 10
            "best_bid": self.best_bid().to_dict() if self.best_bid() else None,
            "best_ask": self.best_ask().to_dict() if self.best_ask() else None,
            "spread_percent": self.spread(),
            "spread_absolute": self.spread_absolute(),
            "mid_price": self.mid_price(),
            "last_trade_price": self.last_trade_price,
            "min_order_size": self.min_order_size,
            "tick_size": self.tick_size,
        }


@dataclass
class CryptoMarket:
    """Mercado de crypto relevante"""
    event_id: str
    market_id: str
    condition_id: str
    slug: str
    question: str
    description: str
    outcomes: List[str]
    outcome_prices: List[float]
    token_ids: List[str]
    volume: float
    volume_24h: float
    liquidity: float
    spread: float
    end_date: str
    active: bool
    accepting_orders: bool
    best_bid: Optional[float]
    best_ask: Optional[float]
    last_trade_price: Optional[float]
    
    def to_dict(self) -> Dict:
        return {
            "event_id": self.event_id,
            "market_id": self.market_id,
            "condition_id": self.condition_id,
            "slug": self.slug,
            "question": self.question,
            "description": self.description[:200] + "..." if len(self.description) > 200 else self.description,
            "outcomes": self.outcomes,
            "outcome_prices": self.outcome_prices,
            "token_ids": self.token_ids,
            "volume": self.volume,
            "volume_24h": self.volume_24h,
            "liquidity": self.liquidity,
            "spread": self.spread,
            "end_date": self.end_date,
            "active": self.active,
            "accepting_orders": self.accepting_orders,
            "best_bid": self.best_bid,
            "best_ask": self.best_ask,
            "last_trade_price": self.last_trade_price,
        }


class PolymarketCLOBClient:
    """Cliente para Polymarket CLOB API"""
    
    def __init__(self):
        self.gamma_base = GAMMA_API_BASE
        self.clob_base = CLOB_API_BASE
        self.session = requests.Session()
        self.session.headers.update({
            "Accept": "application/json",
            "User-Agent": "Alpha15-Polymarket-Connector/1.0"
        })
    
    def _get(self, base: str, endpoint: str, params: Dict = None) -> Optional[Dict]:
        """Hacer petición GET con manejo de errores"""
        url = f"{base}{endpoint}"
        try:
            response = self.session.get(url, params=params, timeout=30)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"[ERROR] Request failed: {e}")
            return None
        except json.JSONDecodeError as e:
            print(f"[ERROR] JSON decode failed: {e}")
            return None
    
    def get_events(self, active: bool = True, closed: bool = False, 
                   limit: int = 20, tag_slug: str = None) -> List[Dict]:
        """Obtener eventos de Polymarket"""
        params = {
            "active": str(active).lower(),
            "closed": str(closed).lower(),
            "limit": limit
        }
        if tag_slug:
            params["tag_slug"] = tag_slug
        
        data = self._get(self.gamma_base, "/events", params)
        return data if data else []
    
    def get_crypto_events(self, limit: int = 50) -> List[Dict]:
        """Obtener eventos de crypto (BTC, ETH, etc.)"""
        return self.get_events(active=True, closed=False, limit=limit, tag_slug="crypto")
    
    def get_market(self, slug: str) -> Optional[Dict]:
        """Obtener detalles de un mercado por slug"""
        params = {"slug": slug}
        data = self._get(self.gamma_base, "/markets", params)
        if data and len(data) > 0:
            return data[0]
        return None
    
    def get_orderbook(self, token_id: str) -> Optional[OrderBook]:
        """Obtener orderbook para un token_id específico"""
        params = {"token_id": token_id}
        data = self._get(self.clob_base, "/book", params)
        
        if not data:
            return None
        
        try:
            bids = [OrderBookLevel(float(b["price"]), float(b["size"])) 
                    for b in data.get("bids", [])]
            asks = [OrderBookLevel(float(a["price"]), float(a["size"])) 
                    for a in data.get("asks", [])]
            
            # Ordenar bids descendente (mejor precio primero)
            bids.sort(key=lambda x: x.price, reverse=True)
            # Ordenar asks ascendente (mejor precio primero)
            asks.sort(key=lambda x: x.price)
            
            last_trade = data.get("last_trade_price")
            
            return OrderBook(
                market=data.get("market", ""),
                asset_id=data.get("asset_id", ""),
                timestamp=int(data.get("timestamp", time.time() * 1000)),
                bids=bids,
                asks=asks,
                last_trade_price=float(last_trade) if last_trade else None,
                min_order_size=float(data.get("min_order_size", 0)),
                tick_size=float(data.get("tick_size", 0.01))
            )
        except (KeyError, ValueError, TypeError) as e:
            print(f"[ERROR] Parsing orderbook failed: {e}")
            return None
    
    def get_price(self, token_id: str, side: str = "buy") -> Optional[float]:
        """Obtener precio actual para un token"""
        params = {"token_id": token_id, "side": side}
        data = self._get(self.clob_base, "/price", params)
        if data and "price" in data:
            try:
                return float(data["price"])
            except (ValueError, TypeError):
                return None
        return None
    
    def get_midpoint(self, token_id: str) -> Optional[float]:
        """Obtener precio medio (midpoint)"""
        params = {"token_id": token_id}
        data = self._get(self.clob_base, "/midpoint", params)
        if data and "mid" in data:
            try:
                return float(data["mid"])
            except (ValueError, TypeError):
                return None
        return None
    
    def discover_crypto_markets(self, limit: int = 50) -> List[CryptoMarket]:
        """Descubrir mercados de crypto con datos completos"""
        events = self.get_crypto_events(limit=limit)
        markets = []
        
        for event in events:
            event_id = event.get("id")
            event_markets = event.get("markets", [])
            
            for market in event_markets:
                try:
                    # Parsear outcomes y precios
                    outcomes_str = market.get("outcomes", "[]")
                    prices_str = market.get("outcomePrices", "[]")
                    token_ids_str = market.get("clobTokenIds", "[]")
                    
                    import ast
                    outcomes = ast.literal_eval(outcomes_str) if outcomes_str else []
                    prices = ast.literal_eval(prices_str) if prices_str else []
                    token_ids = ast.literal_eval(token_ids_str) if token_ids_str else []
                    
                    # Convertir precios a float
                    prices = [float(p) if p else 0 for p in prices]
                    
                    cm = CryptoMarket(
                        event_id=str(event_id),
                        market_id=str(market.get("id", "")),
                        condition_id=market.get("conditionId", ""),
                        slug=market.get("slug", ""),
                        question=market.get("question", ""),
                        description=market.get("description", ""),
                        outcomes=outcomes,
                        outcome_prices=prices,
                        token_ids=token_ids,
                        volume=float(market.get("volumeNum", 0) or 0),
                        volume_24h=float(market.get("volume24hr", 0) or 0),
                        liquidity=float(market.get("liquidityNum", 0) or 0),
                        spread=float(market.get("spread", 0) or 0),
                        end_date=market.get("endDate", ""),
                        active=market.get("active", False),
                        accepting_orders=market.get("acceptingOrders", False),
                        best_bid=float(market.get("bestBid")) if market.get("bestBid") else None,
                        best_ask=float(market.get("bestAsk")) if market.get("bestAsk") else None,
                        last_trade_price=float(market.get("lastTradePrice")) if market.get("lastTradePrice") else None
                    )
                    markets.append(cm)
                except Exception as e:
                    print(f"[WARN] Error parsing market: {e}")
                    continue
        
        return markets
    
    def get_full_orderbook_data(self, market: CryptoMarket) -> Dict:
        """Obtener datos completos del orderbook para un mercado"""
        result = {
            "market": market.to_dict(),
            "orderbooks": {},
            "timestamp": datetime.utcnow().isoformat()
        }
        
        for i, token_id in enumerate(market.token_ids):
            outcome = market.outcomes[i] if i < len(market.outcomes) else f"token_{i}"
            ob = self.get_orderbook(token_id)
            if ob:
                result["orderbooks"][outcome] = ob.to_dict()
            else:
                result["orderbooks"][outcome] = None
            
            # Rate limiting - no saturar la API
            time.sleep(0.1)
        
        return result


def fetch_and_save_polymarket_data(output_path: str = "/tmp/alpha15_polymarket.json") -> Dict:
    """Función principal: obtener datos y guardar en JSON"""
    client = PolymarketCLOBClient()
    
    print("[INFO] Descubriendo mercados de crypto en Polymarket...")
    markets = client.discover_crypto_markets(limit=50)
    print(f"[INFO] Encontrados {len(markets)} mercados de crypto")
    
    # Filtrar solo mercados relevantes de BTC y ETH
    btc_eth_keywords = ["bitcoin", "btc", "ethereum", "eth"]
    crypto_markets = []
    
    for m in markets:
        question_lower = m.question.lower()
        if any(kw in question_lower for kw in btc_eth_keywords):
            crypto_markets.append(m)
    
    print(f"[INFO] Mercados BTC/ETH específicos: {len(crypto_markets)}")
    
    # Preparar datos completos
    data = {
        "timestamp": datetime.utcnow().isoformat(),
        "source": "Polymarket CLOB API",
        "endpoints": {
            "gamma": GAMMA_API_BASE,
            "clob": CLOB_API_BASE
        },
        "total_markets": len(markets),
        "btc_eth_markets": len(crypto_markets),
        "markets": []
    }
    
    # Obtener datos completos para cada mercado
    for i, market in enumerate(crypto_markets[:10]):  # Limitar a 10 para no saturar
        print(f"[INFO] Procesando {i+1}/{min(10, len(crypto_markets))}: {market.question[:50]}...")
        
        market_data = client.get_full_orderbook_data(market)
        data["markets"].append(market_data)
        
        # Rate limiting
        time.sleep(0.2)
    
    # Guardar a JSON
    with open(output_path, "w") as f:
        json.dump(data, f, indent=2)
    
    print(f"[INFO] Datos guardados en: {output_path}")
    
    # Resumen
    print("\n[RESUMEN]")
    print(f"Total mercados procesados: {len(data['markets'])}")
    for m in data["markets"]:
        market_info = m["market"]
        print(f"\n- {market_info['question']}")
        print(f"  Condition ID: {market_info['condition_id']}")
        print(f"  Volume 24h: ${market_info['volume_24h']:,.2f}")
        print(f"  Spread: {market_info['spread']:.3f}")
        
        for outcome, ob in m["orderbooks"].items():
            if ob:
                print(f"  [{outcome}] Spread: {ob['spread_percent']:.2f}% | "
                      f"Best Bid: {ob['best_bid']['price'] if ob['best_bid'] else 'N/A'} | "
                      f"Best Ask: {ob['best_ask']['price'] if ob['best_ask'] else 'N/A'}")
    
    return data


if __name__ == "__main__":
    # Ejecución de prueba
    fetch_and_save_polymarket_data()
