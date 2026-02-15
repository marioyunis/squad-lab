require('dotenv').config();
const PolymarketClient = require('./polymarket-client');
const WebSocketMonitor = require('./websocket-monitor');
const AdvancedStrategies = require('./advanced-strategies');

class RealTimeTrader {
    constructor() {
        this.client = new PolymarketClient();
        this.wsMonitor = new WebSocketMonitor();
        this.strategies = new AdvancedStrategies(this.client);
        
        this.isRunning = false;
        this.opportunities = [];
        this.positions = [];
        this.totalProfit = 0;
        
        // Risk management
        this.maxPositionSize = 50; // $50 max per position
        this.maxTotalExposure = 150; // $150 total exposure
        this.stopLoss = 0.05; // 5% stop loss
        
        this.setupEventHandlers();
        
        console.log('⚡ Real-Time HFT Trader initialized');
        console.log('💰 Capital: $342.77 | Max position: $50 | Max exposure: $150');
    }

    setupEventHandlers() {
        // WebSocket event handlers
        this.wsMonitor.on('connected', () => {
            console.log('🚀 Real-time data feed connected');
            this.wsMonitor.subscribeToAllMarkets();
        });

        this.wsMonitor.on('significant_price_movement', (data) => {
            this.onPriceMovement(data);
        });

        this.wsMonitor.on('large_trade', (data) => {
            this.onLargeTrade(data);
        });

        this.wsMonitor.on('market_update', (data) => {
            this.onMarketUpdate(data);
        });
    }

    async start() {
        console.log('🚀 Starting Real-Time Trading System...');
        this.isRunning = true;
        
        try {
            // Connect to WebSocket feed
            await this.wsMonitor.connect();
            
            // Start monitoring loop
            this.startMonitoringLoop();
            
            console.log('✅ Real-Time Trading System LIVE');
            console.log('📡 Monitoring for opportunities...');
            
        } catch (error) {
            console.error('❌ Failed to start trading system:', error.message);
        }
    }

    async onPriceMovement(data) {
        const { market_id, price, priceChange, timestamp } = data;
        
        console.log(`📊 Price Alert: Market ${market_id} moved ${priceChange.toFixed(2)}%`);
        
        // Quick opportunity analysis
        if (Math.abs(priceChange) > 5) { // 5%+ movement
            const opportunity = await this.analyzeInstantOpportunity(market_id, price, priceChange);
            
            if (opportunity) {
                console.log('🎯 INSTANT OPPORTUNITY DETECTED!');
                console.log(`   Market: ${opportunity.market}`);
                console.log(`   Signal: ${opportunity.signal}`);
                console.log(`   Confidence: ${(opportunity.confidence * 100).toFixed(1)}%`);
                console.log(`   Potential: ${opportunity.potentialProfit.toFixed(2)}%`);
                
                // Add to opportunities queue
                this.opportunities.push({
                    ...opportunity,
                    timestamp: Date.now(),
                    source: 'price_movement'
                });

                // Auto-execute if high confidence
                if (opportunity.confidence > 0.8 && opportunity.potentialProfit > 8) {
                    await this.considerExecution(opportunity);
                }
            }
        }
    }

    async onLargeTrade(data) {
        console.log(`💰 Large Trade Alert: $${data.size} in market ${data.market_id}`);
        
        // Analyze for follow-up opportunities
        const followupOpportunity = await this.analyzeFollowupTrade(data);
        
        if (followupOpportunity) {
            this.opportunities.push({
                ...followupOpportunity,
                timestamp: Date.now(),
                source: 'large_trade_followup'
            });
        }
    }

    async onMarketUpdate(data) {
        // Handle general market updates
        // This would include new market listings, status changes, etc.
        console.log(`📋 Market Update: ${data.market_id}`);
    }

    async analyzeInstantOpportunity(marketId, currentPrice, priceChange) {
        try {
            // Fetch additional market context
            const orderbook = await this.client.getOrderBook(marketId);
            
            if (!orderbook) return null;

            // Quick statistical analysis
            const isOversold = priceChange < -5 && currentPrice < 0.3;
            const isOverbought = priceChange > 5 && currentPrice > 0.7;
            
            if (isOversold || isOverbought) {
                return {
                    market: `Market_${marketId}`,
                    marketId,
                    currentPrice,
                    priceChange,
                    signal: isOversold ? 'BUY' : 'SELL',
                    confidence: Math.min(0.9, Math.abs(priceChange) / 10), // Higher confidence for bigger moves
                    potentialProfit: Math.abs(priceChange) * 0.6, // Conservative estimate
                    strategy: 'momentum_reversal',
                    orderbook
                };
            }
            
            return null;
            
        } catch (error) {
            console.error('❌ Error analyzing opportunity:', error.message);
            return null;
        }
    }

