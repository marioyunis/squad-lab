-- ============================================
-- Alpha15 Arbitrage Engine - Base de Datos
-- ============================================

-- Crear base de datos si no existe
CREATE DATABASE IF NOT EXISTS alpha15 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE alpha15;

-- ============================================
-- Tabla: exchanges (Exchanges soportados)
-- ============================================
CREATE TABLE IF NOT EXISTS exchanges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    api_endpoint VARCHAR(255),
    ws_endpoint VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Tabla: trading_pairs (Pares de trading)
-- ============================================
CREATE TABLE IF NOT EXISTS trading_pairs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    symbol VARCHAR(20) NOT NULL,
    base_asset VARCHAR(10) NOT NULL,
    quote_asset VARCHAR(10) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    min_quantity DECIMAL(18,8) DEFAULT 0.0001,
    max_quantity DECIMAL(18,8) DEFAULT 999999999,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_symbol (symbol),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Tabla: price_cache (Cache de precios)
-- ============================================
CREATE TABLE IF NOT EXISTS price_cache (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    exchange_id INT NOT NULL,
    pair_id INT NOT NULL,
    bid_price DECIMAL(18,8) NOT NULL,
    ask_price DECIMAL(18,8) NOT NULL,
    bid_volume DECIMAL(18,8),
    ask_volume DECIMAL(18,8),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (exchange_id) REFERENCES exchanges(id) ON DELETE CASCADE,
    FOREIGN KEY (pair_id) REFERENCES trading_pairs(id) ON DELETE CASCADE,
    INDEX idx_exchange_pair (exchange_id, pair_id),
    INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Tabla: arbitrage_opportunities (Oportunidades detectadas)
-- ============================================
CREATE TABLE IF NOT EXISTS arbitrage_opportunities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pair_id INT NOT NULL,
    buy_exchange_id INT NOT NULL,
    sell_exchange_id INT NOT NULL,
    buy_price DECIMAL(18,8) NOT NULL,
    sell_price DECIMAL(18,8) NOT NULL,
    profit_percent DECIMAL(8,4) NOT NULL,
    profit_amount DECIMAL(18,8) NOT NULL,
    volume DECIMAL(18,8) NOT NULL,
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('detected', 'executing', 'executed', 'expired', 'failed') DEFAULT 'detected',
    executed_at TIMESTAMP NULL,
    FOREIGN KEY (pair_id) REFERENCES trading_pairs(id) ON DELETE CASCADE,
    FOREIGN KEY (buy_exchange_id) REFERENCES exchanges(id) ON DELETE CASCADE,
    FOREIGN KEY (sell_exchange_id) REFERENCES exchanges(id) ON DELETE CASCADE,
    INDEX idx_status (status),
    INDEX idx_detected (detected_at),
    INDEX idx_profit (profit_percent)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Tabla: trades (Trades ejecutados)
-- ============================================
CREATE TABLE IF NOT EXISTS trades (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    opportunity_id BIGINT,
    exchange_id INT NOT NULL,
    pair_id INT NOT NULL,
    side ENUM('buy', 'sell') NOT NULL,
    order_type ENUM('market', 'limit') DEFAULT 'market',
    quantity DECIMAL(18,8) NOT NULL,
    price DECIMAL(18,8) NOT NULL,
    total_amount DECIMAL(18,8) NOT NULL,
    fee DECIMAL(18,8) DEFAULT 0,
    fee_asset VARCHAR(10),
    exchange_order_id VARCHAR(100),
    status ENUM('pending', 'open', 'filled', 'partial', 'cancelled', 'error') DEFAULT 'pending',
    executed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (opportunity_id) REFERENCES arbitrage_opportunities(id) ON DELETE SET NULL,
    FOREIGN KEY (exchange_id) REFERENCES exchanges(id) ON DELETE CASCADE,
    FOREIGN KEY (pair_id) REFERENCES trading_pairs(id) ON DELETE CASCADE,
    INDEX idx_status (status),
    INDEX idx_exchange (exchange_id),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Tabla: system_logs (Logs del sistema)
-- ============================================
CREATE TABLE IF NOT EXISTS system_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    level ENUM('DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL') NOT NULL,
    component VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_level (level),
    INDEX idx_component (component),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Tabla: api_keys (Claves API por exchange)
-- ============================================
CREATE TABLE IF NOT EXISTS api_keys (
    id INT AUTO_INCREMENT PRIMARY KEY,
    exchange_id INT NOT NULL,
    api_key VARCHAR(255) NOT NULL,
    api_secret VARCHAR(255) NOT NULL,
    passphrase VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    rate_limit INT DEFAULT 100,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (exchange_id) REFERENCES exchanges(id) ON DELETE CASCADE,
    UNIQUE KEY uk_exchange (exchange_id),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- Insertar datos iniciales
-- ============================================
INSERT INTO exchanges (name, display_name, api_endpoint, ws_endpoint) VALUES
    ('binance', 'Binance', 'https://api.binance.com', 'wss://stream.binance.com:9443/ws'),
    ('coinbase', 'Coinbase Pro', 'https://api.exchange.coinbase.com', 'wss://ws-feed.exchange.coinbase.com'),
    ('kraken', 'Kraken', 'https://api.kraken.com', 'wss://ws.kraken.com'),
    ('kucoin', 'KuCoin', 'https://api.kucoin.com', 'wss://ws-api.kucoin.com/endpoint'),
    ('bybit', 'Bybit', 'https://api.bybit.com', 'wss://stream.bybit.com/v5/public/spot')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

INSERT INTO trading_pairs (symbol, base_asset, quote_asset) VALUES
    ('BTC/USDT', 'BTC', 'USDT'),
    ('ETH/USDT', 'ETH', 'USDT'),
    ('SOL/USDT', 'SOL', 'USDT'),
    ('XRP/USDT', 'XRP', 'USDT'),
    ('ADA/USDT', 'ADA', 'USDT'),
    ('DOGE/USDT', 'DOGE', 'USDT'),
    ('DOT/USDT', 'DOT', 'USDT'),
    ('LINK/USDT', 'LINK', 'USDT'),
    ('MATIC/USDT', 'MATIC', 'USDT'),
    ('AVAX/USDT', 'AVAX', 'USDT')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- ============================================
-- Usuario para la aplicación (si no es el default)
-- ============================================
-- El usuario ya se crea via variables de entorno en docker-compose
-- GRANT SELECT, INSERT, UPDATE, DELETE ON alpha15.* TO '${DB_USER}'@'%';
-- FLUSH PRIVILEGES;
