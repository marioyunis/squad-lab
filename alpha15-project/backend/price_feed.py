#!/usr/bin/env python3
"""
Price Feed Script - Alpha15 Project
Ejecuta el cliente de CoinGecko en modo continuo
Actualiza precios cada 5 segundos
"""

import sys
import os

# Asegurar que el módulo backend esté en el path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from coingecko_client import CoinGeckoClient

def main():
    """Función principal del price feed"""
    print("=" * 60)
    print("🚀 ALPHA15 - PRICE FEED SERVICE")
    print("=" * 60)
    print("Fuente: CoinGecko API")
    print("Intervalo: 5 segundos")
    print("Salida: /tmp/alpha15_prices.json")
    print("Símbolos: BTC, ETH, SOL, ADA, DOT, LINK")
    print("=" * 60)
    print()
    
    # Crear cliente y ejecutar loop
    client = CoinGeckoClient(output_file="/tmp/alpha15_prices.json")
    
    try:
        client.update_loop(interval=5)
    except Exception as e:
        print(f"\n[ERROR CRÍTICO] {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
