#!/usr/bin/env python3
"""
Polymarket Real-Time Feed
=========================
Script de ejecución continua para obtener datos de Polymarket CLOB
y actualizar el archivo JSON periódicamente.

Uso:
    python polymarket_feed.py          # Ejecución única
    python polymarket_feed.py --loop   # Loop continuo cada 60 segundos
    python polymarket_feed.py --daemon # Modo daemon (loop infinito)

Autenticación:
==============
Este script usa la API pública de solo lectura que NO requiere API key.

Para trading real (requiere autenticación):
-------------------------------------------
1. Crear cuenta en https://polymarket.com
2. Conectar wallet (MetaMask, Rainbow, etc.)
3. Depositar USDC en la red Polygon
4. Usar la librería oficial py-clob-client:
   pip install py-clob-client
   
   Documentación: https://github.com/Polymarket/py-clob-client

Endpoints API:
==============
- Gamma API:     https://gamma-api.polymarket.com
- CLOB API:      https://clob.polymarket.com
- WebSocket:     wss://ws-subscriptions-clob.polymarket.com/ws/
- Data API:      https://data-api.polymarket.com
"""

import argparse
import time
import sys
import os
from datetime import datetime
from pathlib import Path

# Agregar directorio del proyecto al path
sys.path.insert(0, str(Path(__file__).parent))

from polymarket_real import (
    PolymarketCLOBClient, 
    fetch_and_save_polymarket_data,
    GAMMA_API_BASE,
    CLOB_API_BASE
)


# Configuración
DEFAULT_OUTPUT_PATH = "/tmp/alpha15_polymarket.json"
DEFAULT_LOG_PATH = "/tmp/agent2-progress.log"
DEFAULT_INTERVAL = 60  # segundos entre actualizaciones


# Variable global para ruta de log (modificable en runtime)
_LOG_PATH = DEFAULT_LOG_PATH


def log_message(message: str, log_path: str = None):
    """Escribir mensaje a log y stdout"""
    timestamp = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
    log_line = f"[{timestamp}] {message}"
    print(log_line)
    
    # Usar path proporcionado o el global
    target_path = log_path if log_path else _LOG_PATH
    
    try:
        with open(target_path, "a") as f:
            f.write(log_line + "\n")
    except Exception as e:
        print(f"[WARN] No se pudo escribir al log: {e}")


def check_api_status() -> bool:
    """Verificar que las APIs estén disponibles"""
    client = PolymarketCLOBClient()
    
    log_message("Verificando estado de APIs...")
    
    # Verificar Gamma API
    try:
        events = client.get_events(limit=1)
        if events is not None:
            log_message(f"✓ Gamma API OK ({GAMMA_API_BASE})")
        else:
            log_message("✗ Gamma API no responde correctamente")
            return False
    except Exception as e:
        log_message(f"✗ Gamma API error: {e}")
        return False
    
    # Verificar CLOB API
    try:
        # Usar un token_id conocido para prueba
        test_token = "111128191581505463501777127559667396812474366956707382672202929745167742497287"
        ob = client.get_orderbook(test_token)
        if ob:
            log_message(f"✓ CLOB API OK ({CLOB_API_BASE})")
        else:
            log_message("✗ CLOB API no responde correctamente")
            return False
    except Exception as e:
        log_message(f"✗ CLOB API error: {e}")
        return False
    
    return True


def single_update(output_path: str, verbose: bool = True) -> bool:
    """Ejecutar una actualización única"""
    try:
        if verbose:
            log_message("=" * 60)
            log_message("Iniciando actualización de datos Polymarket")
            log_message("=" * 60)
        
        data = fetch_and_save_polymarket_data(output_path)
        
        if verbose:
            log_message(f"✓ Datos guardados exitosamente en: {output_path}")
            log_message(f"  Mercados procesados: {data.get('btc_eth_markets', 0)}")
        
        return True
        
    except Exception as e:
        log_message(f"✗ Error en actualización: {e}")
        import traceback
        log_message(traceback.format_exc())
        return False


def continuous_loop(output_path: str, interval: int = DEFAULT_INTERVAL):
    """Bucle continuo de actualizaciones"""
    log_message("=" * 60)
    log_message("POLYMARKET REAL-TIME FEED - MODO CONTINUO")
    log_message("=" * 60)
    log_message(f"Archivo de salida: {output_path}")
    log_message(f"Intervalo: {interval} segundos")
    log_message(f"Presiona Ctrl+C para detener")
    log_message("=" * 60)
    
    iteration = 0
    
    while True:
        iteration += 1
        log_message(f"\n--- Iteración #{iteration} ---")
        
        success = single_update(output_path, verbose=False)
        
        if success:
            log_message(f"✓ Actualización #{iteration} completada")
        else:
            log_message(f"✗ Actualización #{iteration} falló")
        
        log_message(f"Próxima actualización en {interval} segundos...")
        time.sleep(interval)


def main():
    parser = argparse.ArgumentParser(
        description="Polymarket Real-Time Data Feed",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Ejemplos:
  %(prog)s                    # Ejecución única
  %(prog)s --loop             # Loop cada 60 segundos
  %(prog)s --interval 30      # Loop cada 30 segundos
  %(prog)s --output ./data    # Ruta personalizada
  %(prog)s --check            # Solo verificar APIs
        """
    )
    
    parser.add_argument(
        "--output", "-o",
        type=str,
        default=DEFAULT_OUTPUT_PATH,
        help=f"Ruta del archivo JSON (default: {DEFAULT_OUTPUT_PATH})"
    )
    
    parser.add_argument(
        "--log", "-l",
        type=str,
        default=DEFAULT_LOG_PATH,
        help=f"Ruta del archivo de log (default: {DEFAULT_LOG_PATH})"
    )
    
    parser.add_argument(
        "--loop", "-d",
        action="store_true",
        help="Modo daemon: ejecutar en bucle continuo"
    )
    
    parser.add_argument(
        "--interval", "-i",
        type=int,
        default=DEFAULT_INTERVAL,
        help=f"Intervalo en segundos para modo loop (default: {DEFAULT_INTERVAL})"
    )
    
    parser.add_argument(
        "--check", "-c",
        action="store_true",
        help="Solo verificar estado de las APIs"
    )
    
    parser.add_argument(
        "--version", "-v",
        action="version",
        version="%(prog)s 1.0 - Polymarket CLOB Real Connector"
    )
    
    args = parser.parse_args()
    
    # Actualizar ruta de log global
    global _LOG_PATH
    _LOG_PATH = args.log
    
    # Crear directorios si no existen
    os.makedirs(os.path.dirname(args.output) if os.path.dirname(args.output) else ".", exist_ok=True)
    os.makedirs(os.path.dirname(args.log) if os.path.dirname(args.log) else ".", exist_ok=True)
    
    log_message("=" * 60)
    log_message("POLYMARKET CLOB REAL CONNECTOR v1.0")
    log_message("=" * 60)
    
    # Modo check: solo verificar APIs
    if args.check:
        success = check_api_status()
        sys.exit(0 if success else 1)
    
    # Verificar APIs antes de empezar
    if not check_api_status():
        log_message("✗ No se pueden continuar: APIs no disponibles")
        sys.exit(1)
    
    # Modo loop continuo
    if args.loop:
        try:
            continuous_loop(args.output, args.interval)
        except KeyboardInterrupt:
            log_message("\n✓ Detenido por usuario (Ctrl+C)")
            sys.exit(0)
    else:
        # Ejecución única
        success = single_update(args.output)
        sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
