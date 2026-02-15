// Test script para verificar el proxy de OpenClaw
const http = require('http');

console.log('🧪 Testing OpenClaw proxy...');

const options = {
    hostname: 'localhost',
    port: 8080,
    path: '/openclaw-proxy',
    method: 'GET',
    headers: {
        'Cookie': 'connect.sid=test', // Simular sesión
        'User-Agent': 'OpenClaw-Test'
    }
};

const req = http.request(options, (res) => {
    console.log('📊 Response Status:', res.statusCode);
    console.log('📋 Response Headers:');
    Object.keys(res.headers).forEach(header => {
        console.log(`   ${header}: ${res.headers[header]}`);
    });
    
    let data = '';
    res.on('data', chunk => {
        data += chunk;
    });
    
    res.on('end', () => {
        if (data.includes('OpenClaw') || data.includes('<html>')) {
            console.log('✅ OpenClaw proxy working - HTML content received');
        } else if (data.includes('login')) {
            console.log('🔒 Redirected to login - auth required (normal)');
        } else {
            console.log('⚠️ Unexpected response:', data.substring(0, 100));
        }
    });
});

req.on('error', (error) => {
    console.log('❌ Proxy test failed:', error.message);
});

req.end();