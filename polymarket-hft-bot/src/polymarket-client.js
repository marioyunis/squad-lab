require('dotenv').config();
const { ethers } = require('ethers');
const axios = require('axios');

class PolymarketClient {
    constructor() {
        this.wallet = new ethers.Wallet(process.env.WALLET_PRIVATE_KEY);
        this.baseURL = 'https://clob.polymarket.com';
        this.gammaURL = 'https://gamma-api.polymarket.com';
        
        console.log('🔐 Polymarket Client initialized');
        console.log('📧 Wallet:', this.wallet.address);
    }

    async getMarkets() {
        try {
            const response = await axios.get(`${this.gammaURL}/markets`);
            console.log(`📊 Fetched ${response.data.length} markets`);
            return response.data;
        } catch (error) {
            console.error('❌ Error fetching markets:', error.message);
            return [];
        }
    }

    async getOrderBook(tokenId) {
        try {
            const response = await axios.get(`${this.baseURL}/book?token_id=${tokenId}`);
            return response.data;
        } catch (error) {
            console.error('❌ Error fetching orderbook:', error.message);
            return null;
        }
    }

    async findArbitrageOpportunities(markets) {
        console.log('🔍 Scanning for arbitrage opportunities...');
        
        const opportunities = [];
        
        // Analizar mercados para encontrar discrepancias de precio
        for (const market of markets.slice(0, 10)) { // Primeros 10 para testing
            if (market.outcomes && market.outcomes.length === 2) {
                const yesPrice = parseFloat(market.outcomes[0].price || 0);
                const noPrice = parseFloat(market.outcomes[1].price || 0);
                
                // Arbitraje simple: si yes + no != 1.00
                const totalPrice = yesPrice + noPrice;
                const discrepancy = Math.abs(1.0 - totalPrice);
                
                if (discrepancy > 0.02) { // 2% mínimo para ser rentable
                    opportunities.push({
                        market: market.question || market.title,
                        yesPrice,
                        noPrice,
                        totalPrice,
                        discrepancy,
                        potentialProfit: discrepancy * 100, // En porcentaje
                        marketId: market.id
                    });
                }
            }
        }
        
        console.log(`💰 Found ${opportunities.length} arbitrage opportunities`);
        return opportunities.sort((a, b) => b.potentialProfit - a.potentialProfit);
    }
}

module.exports = PolymarketClient;