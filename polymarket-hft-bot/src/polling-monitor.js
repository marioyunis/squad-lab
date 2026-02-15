require('dotenv').config();
const PolymarketClient = require('./polymarket-client');
const EventEmitter = require('events');

class PollingMonitor extends EventEmitter {
    constructor() {
        super();
        this.client = new PolymarketClient();
        this.isRunning = false;
        
        // Polling configuration
        this.pollInterval = 2000; // 2 seconds - fast enough for arbitrage
        this.errorBackoffMs = 5000; // 5s backoff on errors
        this.consecutiveErrors = 0;
        this.maxErrors = 5;
        
        // Market state tracking
        this.previousMarkets = new Map();
        this.priceChanges = [];
        this.detectedOpportunities = 0;
        
        console.log('🔄 Polling Monitor initialized (2s intervals)');
        console.log('📊 Monitoring for: price changes, volume spikes, arbitrage opportunities');
    }

    async start() {
        console.log('🚀 Starting Polling-based Real-Time Monitor...');
        this.isRunning = true;
        
        // Initial scan
        await this.performScan();
        
        // Start polling loop
        this.pollingLoop();
        
        console.log('✅ Polling Monitor LIVE - Scanning markets every 2 seconds');
    }

    async pollingLoop() {
        if (!this.isRunning) return;
        
        try {
            await this.performScan();
            this.consecutiveErrors = 0;
            
            // Schedule next scan
            setTimeout(() => this.pollingLoop(), this.pollInterval);
            
        } catch (error) {
            console.error('❌ Polling error:', error.message);
            this.consecutiveErrors++;
            
            if (this.consecutiveErrors >= this.maxErrors) {
                console.error('🚨 Too many consecutive errors - stopping monitor');
                this.stop();
                return;
            }
            
            // Exponential backoff
            const backoffTime = this.errorBackoffMs * Math.pow(2, this.consecutiveErrors - 1);
            console.log(`⏳ Retrying in ${backoffTime / 1000}s...`);
            
            setTimeout(() => this.pollingLoop(), backoffTime);
        }
    }

    async performScan() {
        const startTime = Date.now();
        
        try {
            // Fetch current market data
            const markets = await this.client.getMarkets();
            
            if (markets && markets.length > 0) {
                // Analyze for changes and opportunities
                this.analyzeMarketChanges(markets);
                
                // Look for arbitrage opportunities
                const opportunities = await this.client.findArbitrageOpportunities(markets);
                
                if (opportunities.length > 0) {
                    this.detectedOpportunities += opportunities.length;
                    this.emit('opportunities_found', opportunities);
                    
                    console.log(`💰 ${opportunities.length} arbitrage opportunities detected!`);
                    opportunities.slice(0, 3).forEach(opp => {
                        console.log(`   ${opp.market.substring(0, 50)}... | Profit: ${opp.potentialProfit.toFixed(2)}%`);
                    });
                }
                
                // Update tracking
                this.updateMarketTracking(markets);
                
                const scanTime = Date.now() - startTime;
                if (scanTime > 1000) { // Log if slow
                    console.log(`⏱️ Scan completed in ${scanTime}ms (${markets.length} markets)`);
                }
                
            } else {
                console.log('⚠️ No market data received');
            }
            
        } catch (error) {
            throw error; // Re-throw for error handling in pollingLoop
        }
    }

    analyzeMarketChanges(currentMarkets) {
        const significantChanges = [];
        
        currentMarkets.forEach(market => {
            if (market.id && market.outcomes && market.outcomes.length >= 2) {
                const currentPrice = parseFloat(market.outcomes[0].price || 0);
                const marketId = market.id;
                
                if (this.previousMarkets.has(marketId)) {
                    const previousPrice = this.previousMarkets.get(marketId);
                    const priceChange = ((currentPrice - previousPrice) / previousPrice) * 100;
                    
                    // Detect significant price movements
                    if (Math.abs(priceChange) > 3) { // 3%+ movement
                        const changeData = {
                            marketId,
                            market: market.question || market.title || `Market ${marketId}`,
                            previousPrice,
                            currentPrice,
                            priceChange,
                            timestamp: Date.now()
                        };
                        
                        significantChanges.push(changeData);
                        this.priceChanges.push(changeData);
                        
                        // Emit event for real-time processing
                        this.emit('price_movement', changeData);
                        
                        console.log(`📈 PRICE ALERT: ${changeData.market.substring(0, 40)}... ${priceChange > 0 ? '+' : ''}${priceChange.toFixed(2)}%`);
                    }
                }
            }
        });

        // Keep only last 100 price changes
        if (this.priceChanges.length > 100) {
            this.priceChanges = this.priceChanges.slice(-100);
        }

        return significantChanges;
    }

