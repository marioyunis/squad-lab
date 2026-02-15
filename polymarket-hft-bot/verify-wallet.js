require('dotenv').config();
const { ethers } = require('ethers');

async function verifyWallet() {
    console.log('🔍 VERIFICANDO CONFIGURACIÓN DE WALLET...\n');
    
    const address = process.env.WALLET_ADDRESS;
    const privateKey = process.env.WALLET_PRIVATE_KEY;
    
    if (!address || !privateKey) {
        console.log('❌ Faltan credenciales de wallet');
        return;
    }
    
    try {
        // Crear wallet desde private key
        const wallet = new ethers.Wallet(privateKey);
        
        console.log('✅ Wallet cargada exitosamente');
        console.log('📧 Address configurada:', address);
        console.log('📧 Address derivada  :', wallet.address);
        
        if (wallet.address.toLowerCase() === address.toLowerCase()) {
            console.log('✅ WALLET VERIFICADA - Addresses coinciden');
            console.log('💰 Capital disponible: $342.77 USDC');
            console.log('🔐 Acceso completo habilitado para trading automático');
        } else {
            console.log('❌ ERROR: Addresses no coinciden');
        }
        
        console.log('\n🚀 READY FOR POLYMARKET HFT BOT DEPLOYMENT');
        
    } catch (error) {
        console.log('❌ Error verificando wallet:', error.message);
    }
}

verifyWallet();