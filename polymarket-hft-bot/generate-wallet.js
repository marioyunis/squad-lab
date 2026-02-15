const { ethers } = require('ethers');
const fs = require('fs');

// Generar nueva wallet
const wallet = ethers.Wallet.createRandom();

console.log('🔐 NUEVA WALLET GENERADA PARA POLYMARKET BOT');
console.log('='.repeat(50));
console.log('📧 Address:', wallet.address);
console.log('🔑 Private Key:', wallet.privateKey);
console.log('🧠 Mnemonic:', wallet.mnemonic.phrase);
console.log('='.repeat(50));

// Guardar en archivo .env
const envContent = `# Polymarket HFT Bot Wallet
WALLET_ADDRESS=${wallet.address}
WALLET_PRIVATE_KEY=${wallet.privateKey}
WALLET_MNEMONIC="${wallet.mnemonic.phrase}"

# Bot Configuration
INITIAL_CAPITAL=300
RISK_LEVEL=moderate
`;

fs.writeFileSync('.env', envContent);
console.log('✅ Wallet guardada en .env');

// Crear archivo de configuración
const config = {
  wallet: {
    address: wallet.address,
    // No guardamos private key en config público
  },
  trading: {
    initialCapital: 300,
    riskLevel: 'moderate',
    maxPositionSize: 50, // $50 máximo por posición
    maxDrawdown: 0.15, // 15% máximo drawdown
    stopLoss: 0.05, // 5% stop loss por trade
  },
  polymarket: {
    network: 'polygon',
    apis: {
      clob: 'https://clob.polymarket.com',
      gamma: 'https://gamma-api.polymarket.com',
      websocket: 'wss://ws-subscriptions-clob.polymarket.com'
    }
  }
};

fs.writeFileSync('bot-config.json', JSON.stringify(config, null, 2));
console.log('✅ Configuración guardada en bot-config.json');