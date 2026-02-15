"""
CoinGecko Client Module
Obtiene precios reales de criptomonedas desde CoinGecko API
Soporta: BTC, ETH, SOL, ADA, DOT, LINK
"""

import requests
import json
import time
from datetime import datetime
from typing import Dict, Optional

# Mapeo de símbolos a IDs de CoinGecko
COIN_IDS = {
    'BTC': 'bitcoin',
    'ETH': 'ethereum',
    'SOL': 'solana',
    'ADA': 'cardano',
    'DOT': 'polkadot',
    'LINK': 'chainlink'
}

# IDs para la API (join con comas)
API_IDS = ','.join(COIN_IDS.values())

# URLs de la API CoinGecko
PRICE_URL = f"https://api.coingecko.com/api/v3/simple/price"
MARKET_URL = f"https://api.coingecko.com/api/v3/coins/markets"

class CoinGeckoClient:
    """Cliente para obtener datos de precios desde CoinGecko"""
    
    def __init__(self, output_file: str = "/tmp/alpha15_prices.json"):
        self.output_file = output_file
        self.session = requests.Session()
        self.session.headers.update({
            'Accept': 'application/json',
            'User-Agent': 'Alpha15-Bot/1.0'
        })
        self.last_data = {}
    
    def fetch_prices(self) -> Optional[Dict]:
        """
        Obtiene precios actuales y datos de mercado desde CoinGecko
        """
        try:
            # Obtener datos de mercado completo (precio, volumen, market cap, cambio 24h)
            params = {
                'ids': API_IDS,
                'vs_currency': 'usd',
                'order': 'market_cap_desc',
                'sparkline': 'false',
                'price_change_percentage': '24h'
            }
            
            response = self.session.get(MARKET_URL, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            
            # Transformar datos al formato esperado
            prices = {}
            for coin in data:
                symbol = coin['symbol'].upper()
                prices[symbol] = {
                    'price': coin['current_price'],
                    'change_24h_percent': coin['price_change_percentage_24h'] or 0.0,
                    'volume_24h': coin['total_volume'],
                    'market_cap': coin['market_cap'],
                    'high_24h': coin.get('high_24h', 0),
                    'low_24h': coin.get('low_24h', 0),
                    'last_updated': coin['last_updated'],
                    'timestamp': datetime.utcnow().isoformat()
                }
            
            return prices
            
        except requests.exceptions.RequestException as e:
            print(f"[ERROR] Error de red al obtener precios: {e}")
            return None
        except Exception as e:
            print(f"[ERROR] Error inesperado: {e}")
            return None
    
    def save_prices(self, data: Dict) -> bool:
        """
        Guarda los datos de precios en archivo JSON
        """
        try:
            output = {
                'timestamp': datetime.utcnow().isoformat(),
                'source': 'coingecko',
                'prices': data
            }
            
            with open(self.output_file, 'w') as f:
                json.dump(output, f, indent=2)
            
            return True
        except Exception as e:
            print(f"[ERROR] Error guardando precios: {e}")
            return False
    
    def get_price(self, symbol: str) -> Optional[Dict]:
        """
        Obtiene el precio de un símbolo específico
        """
        symbol = symbol.upper()
        if symbol not in COIN_IDS:
            print(f"[WARNING] Símbolo no soportado: {symbol}")
            return None
        
        all_prices = self.fetch_prices()
        if all_prices and symbol in all_prices:
            return all_prices[symbol]
        return None
    
    def update_loop(self, interval: int = 5):
        """
        Loop continuo de actualización de precios
        """
        print(f"[CoinGecko] Iniciando loop de actualización cada {interval} segundos")
        print(f"[CoinGecko] Archivo de salida: {self.output_file}")
        print(f"[CoinGecko] Criptomonedas: {', '.join(COIN_IDS.keys())}")
        
        while True:
            try:
                data = self.fetch_prices()
                if data:
                    self.last_data = data
                    if self.save_prices(data):
                        print(f"[{datetime.now().strftime('%H:%M:%S')}] Precios actualizados: "
                              f"BTC=${data.get('BTC', {}).get('price', 0):,.2f} | "
                              f"ETH=${data.get('ETH', {}).get('price', 0):,.2f} | "
                              f"SOL=${data.get('SOL', {}).get('price', 0):,.2f}")
                    else:
                        print(f"[{datetime.now().strftime('%H:%M:%S')}] Error guardando datos")
                else:
                    print(f"[{datetime.now().strftime('%H:%M:%S')}] Error obteniendo datos, reintentando...")
                
                time.sleep(interval)
                
            except KeyboardInterrupt:
                print("\n[CoinGecko] Deteniendo loop...")
                break
            except Exception as e:
                print(f"[ERROR] Error en loop: {e}")
                time.sleep(interval)


def get_prices() -> Optional[Dict]:
    """
    Función helper para obtener precios una sola vez
    """
    client = CoinGeckoClient()
    return client.fetch_prices()


if __name__ == "__main__":
    # Modo standalone: ejecutar loop continuo
    client = CoinGeckoClient()
    client.update_loop(interval=5)
