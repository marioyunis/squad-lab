const express = require('express');
const cors = require('cors');
const TradingController = require('./src/trading-controller');

const app = express();
const PORT = 3002; // Control server port

const tradingController = new TradingController();

// Middleware
app.use(express.json());
app.use(cors());

// Trading control endpoints
app.get('/api/trading/status', (req, res) => {
    res.json(tradingController.getStatus());
});

app.post('/api/trading/enable', (req, res) => {
    const result = tradingController.enableTrading();
    res.json(result);
});

app.post('/api/trading/disable', (req, res) => {
    const result = tradingController.disableTrading();
    res.json(result);
});

app.post('/api/trading/settings', (req, res) => {
    const result = tradingController.updateSettings(req.body);
    res.json(result);
});

// Bot stats endpoint
app.get('/api/bot/stats', (req, res) => {
    res.json({
        status: 'running',
        uptime: process.uptime(),
        marketsMonitored: 20,
        opportunitiesFound: 0,
        totalPnL: 0,
        walletBalance: 342.77,
        lastUpdate: new Date().toISOString(),
        tradingStatus: tradingController.getStatus()
    });
});

// Emergency stop
app.post('/api/emergency/stop', (req, res) => {
    tradingController.disableTrading();
    console.log('🚨 EMERGENCY STOP ACTIVATED');
    
    res.json({
        success: true,
        message: 'EMERGENCY STOP - All trading disabled',
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('🎮 Trading Control Server Started');
    console.log('📊 Control API: http://localhost:' + PORT);
    console.log('🌐 Network: http://0.0.0.0:' + PORT);
    console.log('⚠️ Default: Trading DISABLED (safety first)');
    console.log('✅ Ready for commands');
});