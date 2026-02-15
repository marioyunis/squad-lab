const PolymarketClient = require('../src/polymarket-client');

describe('PolymarketClient', () => {
    let client;

    beforeEach(() => {
        client = new PolymarketClient();
    });

    test('should initialize with correct wallet address', () => {
        expect(client.wallet.address).toBe('0x18f70234E5b740aB6Bd6A5AE5eD27DB5baD91AB9');
    });

    test('should have correct API URLs', () => {
        expect(client.baseURL).toBe('https://clob.polymarket.com');
        expect(client.gammaURL).toBe('https://gamma-api.polymarket.com');
    });

    test('getMarkets should return array', async () => {
        const markets = await client.getMarkets();
        expect(Array.isArray(markets)).toBe(true);
        expect(markets.length).toBeGreaterThan(0);
    });

    test('findArbitrageOpportunities should analyze markets correctly', async () => {
        // Mock market data
        const mockMarkets = [
            {
                id: 'test1',
                question: 'Test market 1',
                outcomes: [
                    { price: '0.6' },
                    { price: '0.3' }
                ]
            },
            {
                id: 'test2', 
                question: 'Test market 2',
                outcomes: [
                    { price: '0.5' },
                    { price: '0.5' }
                ]
            }
        ];

        const opportunities = await client.findArbitrageOpportunities(mockMarkets);
        expect(Array.isArray(opportunities)).toBe(true);
        
        // Test market 1 should have arbitrage opportunity (0.6 + 0.3 = 0.9, not 1.0)
        expect(opportunities.length).toBeGreaterThan(0);
        expect(opportunities[0].marketId).toBe('test1');
        expect(opportunities[0].discrepancy).toBe(0.1);
    });

    test('should handle API errors gracefully', async () => {
        // Test with invalid token ID
        const orderbook = await client.getOrderBook('invalid-token');
        expect(orderbook).toBe(null);
    });
});