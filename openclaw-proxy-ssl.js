const http = require('http');
const https = require('https');
const httpProxy = require('http-proxy');
const fs = require('fs');

// Create HTTPS proxy server
const proxy = httpProxy.createProxyServer({
    target: 'http://127.0.0.1:18789',
    changeOrigin: true,
    ws: true,
    timeout: 60000,
    proxyTimeout: 60000,
    secure: false
});

// SSL certificate paths
const sslOptions = {
    key: fs.readFileSync('/etc/ssl/private/zimplifai.key'),
    cert: fs.readFileSync('/etc/ssl/certs/zimplifai.crt')
};

// Create HTTPS server
const server = https.createServer(sslOptions, (req, res) => {
    // Set headers to make it appear as localhost for OpenClaw
    req.headers['host'] = 'localhost:18789';
    req.headers['origin'] = 'https://localhost:19790';
    req.headers['referer'] = 'https://localhost:19790/';
    req.headers['x-forwarded-host'] = 'localhost';
    req.headers['x-forwarded-proto'] = 'https';
    req.headers['x-real-ip'] = '127.0.0.1';
    req.headers['x-forwarded-for'] = '127.0.0.1';
    
    // Enhanced CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('X-Frame-Options', 'ALLOWALL');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    proxy.web(req, res, (error) => {
        console.error('HTTPS Proxy error:', error.message);
        if (!res.headersSent) {
            res.writeHead(502, {'Content-Type': 'text/plain'});
            res.end('Bad Gateway: ' + error.message);
        }
    });
});

// HTTPS WebSocket handling
server.on('upgrade', (request, socket, head) => {
    // Make WebSocket appear as localhost
    request.headers['host'] = 'localhost:18789';
    request.headers['origin'] = 'https://localhost:19790';
    request.headers['x-forwarded-for'] = '127.0.0.1';
    
    proxy.ws(request, socket, head, (error) => {
        console.error('HTTPS WebSocket proxy error:', error.message);
        socket.end();
    });
});

// Error handling
proxy.on('error', (err, req, res) => {
    console.error('HTTPS Proxy error:', err.message);
    if (res && !res.headersSent) {
        res.writeHead(502, {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify({ error: 'HTTPS Proxy Error', message: err.message }));
    }
});

proxy.on('proxyRes', (proxyRes, req, res) => {
    console.log('✅ HTTPS Proxied:', req.method, req.url, '→', proxyRes.statusCode);
});

const PORT = 19790; // New HTTPS port
const HOST = '0.0.0.0';

server.listen(PORT, HOST, () => {
    console.log('🔒 OpenClaw HTTPS Proxy Server STARTED');
    console.log('📡 Target: http://127.0.0.1:18789');
    console.log('🌐 External HTTPS: https://178.156.239.108:' + PORT);
    console.log('🔌 WebSocket: ENABLED with SSL');
    console.log('🛡️ SSL: Self-signed certificate');
    console.log('🏠 Localhost spoofing: ENABLED for OpenClaw');
    console.log('✅ Ready for secure OpenClaw Dashboard access');
});