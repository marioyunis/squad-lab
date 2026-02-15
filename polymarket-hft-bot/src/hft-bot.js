require('dotenv').config();
const PolymarketClient = require('./polymarket-client');

class HFTBot {
    constructor() {
        this.client = new PolymarketClient();
        this.running = false;
        this.opportunities = [];
        this.totalProfit = 0;
        
        console.log('🤖 HFT Bot initialized');
        console.log('💰 Capital available: $342.77 USDC');
    }

    async start() {
        console.log('🚀 Starting Polymarket HFT Bot...');
        this.running = true;
        
        await this.scanMarkets();
        
        if (this.opportunities.length > 0) {
            console.log('\n📊 TOP ARBITRAGE OPPORTUNITIES:');
            this.opportunities.slice(0, 5).forEach((opp, i) => {
                console.log(`${i+1}. ${opp.market}`);
                console.log(`   Yes: $${opp.yesPrice.toFixed(3)} | No: $${opp.noPrice.toFixed(3)}`);
                console.log(`   Discrepancy: ${(opp.discrepancy * 100).toFixed(2)}% | Profit: ${opp.potentialProfit.toFixed(2)}%`);
                console.log('');
            });
        }
    }

    async scanMarkets() {
        try {
            console.log('🔍 Fetching Polymarket data...');
            const markets = await this.client.getMarkets();
            
            if (markets.length === 0) {
                console.log('⚠️ No markets data received');
                return;
            }
            
            this.opportunities = await this.client.findArbitrageOpportunities(markets);
            
            console.log(`✅ Scan complete: ${markets.length} markets analyzed`);
            console.log(`💰 ${this.opportunities.length} profitable opportunities found`);
            
        } catch (error) {
            console.error('❌ Error during market scan:', error.message);
        }
    }

    getStats() {
        return {
            running: this.running,
            opportunities: this.opportunities.length,
            topOpportunity: this.opportunities[0] || null,
            totalProfit: this.totalProfit
        };
    }

    stop() {
        console.log('⏹️ Stopping HFT Bot...');
        this.running = false;
    }
}

// Test if running directly
if (require.main === module) {
    const bot = new HFTBot();
    bot.start().catch(console.error);
}

module.exports = HFTBot;