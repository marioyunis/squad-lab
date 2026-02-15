const axios = require('axios');

class AdvancedArbitrageStrategies {
    constructor(client) {
        this.client = client;
        this.priceHistory = new Map();
        this.correlationData = new Map();
        
        console.log('🧠 Advanced strategies module loaded');
    }

    async crossTimeframeArbitrage(markets) {
        console.log('⏰ Analyzing cross-timeframe arbitrage...');
        
        const opportunities = [];
        
        for (const market of markets) {
            if (market.outcomes && market.outcomes.length === 2) {
                // Analizar si hay eventos similares con diferentes fechas
                const similar = markets.filter(m => 
                    m.id !== market.id && 
                    this.calculateSimilarity(market.question, m.question) > 0.7
                );
                
                if (similar.length > 0) {
                    const priceDiscrepancy = this.calculatePriceDiscrepancy(market, similar[0]);
                    
                    if (Math.abs(priceDiscrepancy) > 0.05) { // 5% discrepancia mínima
                        opportunities.push({
                            strategy: 'cross-timeframe',
                            market1: {
                                id: market.id,
                                question: market.question,
                                price: market.outcomes[0].price
                            },
                            market2: {
                                id: similar[0].id,
                                question: similar[0].question,
                                price: similar[0].outcomes[0].price
                            },
                            discrepancy: priceDiscrepancy,
                            potentialProfit: Math.abs(priceDiscrepancy) * 100
                        });
                    }
                }
            }
        }
        
        console.log(`📊 Found ${opportunities.length} cross-timeframe opportunities`);
        return opportunities;
    }

    async statisticalArbitrage(markets) {
        console.log('📈 Calculating statistical arbitrage patterns...');
        
        const opportunities = [];
        
        // Analizar patrones de reversión a la media
        for (const market of markets) {
            if (market.outcomes && market.outcomes.length === 2) {
                const currentPrice = parseFloat(market.outcomes[0].price || 0);
                
                // Simular precio "justo" basado en análisis de texto/keywords
                const fairPrice = this.calculateFairPrice(market.question);
                const deviation = Math.abs(currentPrice - fairPrice);
                
                if (deviation > 0.15) { // 15% desviación significativa
                    opportunities.push({
                        strategy: 'statistical-arbitrage',
                        market: market.question,
                        marketId: market.id,
                        currentPrice,
                        fairPrice,
                        deviation,
                        signal: currentPrice < fairPrice ? 'BUY' : 'SELL',
                        confidence: this.calculateConfidence(deviation),
                        potentialProfit: deviation * 100
                    });
                }
            }
        }
        
        console.log(`📊 Found ${opportunities.length} statistical arbitrage signals`);
        return opportunities.sort((a, b) => b.confidence - a.confidence);
    }

    calculateSimilarity(text1, text2) {
        // Simple similarity calculation based on common words
        const words1 = text1.toLowerCase().split(' ');
        const words2 = text2.toLowerCase().split(' ');
        
        const commonWords = words1.filter(word => words2.includes(word));
        return commonWords.length / Math.max(words1.length, words2.length);
    }

    calculatePriceDiscrepancy(market1, market2) {
        const price1 = parseFloat(market1.outcomes[0].price || 0);
        const price2 = parseFloat(market2.outcomes[0].price || 0);
        return price1 - price2;
    }

    calculateFairPrice(question) {
        // Simple fair price estimation based on keywords
        const bullishWords = ['will', 'yes', 'win', 'pass', 'succeed', 'increase', 'up'];
        const bearishWords = ['won\'t', 'no', 'lose', 'fail', 'decrease', 'down', 'crash'];
        
        const words = question.toLowerCase().split(' ');
        let bullishScore = 0;
        let bearishScore = 0;
        
        words.forEach(word => {
            if (bullishWords.includes(word)) bullishScore++;
            if (bearishWords.includes(word)) bearishScore++;
        });
        
        // Base price around 0.5, adjusted by sentiment
        const sentiment = (bullishScore - bearishScore) * 0.1;
        return Math.max(0.1, Math.min(0.9, 0.5 + sentiment));
    }

    calculateConfidence(deviation) {
        // Higher confidence for larger deviations, capped at 95%
        return Math.min(0.95, deviation * 2);
    }

    async eventDrivenStrategy(markets) {
        console.log('📰 Analyzing event-driven opportunities...');
        
        // Esta estrategia analizaría noticias recientes y correlaría con precios
        // Por ahora, implementación básica
        
        const eventOpportunities = [];
        
        for (const market of markets) {
            if (market.outcomes && this.isEventSensitive(market.question)) {
                const volatility = this.calculateVolatility(market);
                
                if (volatility > 0.2) { // 20% volatilidad alta
                    eventOpportunities.push({
                        strategy: 'event-driven',
                        market: market.question,
                        marketId: market.id,
                        volatility,
                        recommendation: 'MONITOR',
                        potentialProfit: volatility * 50 // Scaling factor
                    });
                }
            }
        }
        
        console.log(`📰 Found ${eventOpportunities.length} event-sensitive markets`);
        return eventOpportunities;
    }

    isEventSensitive(question) {
        const eventKeywords = ['election', 'vote', 'poll', 'debate', 'announcement', 'earnings', 'result'];
        return eventKeywords.some(keyword => 
            question.toLowerCase().includes(keyword)
        );
    }

    calculateVolatility(market) {
        // Simple volatility proxy based on bid-ask spread
        if (market.outcomes && market.outcomes.length === 2) {
            const yesPrice = parseFloat(market.outcomes[0].price || 0);
            const noPrice = parseFloat(market.outcomes[1].price || 0);
            
            // High volatility if prices are far from 0.5 each
            return Math.abs(0.5 - yesPrice) + Math.abs(0.5 - noPrice);
        }
        return 0;
    }
}

module.exports = AdvancedArbitrageStrategies;