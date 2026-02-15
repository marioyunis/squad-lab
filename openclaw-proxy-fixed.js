const http = require('http');
const httpProxy = require('http-proxy');
const url = require('url');

// Create proxy server with enhanced CORS support
const proxy = httpProxy.createProxyServer({
    target: 'http://127.0.0.1:18789',
    changeOrigin: true,
    ws: true,
    timeout: 60000,
    proxyTimeout: 60000
});

// Create HTTP server
const server = http.createServer((req, res) => {
    // Enhanced CORS headers for all requests
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Max-Age', '86400');
    
    // Additional headers for OpenClaw
    res.setHeader('X-Frame-Options', 'ALLOWALL');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // Set origin header for OpenClaw
    req.headers['origin'] = 'http://178.156.239.108:19789';
    req.headers['host'] = '127.0.0.1:18789';
    req.headers['referer'] = 'http://178.156.239.108:19789/';
    
    proxy.web(req, res, (error) => {
        console.error('Proxy error:', error.message);
        if (!res.headersSent) {
            res.writeHead(502, {'Content-Type': 'text/plain'});
            res.end('Bad Gateway: ' + error.message);
        }
    });
});

// Enhanced WebSocket handling
server.on('upgrade', (request, socket, head) => {
    // Set proper headers for WebSocket
    request.headers['origin'] = 'http://178.156.239.108:19789';
    request.headers['host'] = '127.0.0.1:18789';
    
    proxy.ws(request, socket, head, (error) => {
        console.error('WebSocket proxy error:', error.message);
        socket.end();
    });
});

// Enhanced error handling
proxy.on('error', (err, req, res) => {
    console.error('Proxy error:', err.message);
    if (res && !res.headersSent) {
        res.writeHead(502, {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify({ error: 'Proxy Error', message: err.message }));
    }
});

proxy.on('proxyRes', (proxyRes, req, res) => {
    // Ensure CORS headers on all responses
    proxyRes.headers['Access-Control-Allow-Origin'] = '*';
    proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS, PATCH';
    proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept, Origin';
    
    console.log('✅ Proxied:', req.method, req.url, '→', proxyRes.statusCode);
});

const PORT = 19789;
const HOST = '0.0.0.0';

server.listen(PORT, HOST, () => {
    console.log('🚀 OpenClaw Enhanced Proxy Server STARTED');
    console.log('📡 Target: http://127.0.0.1:18789');
    console.log('🌐 External: http://178.156.239.108:' + PORT);
    console.log('🔌 WebSocket: ENABLED with CORS');
    console.log('🛡️ CORS: Enhanced headers for origin support');
    console.log('✅ Ready for OpenClaw Dashboard access');
});