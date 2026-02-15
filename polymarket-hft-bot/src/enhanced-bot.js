require('dotenv').config();
const PolymarketClient = require('./polymarket-client');
const AdvancedStrategies = require('./advanced-strategies');

class EnhancedHFTBot {
    constructor() {
        this.client = new PolymarketClient();
        this.strategies = new AdvancedStrategies(this.client);
        this.running = false;
        this.allOpportunities = [];
        
        console.log('🚀 Enhanced HFT Bot v2.0 initialized');
        console.log('🧠 Advanced strategies loaded');
    }

    async runFullAnalysis() {
        console.log('\n🔍 Starting comprehensive market analysis...');
        
        try {
            // Fetch real market data
            const markets = await this.client.getMarkets();
            console.log(`📊 Analyzing ${markets.length} markets with multiple strategies`);
            
            // Run all strategies in parallel
            const [
                basicOpps,
                crossTimeframe,
                statistical,
                eventDriven
            ] = await Promise.all([
                this.client.findArbitrageOpportunities(markets),
                this.strategies.crossTimeframeArbitrage(markets),
                this.strategies.statisticalArbitrage(markets),
                this.strategies.eventDrivenStrategy(markets)
            ]);

            // Consolidate results
            this.allOpportunities = [
                ...basicOpps.map(opp => ({ ...opp, strategy: 'basic-arbitrage' })),
                ...crossTimeframe,
                ...statistical,
                ...eventDriven
            ];

            // Sort by potential profit
            this.allOpportunities.sort((a, b) => b.potentialProfit - a.potentialProfit);

            this.displayResults();
            
            return {
                totalMarkets: markets.length,
                basicArbitrage: basicOpps.length,
                crossTimeframe: crossTimeframe.length,
                statistical: statistical.length,
                eventDriven: eventDriven.length,
                totalOpportunities: this.allOpportunities.length,
                topOpportunities: this.allOpportunities.slice(0, 3)
            };

        } catch (error) {
            console.error('❌ Analysis failed:', error.message);
            return null;
        }
    }

    displayResults() {
        console.log('\n' + '='.repeat(60));
        console.log('📊 COMPREHENSIVE ARBITRAGE ANALYSIS RESULTS');
        console.log('='.repeat(60));

        if (this.allOpportunities.length === 0) {
            console.log('💰 No profitable opportunities found at this time');
            console.log('📈 This is normal - prediction markets are generally efficient');
            return;
        }

        console.log(`\n🎯 FOUND ${this.allOpportunities.length} TOTAL OPPORTUNITIES:`);
        
        const strategies = {};
        this.allOpportunities.forEach(opp => {
            if (!strategies[opp.strategy]) strategies[opp.strategy] = 0;
            strategies[opp.strategy]++;
        });

        Object.entries(strategies).forEach(([strategy, count]) => {
            console.log(`   ${strategy}: ${count} opportunities`);
        });

        console.log('\n🏆 TOP 5 OPPORTUNITIES:');
        this.allOpportunities.slice(0, 5).forEach((opp, i) => {
            console.log(`\n${i+1}. [${opp.strategy.toUpperCase()}]`);
            if (opp.market) {
                console.log(`   Market: ${opp.market.substring(0, 60)}...`);
            }
            if (opp.currentPrice !== undefined) {
                console.log(`   Current: $${opp.currentPrice.toFixed(3)} | Fair: $${opp.fairPrice?.toFixed(3) || 'N/A'}`);
            }
            console.log(`   Profit Potential: ${opp.potentialProfit.toFixed(2)}%`);
            if (opp.signal) {
                console.log(`   Signal: ${opp.signal} (Confidence: ${(opp.confidence * 100).toFixed(1)}%)`);
            }
        });

        console.log('\n💡 TRADING RECOMMENDATIONS:');
        const highConfidenceOpps = this.allOpportunities.filter(opp => 
            (opp.confidence > 0.7) || (opp.potentialProfit > 10)
        );

        if (highConfidenceOpps.length > 0) {
            console.log(`✅ ${highConfidenceOpps.length} high-confidence opportunities detected`);
            console.log('💰 Recommended action: Execute top 2-3 positions with $50 max each');
        } else {
            console.log('⏳ Recommended action: Continue monitoring - No high-confidence signals');
        }

        console.log('\n📊 Capital allocation: $342.77 USDC ready for deployment');
        console.log('='.repeat(60));
    }
}

// Run analysis if called directly
if (require.main === module) {
    const bot = new EnhancedHFTBot();
    bot.runFullAnalysis()
        .then(results => {
            if (results) {
                console.log('\n✅ Analysis completed successfully');
                console.log(`📈 Results: ${results.totalOpportunities}/${results.totalMarkets} opportunities`);
            }
        })
        .catch(console.error);
}

module.exports = EnhancedHFTBot;