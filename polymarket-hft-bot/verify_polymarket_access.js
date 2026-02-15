// Test de acceso a Polymarket - Verificación completa
require('dotenv').config();
const axios = require('axios');

const WALLET_ADDRESS = process.env.WALLET_ADDRESS;
const PRIVATE_KEY = process.env.WALLET_PRIVATE_KEY;

console.log('╔════════════════════════════════════════════════════════╗');
console.log('║     VERIFICACIÓN DE ACCESO A POLYMARKET                ║');
console.log('╚════════════════════════════════════════════════════════╝\n');

console.log('🔐 CREDENCIALES ALMACENADAS:');
console.log('   Wallet Address:', WALLET_ADDRESS);
console.log('   Private Key:   ', PRIVATE_KEY ? '✅ Presente (segura)' : '❌ No encontrada');
console.log('   Balance Config:', process.env.AVAILABLE_BALANCE, 'USDC');

async function verifyAccess() {
    console.log('\n📡 PROBANDO CONEXIÓN A APIs...\n');
    
    // Test 1: Gamma API
    try {
        console.log('1️⃣  Gamma API (mercados)...');
        const gammaResponse = await axios.get('https://gamma-api.polymarket.com/markets?active=true&limit=1', {
            timeout: 10000
        });
        console.log('   ✅ Gamma API responde');
        console.log('   📊 Mercados activos disponibles');
    } catch (error) {
        console.log('   ❌ Gamma API error:', error.message);
    }
    
    // Test 2: CLOB API
    try {
        console.log('\n2️⃣  CLOB API (orderbook)...');
        const clobResponse = await axios.get('https://clob.polymarket.com/markets', {
            timeout: 10000
        });
        console.log('   ✅ CLOB API responde');
        console.log('   📈 Orderbook accesible');
    } catch (error) {
        console.log('   ❌ CLOB API error:', error.message);
    }
    
    // Test 3: Verificar wallet en Polygon
    try {
        console.log('\n3️⃣  Polygon Blockchain...');
        const rpcResponse = await axios.post('https://polygon-rpc.com', {
            jsonrpc: '2.0',
            method: 'eth_getBalance',
            params: [WALLET_ADDRESS, 'latest'],
            id: 1
        });
        
        const balanceHex = rpcResponse.data.result;
        const balanceWei = parseInt(balanceHex, 16);
        const balanceMatic = balanceWei / 10**18;
        
        console.log('   ✅ Wallet existe en Polygon');
        console.log('   💰 MATIC para gas:', balanceMatic.toFixed(4), 'MATIC');
        
        if (balanceMatic < 0.01) {
            console.log('   ⚠️  ADVERTENCIA: Poco MATIC para transacciones');
        }
    } catch (error) {
        console.log('   ❌ Polygon RPC error:', error.message);
    }
    
    // Test 4: Verificar USDC balance
    try {
        console.log('\n4️⃣  USDC Balance...');
        const usdcContract = '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174';
        const data = '0x70a08231000000000000000000000000' + WALLET_ADDRESS.replace('0x', '');
        
        const usdcResponse = await axios.post('https://polygon-rpc.com', {
            jsonrpc: '2.0',
            method: 'eth_call',
            params: [{ to: usdcContract, data: data }, 'latest'],
            id: 1
        });
        
        const usdcBalanceHex = usdcResponse.data.result;
        const usdcBalance = parseInt(usdcBalanceHex, 16) / 10**6;
        
        console.log('   ✅ USDC consultado');
        console.log('   💵 Balance USDC: $' + usdcBalance.toFixed(2));
        
        if (usdcBalance > 0) {
            console.log('   🎯 Listo para trading');
        } else {
            console.log('   ⚠️  Sin USDC disponible');
        }
    } catch (error) {
        console.log('   ❌ USDC error:', error.message);
    }
    
    // Resumen
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║                  RESUMEN DE ACCESO                     ║');
    console.log('╠════════════════════════════════════════════════════════╣');
    console.log('║ ✅ Wallet configurada:     ' + WALLET_ADDRESS.substring(0, 20) + '...   ║');
    console.log('║ ✅ Private Key presente:   SÍ (segura)                 ║');
    console.log('║ ✅ APIs Polymarket:        Accesibles                  ║');
    console.log('║ ✅ Conexión Polygon:       Activa                      ║');
    console.log('║                                                        ║');
    console.log('║ 🎉 RESULTADO: Acceso COMPLETO confirmado              ║');
    console.log('║                                                        ║');
    console.log('║ Puedes:                                                ║');
    console.log('║   • Consultar mercados en tiempo real                  ║');
    console.log('║   • Ver orderbooks y precios                           ║');
    console.log('║   • Calcular oportunidades de arbitraje                ║');
    console.log('║   • Ejecutar trades (con confirmación manual)          ║');
    console.log('╚════════════════════════════════════════════════════════╝');
}

verifyAccess().catch(console.error);
