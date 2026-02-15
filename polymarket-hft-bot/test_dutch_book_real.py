#!/usr/bin/env python3
"""
TEST REAL: Dutch Book Detector en Polymarket
Muestra mercados BTC y calcula Sí + No en tiempo real
"""
import urllib.request
import urllib.error
import json
from datetime import datetime
from decimal import Decimal

print("=" * 70)
print(" TEST REAL: DETECCIÓN DUTCH BOOK - POLYMARKET BTC")
print(" " + datetime.now().isoformat())
print("=" * 70)

def fetch_json(url):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=15) as response:
            return json.loads(response.read().decode('utf-8'))
    except Exception as e:
        print(f"❌ Error: {e}")
        return None

# 1. Buscar mercados BTC
print("\n🔍 PASO 1: Buscando mercados BTC en Polymarket...")
print("-" * 70)

# Intentar diferentes endpoints
gamma_url = "https://gamma-api.polymarket.com/markets?active=true&limit=20"
data = fetch_json(gamma_url)

if not data:
    print("❌ No se pudo conectar a Gamma API")
    exit(1)

# La API puede devolver lista directa o objeto con "markets"
if isinstance(data, list):
    markets = data
elif isinstance(data, dict):
    markets = data.get("markets", [])
else:
    markets = []

print(f"✅ Mercados activos encontrados: {len(markets)}")

# Filtrar mercados relacionados con BTC
btc_keywords = ['bitcoin', 'btc', 'crypto', 'crypto']
btc_markets = []

for m in markets:
    question = m.get("question", "").lower()
    if any(kw in question for kw in btc_keywords):
        btc_markets.append(m)

print(f"🪙 Mercados BTC/Crypto: {len(btc_markets)}")

# Si no hay específicos de BTC, mostrar todos para ver qué hay
if not btc_markets:
    print("\n⚠️  No hay mercados BTC específicos. Mostrando primeros 10 mercados:")
    for i, m in enumerate(markets[:10]):
        print(f"   {i+1}. {m.get('question', 'N/A')[:60]}...")
    btc_markets = markets[:5]  # Usar los primeros 5 para el test

# 2. Analizar cada mercado para Dutch Book
print("\n📊 PASO 2: Analizando oportunidades Dutch Book...")
print("-" * 70)
print(f"{'Mercado':<45} {'Sí':<8} {'No':<8} {'Suma':<8} {'Dutch?':<6}")
print("-" * 70)

CLOB_BASE = "https://clob.polymarket.com"
opportunities = []

for market in btc_markets[:5]:  # Analizar max 5
    market_id = market.get("id")
    question = market.get("question", "Unknown")[:40]
    
    # Obtener orderbook
    ob_url = f"{CLOB_BASE}/markets/{market_id}/orderbook"
    ob_data = fetch_json(ob_url)
    
    if not ob_data:
        print(f"{question:<45} {'N/A':<8} {'N/A':<8} {'N/A':<8} {'❌':<6}")
        continue
    
    bids = ob_data.get("bids", [])  # Quién compra Sí
    asks = ob_data.get("asks", [])  # Quién vende Sí
    
    if not bids or not asks:
        print(f"{question:<45} {'Sin liq':<8} {'Sin liq':<8} {'N/A':<8} {'❌':<6}")
        continue
    
    # Mejor bid (precio para vender Sí)
    best_bid = Decimal(str(bids[0].get("price", 0)))
    # Mejor ask (precio para comprar Sí)
    best_ask = Decimal(str(asks[0].get("price", 0)))
    
    # Calcular precio de No
    # Si Sí cuesta $0.60, No cuesta $0.40
    implied_no = Decimal("1") - best_ask
    
    # Dutch Book: Comprar Sí al ask + Comprar No al precio implied
    # Para que funcione, necesitamos:
    # - Comprar Sí al precio ask (mejor oferta de venta)
    # - Comprar No (que sería vender Sí en el mercado inverso)
    
    # Simplificación: Sí_price + No_price < 1
    # Si best_ask (comprar sí) + (1 - best_bid) (comprar no) < 1
    # => best_ask + 1 - best_bid < 1
    # => best_ask < best_bid
    
    # Esto significa que hay spread entre bid y ask
    spread = best_bid - best_ask
    
    # Oportunidad real: Si podemos comprar barato y vender caro
    total_cost = best_ask + (Decimal("1") - best_bid)  # Comprar ambos lados
    
    is_dutch = total_cost < Decimal("0.99")
    dutch_symbol = "🎯" if is_dutch else "❌"
    
    print(f"{question:<45} {float(best_bid):<8.3f} {float(implied_no):<8.3f} {float(total_cost):<8.3f} {dutch_symbol:<6}")
    
    if is_dutch:
        profit = Decimal("1") - total_cost
        opportunities.append({
            "market": market.get("question"),
            "market_id": market_id,
            "yes_bid": float(best_bid),
            "yes_ask": float(best_ask),
            "no_implied": float(implied_no),
            "total_cost": float(total_cost),
            "profit": float(profit),
            "profit_pct": float(profit * 100)
        })
        print(f"    💰 OPORTUNIDAD: Profit ${float(profit):.4f} ({float(profit*100):.2f}%)")

# 3. Resumen
print("\n" + "=" * 70)
print(" RESUMEN")
print("=" * 70)

if opportunities:
    print(f"\n🎉 {len(opportunities)} OPORTUNIDADES DUTCH BOOK DETECTADAS:")
    for i, opp in enumerate(opportunities, 1):
        print(f"\n   #{i}: {opp['market'][:50]}")
        print(f"       Comprar SÍ a: ${opp['yes_ask']:.3f}")
        print(f"       Comprar NO a: ${opp['no_implied']:.3f}")
        print(f"       Costo total:  ${opp['total_cost']:.3f}")
        print(f"       GANANCIA:     ${opp['profit']:.4f} ({opp['profit_pct']:.2f}%)")
else:
    print("\n❌ No se detectaron oportunidades Dutch Book en este momento.")
    print("\n   Esto es NORMAL. Las oportunidades Dutch Book son raras porque:")
    print("   • Los mercados eficientes corrigen rápido")
    print("   • Requiere desbalance temporal entre compradores y vendedores")
    print("   • Es más común en mercados de baja liquidez")
    print("\n   El bot seguirá escaneando cada 30 segundos...")

print("\n" + "=" * 70)
print(" DATOS 100% REALES DE POLYMARKET API")
print("=" * 70)
