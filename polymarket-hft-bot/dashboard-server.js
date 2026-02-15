const express = require('express');
const path = require('path');

const app = express();
const PORT = 3001;

// Serve static files from dashboard directory
app.use(express.static(path.join(__dirname, 'dashboard')));

// API endpoint to get bot stats (future integration)
app.get('/api/stats', (req, res) => {
    res.json({
        status: 'running',
        marketsMonitored: 20,
        opportunitiesFound: 0,
        totalPnL: 0,
        activePositions: 0,
        walletBalance: 342.77,
        lastUpdate: new Date().toISOString()
    });
});

// API endpoint for bot control (future integration)
app.post('/api/control/:action', (req, res) => {
    const action = req.params.action;
    
    console.log(`Dashboard control: ${action}`);
    
    res.json({
        success: true,
        action: action,
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('🎨 Polymarket HFT Dashboard Server');
    console.log(`📊 Dashboard: http://localhost:${PORT}`);
    console.log(`🔗 Network: http://0.0.0.0:${PORT}`);
    console.log('✅ Server ready for connections');
});