    async analyzeFollowupTrade(tradeData) {
        // Analyze if large trade creates imbalance we can exploit
        const { market_id, size, side, price } = tradeData;
        
        // Large buy might push price up temporarily - opportunity to sell
        // Large sell might push price down - opportunity to buy
        
        if (size > 2000) { // $2000+ trade
            return {
                market: `Market_${market_id}`,
                marketId: market_id,
                signal: side === 'buy' ? 'SELL' : 'BUY', // Counter-trend
                confidence: 0.6,
                potentialProfit: 3, // Conservative 3% target
                strategy: 'large_trade_followup',
                triggerTrade: tradeData
            };
        }
        
        return null;
    }

    async considerExecution(opportunity) {
        // Risk management checks
        if (!this.riskCheck(opportunity)) {
            console.log('❌ Opportunity failed risk checks');
            return;
        }

        console.log('⚡ HIGH-CONFIDENCE OPPORTUNITY - READY TO EXECUTE');
        console.log('🔄 In live trading, this would place orders automatically');
        console.log(`   Strategy: ${opportunity.strategy}`);
        console.log(`   Signal: ${opportunity.signal}`);
        console.log(`   Size: $${this.calculatePositionSize(opportunity)}`);
        
        // For now, just log the trade (in production, would execute)
        this.simulateExecution(opportunity);
    }

    riskCheck(opportunity) {
        // Current exposure check
        const currentExposure = this.positions.reduce((sum, pos) => sum + Math.abs(pos.size), 0);
        const positionSize = this.calculatePositionSize(opportunity);
        
        if (currentExposure + positionSize > this.maxTotalExposure) {
            console.log('⚠️ Risk check failed: Max total exposure exceeded');
            return false;
        }

        if (positionSize > this.maxPositionSize) {
            console.log('⚠️ Risk check failed: Position size too large');
            return false;
        }

        return true;
    }

    calculatePositionSize(opportunity) {
        // Dynamic position sizing based on confidence
        const baseSize = 25; // $25 base position
        const confidenceMultiplier = opportunity.confidence;
        
        return Math.min(this.maxPositionSize, baseSize * confidenceMultiplier);
    }

    simulateExecution(opportunity) {
        const positionSize = this.calculatePositionSize(opportunity);
        
        // Simulate position entry
        const position = {
            id: Date.now(),
            marketId: opportunity.marketId,
            signal: opportunity.signal,
            size: positionSize,
            entryPrice: opportunity.currentPrice,
            timestamp: Date.now(),
            strategy: opportunity.strategy,
            confidence: opportunity.confidence
        };

        this.positions.push(position);
        
        console.log(`✅ SIMULATED EXECUTION: ${opportunity.signal} $${positionSize} in ${opportunity.market}`);
        
        // Simulate immediate profit/loss
        const simulatedOutcome = Math.random() > 0.4 ? 'profit' : 'loss';
        const pnl = simulatedOutcome === 'profit' 
            ? positionSize * (opportunity.potentialProfit / 100) * 0.7
            : -positionSize * 0.03; // 3% loss
            
        this.totalProfit += pnl;
        
        console.log(`💰 Simulated P&L: ${pnl > 0 ? '+' : ''}$${pnl.toFixed(2)} | Total: $${this.totalProfit.toFixed(2)}`);
    }

    startMonitoringLoop() {
        // Continuous monitoring and cleanup
        setInterval(() => {
            this.cleanupOldOpportunities();
            this.printStatus();
        }, 30000); // Every 30 seconds
    }

    cleanupOldOpportunities() {
        const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
        this.opportunities = this.opportunities.filter(opp => opp.timestamp > fiveMinutesAgo);
    }

    printStatus() {
        if (this.isRunning) {
            console.log('\n📊 REAL-TIME STATUS UPDATE:');
            console.log(`   🔍 Opportunities queue: ${this.opportunities.length}`);
            console.log(`   📈 Active positions: ${this.positions.length}`);
            console.log(`   💰 Total P&L: $${this.totalProfit.toFixed(2)}`);
            console.log(`   📡 WebSocket: ${this.wsMonitor.isConnected ? 'CONNECTED' : 'DISCONNECTED'}`);
        }
    }

    getStats() {
        return {
            isRunning: this.isRunning,
            opportunities: this.opportunities.length,
            positions: this.positions.length,
            totalProfit: this.totalProfit,
            wsConnected: this.wsMonitor.isConnected
        };
    }

    stop() {
        console.log('⏹️ Stopping Real-Time Trading System...');
        this.isRunning = false;
        this.wsMonitor.disconnect();
    }
}

// Test if running directly
if (require.main === module) {
    const trader = new RealTimeTrader();
    
    // Start the system
    trader.start().catch(console.error);
    
    // Graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n👋 Shutting down gracefully...');
        trader.stop();
        process.exit(0);
    });
}

module.exports = RealTimeTrader;