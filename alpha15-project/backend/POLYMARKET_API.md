# Polymarket CLOB Real Connector - Documentación

## Resumen

Módulo Python para conectarse a la API real de Polymarket CLOB y obtener datos de mercados de crypto (BTC, ETH).

## Archivos

- `polymarket_real.py` - Módulo principal con clases y funciones
- `polymarket_feed.py` - Script de ejecución continua
- `/tmp/alpha15_polymarket.json` - Datos guardados (output)
- `/tmp/agent2-progress.log` - Log de progreso

## APIs Utilizadas

### Gamma API (Market Discovery)
- **Base URL**: `https://gamma-api.polymarket.com`
- **Endpoints**:
  - `GET /events` - Listar eventos
  - `GET /events?tag_slug=crypto` - Filtrar por tag crypto
  - `GET /markets?slug={slug}` - Detalles de mercado

### CLOB API (Orderbook & Prices)
- **Base URL**: `https://clob.polymarket.com`
- **Endpoints**:
  - `GET /book?token_id={TOKEN_ID}` - Orderbook completo (bids/asks)
  - `GET /price?token_id={TOKEN_ID}&side={buy|sell}` - Precio actual
  - `GET /midpoint?token_id={TOKEN_ID}` - Precio medio

### WebSocket (Real-time)
- **URL**: `wss://ws-subscriptions-clob.polymarket.com/ws/`
- Canales: market (público), user (autenticado)

## Autenticación

### API Pública (Solo Lectura)
**NO requiere API key** para:
- Obtener mercados y eventos
- Consultar orderbooks
- Ver precios
- Acceder a datos históricos

### API Privada (Trading)
Para colocar órdenes, cancelar, o ver posiciones se requiere:

1. **Crear cuenta en Polymarket**
   - https://polymarket.com
   - Verificación KYC necesaria

2. **Conectar Wallet**
   - MetaMask, Rainbow, Coinbase Wallet, etc.
   - Red: Polygon (Matic)

3. **Depositar Fondos**
   - USDC en red Polygon
   - Mínimo recomendado: $50

4. **API Key (solo para trading programático)**
   - La API de trading usa autenticación por firmas EIP-712
   - No hay API key tradicional
   - Se usa la librería oficial: `py-clob-client`

```bash
# Instalar cliente oficial
pip install py-clob-client
```

```python
# Ejemplo de autenticación para trading
from py_clob_client.client import ClobClient
from py_clob_client.clob_types import ApiCreds

# Crear cliente autenticado
client = ClobClient(
    host="https://clob.polymarket.com",
    key="YOUR_PRIVATE_KEY",  # Clave privada de la wallet
    chain_id=137,  # Polygon
    creds=ApiCreds(
        api_key="...",
        api_secret="...",
        api_passphrase="..."
    )
)

# Generar credenciales (one-time)
client.create_api_key()
```

## Estructura de Datos

### Mercado (Evento)
```json
{
  "id": "16167",
  "slug": "microstrategy-sell-any-bitcoin-in-2025",
  "title": "MicroStrategy sells any Bitcoin by ___ ?",
  "markets": [{
    "conditionId": "0x8213d395e079614d6c4d7f4cbb9be9337ab51648a21cc2a334ae8f1966d164b4",
    "clobTokenIds": ["TOKEN_YES", "TOKEN_NO"],
    "outcomes": "[\"Yes\", \"No\"]",
    "outcomePrices": "[\"0.145\", \"0.855\"]"
  }]
}
```

### Orderbook
```json
{
  "market": "0x...",
  "asset_id": "TOKEN_ID",
  "bids": [{"price": "0.14", "size": "28.6"}],
  "asks": [{"price": "0.15", "size": "16"}],
  "last_trade_price": "0.130"
}
```

### Spread
- **Spread %**: `(ask - bid) / mid * 100`
- **Mid price**: `(bid + ask) / 2`

## Uso

### Ejecución única
```bash
cd /root/.openclaw/workspace/alpha15-project/backend
python3 polymarket_feed.py
```

### Modo continuo
```bash
python3 polymarket_feed.py --loop --interval 60
```

### Verificar APIs
```bash
python3 polymarket_feed.py --check
```

### Usar módulo en código
```python
from polymarket_real import PolymarketCLOBClient

client = PolymarketCLOBClient()

# Obtener mercados de crypto
markets = client.discover_crypto_markets(limit=20)

# Obtener orderbook
ob = client.get_orderbook("TOKEN_ID")
print(f"Spread: {ob.spread():.2f}%")
print(f"Best bid: {ob.best_bid().price}")
print(f"Best ask: {ob.best_ask().price}")
```

## Mercados Actuales (BTC/ETH)

El sistema detecta automáticamente mercados con keywords:
- `bitcoin`, `btc`
- `ethereum`, `eth`

Ejemplos encontrados:
1. MicroStrategy sells any Bitcoin by [fecha]
2. MegaETH market cap (FDV) >$XB one day after launch
3. [Otros eventos crypto]

## Documentación Oficial

- https://docs.polymarket.com
- https://github.com/Polymarket/py-clob-client
- https://github.com/Polymarket/python-order-utils

## Notas

- La API pública tiene rate limits (no documentados públicamente)
- Se recomienda intervalo mínimo de 30-60 segundos entre consultas
- Mercados cerrados pueden devolver orderbooks vacíos (404)
- Los precios están en USDC (6 decimales)
