// Test de conexión a Polymarket - SOLO LECTURA, no trades
require('dotenv').config();
const { ClobClient } = require('@polymarket/clob-client');
const { Wallet } = require('ethers');

const WALLET_ADDRESS = process.env.WALLET_ADDRESS;
const PRIVATE_KEY = process.env.WALLET_PRIVATE_KEY;

console.log('🔍 Verificando acceso a Polymarket...\n');
console.log('Wallet configurada:', WALLET_ADDRESS);
console.log('Private Key presente:', PRIVATE_KEY ? '✅ SÍ (oculta por seguridad)' : '❌ NO');

async function testConnection() {
    try {
        // Crear wallet ethers
        const wallet = new Wallet(PRIVATE_KEY);
        console.log('Wallet derivada:', wallet.address);
        console.log('¿Coincide con configurada?', wallet.address.toLowerCase() === WALLET_ADDRESS.toLowerCase() ? '✅ SÍ' : '❌ NO');
        
        // Crear cliente CLOB
        const client = new ClobClient(
            'https://clob.polymarket.com',
            137, // Polygon mainnet
            wallet
        );

        console.log('\n📡 Probando conexión a CLOB API...');
        
        // Test 1: Obtener timestamp del servidor
        const serverTime = await client.getServerTime();
        console.log('✅ Conexión exitosa');
        console.log('   Server Time:', new Date(serverTime * 1000).toISOString());
        
        // Test 2: Verificar API Key
        console.log('\n🔑 Verificando API Key...');
        const apiCredentials = await client.createOrDeriveApiKey();
        console.log('✅ API Key válida y derivada');
        console.log('   API Key:', apiCredentials.apiKey.substring(0, 20) + '...');
        
        // Test 3: Obtener balance
        console.log('\n💰 Consultando balance...');
        try {
            const balance = await client.getBalance();
            console.log('✅ Balance obtenido');
            console.log('   Balance:', JSON.stringify(balance, null, 2));
        } catch (e) {
            console.log('⚠️  No se pudo obtener balance:', e.message);
        }
        
        // Test 4: Listar mercados activos
        console.log('\n📊 Consultando mercados...');
        const markets = await client.getMarkets();
        console.log('✅ Mercados obtenidos');
        console.log('   Mercados disponibles:', markets.length || 'N/A');
        if (markets && markets.length > 0) {
            console.log('   Primer mercado:', markets[0].question?.substring(0, 50) + '...' || 'N/A');
        }
        
        console.log('\n🎉 ACCESO VERIFICADO');
        console.log('   Tienes acceso COMPLETO a la cuenta de Polymarket');
        console.log('   Wallet:', WALLET_ADDRESS);
        console.log('   Puedes consultar balances y mercados');
        console.log('   ✅ Listo para trading (API key derivada)');
        
    } catch (error) {
        console.error('\n❌ Error en conexión:', error.message);
        console.error('Stack:', error.stack);
        if (error.message.includes('insufficient funds')) {
            console.log('   El wallet no tiene MATIC para gas');
        }
        if (error.message.includes('invalid')) {
            console.log('   Posible problema con la private key');
        }
        process.exit(1);
    }
}

testConnection();
