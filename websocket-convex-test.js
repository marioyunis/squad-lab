const WebSocket = require('ws');

console.log('🔌 Testing Convex WebSocket connection to external IP...');

const ws = new WebSocket('ws://178.156.239.108:3210/');

ws.on('open', function open() {
  console.log('✅ WebSocket connection established!');
  
  // Test subscribing to a query (listAgents)
  const subscribeMessage = {
    type: 'Connect',
    sessionId: 'test-session-' + Date.now(),
    connectionId: Math.random().toString(36),
    token: null
  };
  
  console.log('📤 Sending subscription message...');
  ws.send(JSON.stringify(subscribeMessage));
  
  setTimeout(() => {
    console.log('⏰ Test completed, closing connection');
    ws.close();
  }, 5000);
});

ws.on('message', function message(data) {
  console.log('📥 Received:', data.toString());
});

ws.on('close', function close() {
  console.log('🔌 Connection closed');
});

ws.on('error', function error(err) {
  console.error('❌ WebSocket error:', err.message);
});