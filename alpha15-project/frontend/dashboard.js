/**
 * Dashboard Module - Main application logic
 * Handles UI updates, auto-refresh, and data visualization
 */

class ArbitrageDashboard {
    constructor() {
        this.updateInterval = 5000; // 5 seconds
        this.updateCounter = 0;
        this.lastUpdateTime = null;
        this.autoUpdateTimer = null;
        
        // Cache for DOM elements
        this.elements = {};
        
        this.init();
    }

    /**
     * Initialize the dashboard
     */
    init() {
        this.cacheElements();
        this.bindEvents();
        this.startAutoUpdate();
        this.updateAll(); // Initial load
        
        console.log('🚀 Arbitrage Dashboard initialized');
    }

    /**
     * Cache DOM elements for performance
     */
    cacheElements() {
        // PnL elements
        this.elements.totalPnl = document.getElementById('total-pnl');
        this.elements.todayPnl = document.getElementById('today-pnl');
        this.elements.winRate = document.getElementById('win-rate');
        this.elements.totalTrades = document.getElementById('total-trades');
        
        // Prices elements
        this.elements.pricesTbody = document.getElementById('prices-tbody');
        this.elements.binanceStatus = document.getElementById('binance-status');
        this.elements.polymarketStatus = document.getElementById('polymarket-status');
        
        // Opportunities elements
        this.elements.oppCount = document.getElementById('opp-count');
        this.elements.opportunitiesList = document.getElementById('opportunities-list');
        
        // History elements
        this.elements.historyTbody = document.getElementById('history-tbody');
        this.elements.clearHistoryBtn = document.getElementById('clear-history');
        
        // Footer elements
        this.elements.lastUpdate = document.getElementById('last-update');
        this.elements.apiLatency = document.getElementById('api-latency');
        this.elements.updateCounter = document.getElementById('update-counter');
        this.elements.systemStatus = document.getElementById('system-status');
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Clear history button
        if (this.elements.clearHistoryBtn) {
            this.elements.clearHistoryBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to clear all trade history?')) {
                    this.clearHistory();
                }
            });
        }

        // Visibility change - pause updates when tab is hidden
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.stopAutoUpdate();
            } else {
                this.startAutoUpdate();
                this.updateAll();
            }
        });
    }

    /**
     * Start auto-update timer
     */
    startAutoUpdate() {
        if (this.autoUpdateTimer) {
            clearInterval(this.autoUpdateTimer);
        }
        
        this.autoUpdateTimer = setInterval(() => {
            this.updateAll();
        }, this.updateInterval);
        
        console.log(`⏱️ Auto-update started (${this.updateInterval}ms interval)`);
    }

    /**
     * Stop auto-update timer
     */
    stopAutoUpdate() {
        if (this.autoUpdateTimer) {
            clearInterval(this.autoUpdateTimer);
            this.autoUpdateTimer = null;
            console.log('⏸️ Auto-update paused (tab hidden)');
        }
    }

    /**
     * Update all dashboard components
     */
    async updateAll() {
        const startTime = performance.now();
        
        try {
            await Promise.all([
                this.updatePnL(),
                this.updatePrices(),
                this.updateOpportunities(),
                this.updateTrades(),
                this.updateStatus()
            ]);
            
            this.updateCounter++;
            this.lastUpdateTime = new Date();
            
            // Update footer stats
            const latency = Math.round(performance.now() - startTime);
            this.updateFooter(latency);
            
        } catch (error) {
            console.error('Error updating dashboard:', error);
            this.showError('Update failed: ' + error.message);
        }
    }

    /**
     * Update PnL section
     */
    async updatePnL() {
        const response = await api.getPnL();
        
        if (!response.success) {
            console.warn('Failed to fetch PnL data');
            return;
        }
        
        const pnl = response.data;
        
        // Update total PnL
        this.elements.totalPnl.textContent = this.formatCurrency(pnl.total);
        this.elements.totalPnl.className = `value ${pnl.total >= 0 ? 'positive' : 'negative'}`;
        
        // Update today's PnL
        this.elements.todayPnl.textContent = this.formatCurrency(pnl.today);
        this.elements.todayPnl.className = `value ${pnl.today >= 0 ? 'positive' : 'negative'}`;
        
        // Update win rate
        this.elements.winRate.textContent = pnl.winRate.toFixed(1) + '%';
        
        // Update total trades
        this.elements.totalTrades.textContent = pnl.totalTrades.toLocaleString();
    }

    /**
     * Update prices section
     */
    async updatePrices() {
        const response = await api.getPrices();
        
        if (!response.success) {
            console.warn('Failed to fetch prices');
            return;
        }
        
        const prices = response.data;
        
        // Clear and rebuild table
        this.elements.pricesTbody.innerHTML = '';
        
        prices.forEach(price => {
            const row = document.createElement('tr');
            row.className = 'new-item';
            
            const spreadClass = price.spread > 0 ? 'spread-positive' : 'spread-negative';
            const spreadIcon = price.spread > 0 ? '↗' : '↘';
            
            row.innerHTML = `
                <td><strong>${price.asset}</strong></td>
                <td class="price-up">$${price.binance.toFixed(price.binance < 1 ? 4 : 2)}</td>
                <td class="price-down">$${price.polymarket.toFixed(price.polymarket < 1 ? 4 : 2)}</td>
                <td class="${spreadClass}">${spreadIcon} ${Math.abs(price.spread).toFixed(3)}%</td>
                <td class="text-muted">${this.formatTime(price.lastUpdate)}</td>
            `;
            
            this.elements.pricesTbody.appendChild(row);
        });
    }

    /**
     * Update arbitrage opportunities
     */
    async updateOpportunities() {
        const response = await api.getOpportunities();
        
        if (!response.success) {
            console.warn('Failed to fetch opportunities');
            return;
        }
        
        const opportunities = response.data;
        
        // Update count badge
        this.elements.oppCount.textContent = `${opportunities.length} Active`;
        
        // Clear and rebuild list
        this.elements.opportunitiesList.innerHTML = '';
        
        if (opportunities.length === 0) {
            this.elements.opportunitiesList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <p>No arbitrage opportunities detected</p>
                    <small>Checking every 5 seconds...</small>
                </div>
            `;
            return;
        }
        
        opportunities.forEach(opp => {
            const item = document.createElement('div');
            item.className = 'opportunity-item new-item';
            
            item.innerHTML = `
                <div class="opp-asset">${opp.asset}</div>
                <div class="opp-details">
                    <div class="opp-asset-name">${opp.asset}/USD</div>
                    <div class="opp-description">
                        ${opp.direction} • ${opp.spread.toFixed(3)}% spread
                    </div>
                </div>
                <div class="opp-profit">
                    <div class="opp-profit-value">+$${opp.estimatedProfit.toFixed(2)}</div>
                    <div class="opp-profit-label">Est. Profit</div>
                </div>
            `;
            
            this.elements.opportunitiesList.appendChild(item);
        });
    }

    /**
     * Update trade history
     */
    async updateTrades() {
        const response = await api.getTrades(20);
        
        if (!response.success) {
            console.warn('Failed to fetch trades');
            return;
        }
        
        const trades = response.data;
        
        // Clear and rebuild table
        this.elements.historyTbody.innerHTML = '';
        
        if (trades.length === 0) {
            this.elements.historyTbody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-state">
                        <i class="fas fa-inbox"></i>
                        <p>No trades yet</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        trades.forEach((trade, index) => {
            const row = document.createElement('tr');
            if (index === 0) row.className = 'new-item';
            
            const profitClass = trade.profit >= 0 ? 'profit-positive' : 'profit-negative';
            const profitSign = trade.profit >= 0 ? '+' : '';
            
            row.innerHTML = `
                <td>${this.formatTime(trade.time)}</td>
                <td><strong>${trade.asset}</strong></td>
                <td><span class="badge badge-${trade.type === 'BUY' ? 'buy' : 'sell'}">${trade.type}</span></td>
                <td>${trade.amount}</td>
                <td>$${trade.buyPrice.toFixed(2)}</td>
                <td>$${trade.sellPrice.toFixed(2)}</td>
                <td class="${profitClass}">${profitSign}$${trade.profit.toFixed(2)}</td>
                <td><span class="badge badge-${trade.status}">${trade.status}</span></td>
            `;
            
            this.elements.historyTbody.appendChild(row);
        });
    }

    /**
     * Update connection status
     */
    async updateStatus() {
        const response = await api.getStatus();
        
        if (!response.success) {
            this.setConnectionStatus('offline');
            return;
        }
        
        const status = response.data;
        
        // Update exchange statuses
        this.updateExchangeBadge(this.elements.binanceStatus, status.binance);
        this.updateExchangeBadge(this.elements.polymarketStatus, status.polymarket);
        
        // Update system status
        const isOnline = status.binance.connected && status.polymarket.connected;
        this.setConnectionStatus(isOnline ? 'online' : 'warning');
    }

    /**
     * Update exchange status badge
     */
    updateExchangeBadge(element, status) {
        if (!element) return;
        
        const indicator = element.querySelector('.indicator');
        const label = element.querySelector('span:last-child');
        
        if (indicator) {
            indicator.className = `indicator ${status.connected ? 'online' : 'offline'}`;
        }
        
        if (label && status.latency) {
            label.textContent = `${label.textContent.split(' ')[0]} ${status.latency}ms`;
        }
    }

    /**
     * Set overall connection status
     */
    setConnectionStatus(status) {
        const indicator = this.elements.systemStatus?.querySelector('.indicator');
        const label = this.elements.systemStatus?.querySelector('.label');
        
        if (indicator) {
            indicator.className = `indicator ${status}`;
        }
        
        if (label) {
            const labels = {
                online: 'System Online',
                offline: 'System Offline',
                warning: 'Connection Issues'
            };
            label.textContent = labels[status] || status;
        }
    }

    /**
     * Update footer information
     */
    updateFooter(latency) {
        if (this.elements.apiLatency) {
            this.elements.apiLatency.textContent = latency;
        }
        
        if (this.elements.updateCounter) {
            this.elements.updateCounter.textContent = this.updateCounter;
        }
        
        if (this.elements.lastUpdate && this.lastUpdateTime) {
            this.elements.lastUpdate.textContent = this.lastUpdateTime.toLocaleTimeString();
        }
    }

    /**
     * Clear trade history
     */
    async clearHistory() {
        const result = api.clearTrades();
        
        if (result.success) {
            await this.updateTrades();
            await this.updatePnL();
            console.log('🗑️ Trade history cleared');
        }
    }

    /**
     * Format currency value
     */
    formatCurrency(value) {
        const sign = value >= 0 ? '+' : '-';
        return `${sign}$${Math.abs(value).toFixed(2)}`;
    }

    /**
     * Format time string
     */
    formatTime(isoString) {
        const date = new Date(isoString);
        return date.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit',
            hour12: false 
        });
    }

    /**
     * Show error message
     */
    showError(message) {
        console.error('Dashboard Error:', message);
        
        // Could show a toast notification here
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--danger);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 5000);
    }
}

// Initialize dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new ArbitrageDashboard();
});

// Expose for debugging
window.ArbitrageDashboard = ArbitrageDashboard;
