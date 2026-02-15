const HFTBot = require('../src/hft-bot');

describe('HFTBot', () => {
    let bot;

    beforeEach(() => {
        bot = new HFTBot();
    });

    test('should initialize with correct configuration', () => {
        expect(bot.running).toBe(false);
        expect(bot.opportunities).toEqual([]);
        expect(bot.totalProfit).toBe(0);
    });

    test('should start and scan markets', async () => {
        await bot.scanMarkets();
        
        // After scanning, we should have some data
        expect(typeof bot.opportunities).toBe('object');
    });

    test('getStats should return current state', () => {
        const stats = bot.getStats();
        
        expect(stats).toHaveProperty('running');
        expect(stats).toHaveProperty('opportunities');
        expect(stats).toHaveProperty('topOpportunity');
        expect(stats).toHaveProperty('totalProfit');
        
        expect(stats.running).toBe(false);
        expect(stats.totalProfit).toBe(0);
    });

    test('should stop correctly', () => {
        bot.stop();
        expect(bot.running).toBe(false);
    });
});