    updateMarketTracking(markets) {
        // Update price tracking for next comparison
        markets.forEach(market => {
            if (market.id && market.outcomes && market.outcomes.length >= 2) {
                const currentPrice = parseFloat(market.outcomes[0].price || 0);
                this.previousMarkets.set(market.id, currentPrice);
            }
        });
    }

    getVolatileMarkets(limit = 10) {
        // Return markets with most recent price changes
        const recentChanges = this.priceChanges.slice(-50); // Last 50 changes
        const marketVolatility = new Map();
        
        recentChanges.forEach(change => {
            const existing = marketVolatility.get(change.marketId) || { count: 0, totalChange: 0, market: change.market };
            existing.count += 1;
            existing.totalChange += Math.abs(change.priceChange);
            marketVolatility.set(change.marketId, existing);
        });
        
        return Array.from(marketVolatility.entries())
            .map(([marketId, data]) => ({
                marketId,
                market: data.market,
                changeCount: data.count,
                averageChange: data.totalChange / data.count,
                volatilityScore: data.count * (data.totalChange / data.count)
            }))
            .sort((a, b) => b.volatilityScore - a.volatilityScore)
            .slice(0, limit);
    }

    getStats() {
        return {
            isRunning: this.isRunning,
            pollInterval: this.pollInterval,
            consecutiveErrors: this.consecutiveErrors,
            marketsTracked: this.previousMarkets.size,
            priceChangesDetected: this.priceChanges.length,
            opportunitiesDetected: this.detectedOpportunities,
            volatileMarkets: this.getVolatileMarkets(5)
        };
    }

    printStatus() {
        const stats = this.getStats();
        console.log('\n📊 POLLING MONITOR STATUS:');
        console.log(`   🔄 Status: ${stats.isRunning ? 'RUNNING' : 'STOPPED'}`);
        console.log(`   📈 Markets tracked: ${stats.marketsTracked}`);
        console.log(`   💰 Opportunities found: ${stats.opportunitiesDetected}`);
        console.log(`   📊 Price changes detected: ${stats.priceChangesDetected}`);
        console.log(`   ⚠️ Consecutive errors: ${stats.consecutiveErrors}/${this.maxErrors}`);
        
        if (stats.volatileMarkets.length > 0) {
            console.log(`   🔥 Most volatile: ${stats.volatileMarkets[0].market.substring(0, 30)}...`);
        }
    }

    stop() {
        console.log('⏹️ Stopping Polling Monitor...');
        this.isRunning = false;
        this.emit('stopped');
    }
}

// Test if running directly
if (require.main === module) {
    const monitor = new PollingMonitor();
    
    // Event handlers
    monitor.on('opportunities_found', (opportunities) => {
        console.log(`🎯 ${opportunities.length} opportunities found!`);
    });
    
    monitor.on('price_movement', (change) => {
        if (Math.abs(change.priceChange) > 5) {
            console.log(`🚨 BIG MOVE: ${change.market} ${change.priceChange.toFixed(2)}%`);
        }
    });
    
    // Start monitoring
    monitor.start().catch(console.error);
    
    // Status updates every 30 seconds
    setInterval(() => {
        monitor.printStatus();
    }, 30000);
    
    // Graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n👋 Shutting down Polling Monitor...');
        monitor.stop();
        process.exit(0);
    });
}

module.exports = PollingMonitor;