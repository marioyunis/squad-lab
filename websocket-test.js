// Test WebSocket Connection to OpenClaw
const WebSocket = require('ws');

function testWebSocket(url) {
    console.log(`🔌 Probando WebSocket: ${url}`);
    
    const ws = new WebSocket(url);
    
    ws.on('open', function open() {
        console.log('✅ WebSocket conectado exitosamente');
        console.log('📡 Enviando ping de prueba...');
        ws.ping();
        setTimeout(() => ws.close(), 2000);
    });

    ws.on('message', function message(data) {
        console.log('📨 Mensaje recibido:', data.toString());
    });

    ws.on('pong', function pong() {
        console.log('🏓 Pong recibido - WebSocket funcionando correctamente');
    });

    ws.on('error', function error(err) {
        console.log('❌ Error WebSocket:', err.message);
    });

    ws.on('close', function close(code, reason) {
        console.log(`🔌 WebSocket cerrado: Código ${code}, Razón: ${reason}`);
        if (code === 1006) {
            console.log('⚠️ Error 1006 detectado - Problema de conexión');
        } else {
            console.log('✅ Cierre normal de WebSocket');
        }
    });
}

// Test both connections
console.log('🧪 Iniciando test de WebSocket...\n');

// Test proxy connection
testWebSocket('ws://localhost:19789');

setTimeout(() => {
    console.log('\n' + '='.repeat(50));
    console.log('🧪 Test directo a OpenClaw Gateway...\n');
    // Test direct connection
    testWebSocket('ws://localhost:18789');
}, 3000);