const WebSocket = require('ws');
const EventEmitter = require('events');

class PolymarketWebSocketMonitor extends EventEmitter {
    constructor() {
        super();
        this.ws = null;
        this.reconnectInterval = 5000;
        this.isConnected = false;
        this.subscriptions = new Set();
        this.priceUpdates = new Map();
        
        console.log('📡 WebSocket Monitor initialized');
    }

    async connect() {
        return new Promise((resolve, reject) => {
            try {
                this.ws = new WebSocket('wss://ws-subscriptions-clob.polymarket.com');
                
                this.ws.on('open', () => {
                    console.log('✅ Connected to Polymarket WebSocket');
                    this.isConnected = true;
                    this.emit('connected');
                    resolve();
                });

                this.ws.on('message', (data) => {
                    try {
                        const message = JSON.parse(data.toString());
                        this.handleMessage(message);
                    } catch (error) {
                        console.error('❌ WebSocket message parse error:', error.message);
                    }
                });

                this.ws.on('close', (code, reason) => {
                    console.log(`📡 WebSocket closed: ${code} - ${reason}`);
                    this.isConnected = false;
                    this.emit('disconnected');
                    
                    // Auto-reconnect
                    setTimeout(() => {
                        console.log('🔄 Attempting to reconnect...');
                        this.connect().catch(console.error);
                    }, this.reconnectInterval);
                });

                this.ws.on('error', (error) => {
                    console.error('❌ WebSocket error:', error.message);
                    reject(error);
                });

            } catch (error) {
                reject(error);
            }
        });
    }

    handleMessage(message) {
        // Handle different message types from Polymarket WebSocket
        switch (message.type) {
            case 'market_update':
                this.handleMarketUpdate(message);
                break;
            case 'price_update':
                this.handlePriceUpdate(message);
                break;
            case 'trade':
                this.handleTradeUpdate(message);
                break;
            default:
                // Log unknown message types for debugging
                console.log('📡 Unknown message type:', message.type);
        }
    }

    handleMarketUpdate(message) {
        console.log('📊 Market update received:', message.market_id);
        this.emit('market_update', message);
    }

    handlePriceUpdate(message) {
        const { market_id, price, timestamp } = message;
        
        // Store price history for analysis
        if (!this.priceUpdates.has(market_id)) {
            this.priceUpdates.set(market_id, []);
        }
        
        const history = this.priceUpdates.get(market_id);
        history.push({ price, timestamp: Date.now() });
        
        // Keep only last 100 updates per market
        if (history.length > 100) {
            history.shift();
        }

        // Calculate price movement
        if (history.length > 1) {
            const previousPrice = history[history.length - 2].price;
            const priceChange = ((price - previousPrice) / previousPrice) * 100;
            
            // Emit significant price movements
            if (Math.abs(priceChange) > 2) { // 2% movement threshold
                this.emit('significant_price_movement', {
                    market_id,
                    price,
                    previousPrice,
                    priceChange,
                    timestamp
                });
                
                console.log(`📈 Significant price movement: Market ${market_id}, ${priceChange > 0 ? '+' : ''}${priceChange.toFixed(2)}%`);
            }
        }

        this.emit('price_update', { market_id, price, timestamp });
    }

    handleTradeUpdate(message) {
        console.log('💱 Trade executed:', message);
        this.emit('trade', message);
        
        // Analyze for volume spikes
        this.analyzeTradeVolume(message);
    }

    analyzeTradeVolume(trade) {
        // Simple volume analysis - in real implementation would be more sophisticated
        if (trade.size && trade.size > 1000) { // $1000+ trades
            this.emit('large_trade', {
                ...trade,
                alert: 'Large trade detected - possible market movement incoming'
            });
            
            console.log(`🚨 Large trade alert: $${trade.size} in market ${trade.market_id}`);
        }
    }

    subscribeToMarket(marketId) {
        if (this.isConnected && this.ws) {
            const subscription = {
                type: 'subscribe',
                channel: 'market',
                market_id: marketId
            };
            
            this.ws.send(JSON.stringify(subscription));
            this.subscriptions.add(marketId);
            console.log(`📡 Subscribed to market: ${marketId}`);
        }
    }

    subscribeToAllMarkets() {
        if (this.isConnected && this.ws) {
            const subscription = {
                type: 'subscribe',
                channel: 'all_markets'
            };
            
            this.ws.send(JSON.stringify(subscription));
            console.log('📡 Subscribed to all market updates');
        }
    }

    getPriceHistory(marketId) {
        return this.priceUpdates.get(marketId) || [];
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
            console.log('📡 WebSocket disconnected');
        }
    }
}

module.exports = PolymarketWebSocketMonitor;