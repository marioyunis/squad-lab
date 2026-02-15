class PolymarketDashboard {
    constructor() {
        this.botRunning = false;
        this.stats = {
            marketsMonitored: 0,
            opportunitiesFound: 0,
            totalPnL: 0,
            activePositions: 0
        };
        this.chart = null;
        this.performanceData = [];
        
        this.initializeChart();
        this.bindEvents();
        this.startDataPolling();
    }

    initializeChart() {
        const ctx = document.getElementById('performanceChart').getContext('2d');
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'P&L ($)',
                    data: [],
                    borderColor: '#2a5298',
                    backgroundColor: 'rgba(42, 82, 152, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0,0,0,0.1)'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(0,0,0,0.1)'
                        }
                    }
                }
            }
        });
    }

    bindEvents() {
        document.getElementById('start-btn').addEventListener('click', () => {
            this.startBot();
        });

        document.getElementById('stop-btn').addEventListener('click', () => {
            this.stopBot();
        });

        document.getElementById('refresh-btn').addEventListener('click', () => {
            this.refreshData();
        });

        document.getElementById('emergency-stop').addEventListener('click', () => {
            this.emergencyStop();
        });
    }

    async startBot() {
        this.botRunning = true;
        this.updateConnectionStatus(true);
        this.updateControls();
        
        this.addActivity('🚀 Bot started - Monitoring Polymarket...');
        
        // Simulate bot starting
        setTimeout(() => {
            this.addActivity('📡 Connected to Polymarket APIs');
            this.stats.marketsMonitored = 20;
            this.updateStats();
        }, 1000);
    }

    async stopBot() {
        this.botRunning = false;
        this.updateConnectionStatus(false);
        this.updateControls();
        
        this.addActivity('⏹️ Bot stopped');
        this.stats.marketsMonitored = 0;
        this.updateStats();
    }

    emergencyStop() {
        if (confirm('⚠️ Emergency Stop will immediately halt all trading activity. Continue?')) {
            this.stopBot();
            this.addActivity('🚨 EMERGENCY STOP ACTIVATED');
            
            // Flash the screen red briefly
            document.body.style.backgroundColor = '#ffcdd2';
            setTimeout(() => {
                document.body.style.backgroundColor = '';
            }, 500);
        }
    }

    updateConnectionStatus(online) {
        const indicator = document.getElementById('connection-status');
        if (online) {
            indicator.textContent = '🟢 ONLINE';
            indicator.classList.add('online');
        } else {
            indicator.textContent = '🔴 OFFLINE';
            indicator.classList.remove('online');
        }
    }

    updateControls() {
        document.getElementById('start-btn').disabled = this.botRunning;
        document.getElementById('stop-btn').disabled = !this.botRunning;
    }

    updateStats() {
        document.getElementById('markets-count').textContent = this.stats.marketsMonitored;
        document.getElementById('opportunities-count').textContent = this.stats.opportunitiesFound;
        document.getElementById('total-pnl').textContent = `$${this.stats.totalPnL.toFixed(2)}`;
        document.getElementById('positions-count').textContent = this.stats.activePositions;
    }

    addActivity(message) {
        const log = document.getElementById('activity-log');
        const item = document.createElement('div');
        item.className = 'activity-item';
        
        const timestamp = new Date().toLocaleTimeString('en-US', { 
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        item.innerHTML = `
            <span class="timestamp">${timestamp}</span>
            <span class="message">${message}</span>
        `;
        
        log.insertBefore(item, log.firstChild);
        
        // Keep only last 10 items
        while (log.children.length > 10) {
            log.removeChild(log.lastChild);
        }
    }

    async refreshData() {
        this.addActivity('🔄 Refreshing data...');
        
        // Simulate data refresh
        if (this.botRunning) {
            // Simulate finding occasional opportunities
            if (Math.random() < 0.1) { // 10% chance
                this.stats.opportunitiesFound++;
                this.addActivity('💰 New arbitrage opportunity detected!');
                
                // Add to opportunities list
                this.displayOpportunity({
                    market: 'Trump approval rating market',
                    profit: (Math.random() * 5 + 1).toFixed(2),
                    confidence: Math.floor(Math.random() * 30 + 70)
                });
            } else {
                this.addActivity('📊 Markets scanned - No opportunities found');
            }
            
            // Update performance chart
            this.updatePerformanceChart();
        }
        
        this.updateStats();
    }

    displayOpportunity(opportunity) {
        const list = document.getElementById('opportunities-list');
        
        // Remove "no opportunities" message if present
        const noOpp = list.querySelector('.no-opportunities');
        if (noOpp) {
            noOpp.remove();
        }
        
        const item = document.createElement('div');
        item.className = 'opportunities-item';
        item.innerHTML = `
            <div class="opportunity-market">${opportunity.market}</div>
            <div class="opportunity-profit">Profit: ${opportunity.profit}% (${opportunity.confidence}% confidence)</div>
        `;
        
        list.insertBefore(item, list.firstChild);
        
        // Auto-remove after 30 seconds
        setTimeout(() => {
            if (item.parentNode) {
                item.remove();
                
                // If no more opportunities, show message
                if (list.children.length === 0) {
                    list.innerHTML = `
                        <div class="no-opportunities">
                            <p>🔍 Scanning for arbitrage opportunities...</p>
                            <p>Markets are currently efficient</p>
                        </div>
                    `;
                }
            }
        }, 30000);
    }

    updatePerformanceChart() {
        const now = new Date();
        const timeLabel = now.toLocaleTimeString('en-US', { 
            hour12: false,
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        // Simulate small P&L changes
        const change = (Math.random() - 0.5) * 2; // -1 to +1
        this.stats.totalPnL += change;
        
        this.performanceData.push({
            time: timeLabel,
            value: this.stats.totalPnL
        });
        
        // Keep only last 20 data points
        if (this.performanceData.length > 20) {
            this.performanceData.shift();
        }
        
        // Update chart
        this.chart.data.labels = this.performanceData.map(d => d.time);
        this.chart.data.datasets[0].data = this.performanceData.map(d => d.value);
        this.chart.update('none');
    }

    startDataPolling() {
        // Poll for updates every 5 seconds
        setInterval(() => {
            if (this.botRunning) {
                this.refreshData();
            }
        }, 5000);
        
        // Initialize with current time
        this.addActivity('📊 Dashboard initialized');
        this.updatePerformanceChart();
    }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', () => {
    new PolymarketDashboard();
});