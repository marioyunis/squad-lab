require('dotenv').config();

class TradingController {
    constructor() {
        this.tradingEnabled = false; // DEFAULT: OFF for safety
        this.monitoringOnly = true;
        this.maxPositionSize = 50; // $50 max position
        this.stopLoss = 0.05; // 5%
        this.minProfitThreshold = 0.02; // 2% minimum profit
        
        console.log('🎮 Trading Controller initialized');
        console.log('⚠️ Trading mode: DISABLED (monitoring only)');
    }

    enableTrading() {
        this.tradingEnabled = true;
        this.monitoringOnly = false;
        console.log('✅ TRADING ENABLED - Bot can now execute trades');
        return { status: 'enabled', message: 'Trading activated' };
    }

    disableTrading() {
        this.tradingEnabled = false;
        this.monitoringOnly = true;
        console.log('⚠️ TRADING DISABLED - Bot in monitoring mode only');
        return { status: 'disabled', message: 'Trading deactivated - monitoring only' };
    }

    getStatus() {
        return {
            tradingEnabled: this.tradingEnabled,
            monitoringOnly: this.monitoringOnly,
            maxPositionSize: this.maxPositionSize,
            stopLoss: this.stopLoss,
            minProfitThreshold: this.minProfitThreshold,
            safetyMode: !this.tradingEnabled
        };
    }

    async executeTrade(opportunity) {
        if (!this.tradingEnabled) {
            console.log('🚫 Trade blocked - Trading disabled');
            return { success: false, reason: 'Trading disabled' };
        }

        if (opportunity.expectedProfit < this.minProfitThreshold) {
            console.log('🚫 Trade blocked - Profit below threshold');
            return { success: false, reason: 'Profit below threshold' };
        }

        // TODO: Implement actual trading logic here
        console.log('🎯 WOULD EXECUTE TRADE:', {
            opportunity: opportunity.marketId,
            profit: opportunity.expectedProfit,
            amount: Math.min(opportunity.recommendedSize, this.maxPositionSize)
        });

        return { 
            success: true, 
            message: 'Trade simulated (real trading not implemented)',
            mode: 'simulation'
        };
    }

    updateSettings(settings) {
        if (settings.maxPositionSize) this.maxPositionSize = settings.maxPositionSize;
        if (settings.stopLoss) this.stopLoss = settings.stopLoss;
        if (settings.minProfitThreshold) this.minProfitThreshold = settings.minProfitThreshold;
        
        console.log('⚙️ Settings updated:', settings);
        return this.getStatus();
    }
}

module.exports = TradingController;