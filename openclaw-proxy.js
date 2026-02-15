const http = require('http');
const httpProxy = require('http-proxy');

// Create proxy server
const proxy = httpProxy.createProxyServer({
    target: 'http://127.0.0.1:18789',
    changeOrigin: true,
    ws: true  // Enable WebSocket support
});

// Create HTTP server
const server = http.createServer((req, res) => {
    // Add CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    proxy.web(req, res);
});

// Handle WebSocket upgrade
server.on('upgrade', (request, socket, head) => {
    proxy.ws(request, socket, head);
});

// Error handling
proxy.on('error', (err, req, res) => {
    console.error('Proxy error:', err);
    if (res && !res.headersSent) {
        res.writeHead(502, {'Content-Type': 'text/plain'});
        res.end('Bad Gateway');
    }
});

const PORT = 19789;
server.listen(PORT, '0.0.0.0', () => {
    console.log('🚀 OpenClaw Proxy Server running on port', PORT);
    console.log('📡 Proxying to: http://127.0.0.1:18789');
    console.log('🌐 External access: http://178.156.239.108:' + PORT);
    console.log('🔌 WebSocket support: ENABLED');
});