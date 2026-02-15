#!/usr/bin/env python3
"""
Mock Data Generator for ArbitragePro
Genera datos simulados para demostración
"""
import json
import time
import random
from datetime import datetime
from pathlib import Path

DATA_DIR = Path("/tmp/arbitragepro/data")
DATA_DIR.mkdir(parents=True, exist_ok=True)

def generate_mock_coingecko():
    """Generar datos simulados de CoinGecko"""
    symbols = ['bitcoin', 'ethereum', 'solana', 'cardano', 'polkadot', 'chainlink']
    base_prices = {
        'bitcoin': 43250.00,
        'ethereum': 2580.50,
        'solana': 98.75,
        'cardano': 0.4850,
        'polkadot': 7.25,
        'chainlink': 14.80
    }
    
    prices = {}
    for symbol in symbols:
        base = base_prices[symbol]
        change = (random.random() - 0.5) * 0.02  # ±1% change
        prices[symbol] = {
            'price': base * (1 + change),
            'change_24h': change * 100,
            'timestamp': datetime.now().isoformat()
        }
    
    data = {
        'timestamp': datetime.now().isoformat(),
        'source': 'coingecko',
        'prices': prices
    }
    
    with open(DATA_DIR / 'coingecko_prices.json', 'w') as f:
        json.dump(data, f, indent=2)
    
    print(f"[{datetime.now().strftime('%H:%M:%S')}] CoinGecko: {len(prices)} precios actualizados")

def generate_mock_polymarket():
    """Generar datos simulados de Polymarket"""
    markets = [
        {
            'id': 'btc-above-45k',
            'slug': 'bitcoin-above-45000',
            'question': 'Will Bitcoin be above $45,000 on March 1?',
            'yes_price': 0.65,
            'no_price': 0.35,
            'volume': 1250000,
            'liquidity': 500000,
            'timestamp': datetime.now().isoformat()
        },
        {
            'id': 'eth-above-2600',
            'slug': 'ethereum-above-2600',
            'question': 'Will Ethereum be above $2,600 on March 1?',
            'yes_price': 0.48,
            'no_price': 0.52,
            'volume': 890000,
            'liquidity': 350000,
            'timestamp': datetime.now().isoformat()
        },
        {
            'id': 'sol-above-100',
            'slug': 'solana-above-100',
            'question': 'Will Solana be above $100 on March 1?',
            'yes_price': 0.42,
            'no_price': 0.58,
            'volume': 450000,
            'liquidity': 180000,
            'timestamp': datetime.now().isoformat()
        }
    ]
    
    data = {
        'timestamp': datetime.now().isoformat(),
        'source': 'polymarket',
        'count': len(markets),
        'markets': markets
    }
    
    with open(DATA_DIR / 'polymarket_markets.json', 'w') as f:
        json.dump(data, f, indent=2)
    
    print(f"[{datetime.now().strftime('%H:%M:%S')}] Polymarket: {len(markets)} mercados actualizados")

def generate_mock_alpha15():
    """Generar datos simulados del motor Alpha15"""
    
    # Generar precios de Binance
    binance_prices = {
        'BTCUSDT': {
            'price': 43250.00 + random.uniform(-200, 200),
            'change_24h': 2.5,
            'timestamp': datetime.now().isoformat()
        },
        'ETHUSDT': {
            'price': 2580.50 + random.uniform(-20, 20),
            'change_24h': -1.2,
            'timestamp': datetime.now().isoformat()
        },
        'SOLUSDT': {
            'price': 98.75 + random.uniform(-2, 2),
            'change_24h': 5.8,
            'timestamp': datetime.now().isoformat()
        }
    }
    
    # Generar oportunidades
    opportunities = []
    if random.random() > 0.3:  # 70% de probabilidad de oportunidad
        opportunities.append({
            'timestamp': datetime.now().isoformat(),
            'market': 'Will Bitcoin be above $45,000?',
            'slug': 'bitcoin-above-45000',
            'asset': 'BTC',
            'binance_price': binance_prices['BTCUSDT']['price'],
            'polymarket_yes': 0.65,
            'spread_percent': random.uniform(0.5, 2.5),
            'direction': 'UP',
            'confidence': random.uniform(70, 95)
        })
    
    # Generar trades simulados
    trades = [
        {
            'id': 1,
            'timestamp': datetime.now().isoformat(),
            'market': 'BTC Arbitrage',
            'asset': 'BTC',
            'direction': 'UP',
            'capital': 50.0,
            'entry_price': 0.62,
            'simulated_exit': 1.0,
            'gross_profit': 18.5,
            'fees': 2.5,
            'net_profit': 16.0,
            'status': 'SIMULATED'
        }
    ]
    
    data = {
        'timestamp': datetime.now().isoformat(),
        'status': 'running',
        'binance_prices': binance_prices,
        'polymarket_data': {
            'timestamp': datetime.now().isoformat(),
            'markets': [
                {
                    'question': 'Will Bitcoin be above $45,000?',
                    'slug': 'bitcoin-above-45000',
                    'yes_price': 0.65,
                    'volume': 1250000
                }
            ]
        },
        'opportunities': opportunities,
        'simulated_trades': trades,
        'pnl': {
            'total': 1247.85,
            'today': 156.40,
            'trades': 42,
            'win_rate': 73.5
        }
    }
    
    with open('/tmp/alpha15_live_data.json', 'w') as f:
        json.dump(data, f, indent=2)
    
    print(f"[{datetime.now().strftime('%H:%M:%S')}] Alpha15: Motor actualizado - {len(opportunities)} oportunidades")

def main():
    """Generar datos simulados periódicamente"""
    print("🎲 Mock Data Generator iniciado")
    
    while True:
        try:
            generate_mock_coingecko()
            generate_mock_polymarket()
            generate_mock_alpha15()
            time.sleep(5)  # Actualizar cada 5 segundos
        except KeyboardInterrupt:
            print("\n🛑 Generator detenido")
            break
        except Exception as e:
            print(f"Error: {e}")
            time.sleep(5)

if __name__ == "__main__":
    main()
