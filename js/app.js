// BPF-ONE Dashboard Application
class DashboardApp {
    constructor() {
        this.apiClient = new ApiClient();
        this.dashboardData = {};
        this.charts = {};
        this.init();
    }

    async init() {
        console.log('🚀 Initializing BPF-ONE Dashboard...');
        
        // Check authentication
        if (!this.apiClient.isAuthenticated()) {
            console.log('❌ User not authenticated, redirecting to login...');
            window.location.href = '/login.html';
            return;
        }

        // Load dashboard data
        await this.loadDashboardData();
        
        // Initialize UI components
        this.initializeCharts();
        this.setupEventListeners();
        this.startAutoRefresh();
        
        console.log('✅ Dashboard initialized successfully');
    }

    async loadDashboardData() {
        try {
            console.log('📊 Loading dashboard data...');
            showLoading(document.getElementById('main-content'));

            // Load all dashboard data in parallel
            const [inventorySummary, reorderAlerts, inventoryStats] = await Promise.all([
                this.apiClient.get('/inventory/summary'),
                this.apiClient.get('/inventory/alerts/reorder'),
                this.apiClient.get('/inventory/stats')
            ]);

            this.dashboardData = {
                inventory: inventorySummary,
                reorderAlerts: reorderAlerts,
                stats: inventoryStats
            };

            // Update dashboard UI
            this.updateDashboardUI();
            
        } catch (error) {
            console.error('❌ Error loading dashboard data:', error);
            showNotification('Failed to load dashboard data: ' + error.message, 'error');
        } finally {
            hideLoading(document.getElementById('main-content'));
        }
    }

    updateDashboardUI() {
        // Update summary cards
        this.updateSummaryCards();
        
        // Update charts
        this.updateCharts();
        
        // Update alerts
        this.updateReorderAlerts();
        
        // Update recent activity (mock for now)
        this.updateRecentActivity();
    }

    updateSummaryCards() {
        const inventory = this.dashboardData.inventory;
        const stats = this.dashboardData.stats;

        // Total Products
        const totalProductsElement = document.querySelector('.summary-card .summary-number');
        if (totalProductsElement) {
            totalProductsElement.textContent = inventory.totalProducts || 0;
        }

        // Total Stock
        const totalStockElements = document.querySelectorAll('.summary-card .summary-number');
        if (totalStockElements[1]) {
            totalStockElements[1].textContent = inventory.totalStock || 0;
        }

        // Low Stock Items
        if (totalStockElements[2]) {
            totalStockElements[2].textContent = inventory.lowStockCount || 0;
        }

        // Items Needing Reorder
        if (totalStockElements[3]) {
            totalStockElements[3].textContent = inventory.reorderCount || 0;
        }

        // Update progress indicators
        this.updateProgressIndicators();
    }

    updateProgressIndicators() {
        // Stock Level Progress
        const stockProgressBar = document.querySelector('.progress-bar');
        if (stockProgressBar) {
            const totalStock = this.dashboardData.inventory.totalStock || 0;
            const lowStockCount = this.dashboardData.inventory.lowStockCount || 0;
            const stockHealth = totalStock > 0 ? ((totalStock - lowStockCount) / totalStock) * 100 : 0;
            
            stockProgressBar.style.width = `${Math.max(stockHealth, 10)}%`;
            stockProgressBar.style.backgroundColor = stockHealth > 70 ? '#10b981' : stockHealth > 30 ? '#f59e0b' : '#ef4444';
        }
    }

    updateReorderAlerts() {
        const alertsContainer = document.querySelector('.alerts-container');
        if (!alertsContainer) return;

        const alerts = this.dashboardData.reorderAlerts || [];
        
        if (alerts.length === 0) {
            alertsContainer.innerHTML = '<p class="no-alerts">✅ No reorder alerts at this time</p>';
            return;
        }

        const alertsHTML = alerts.slice(0, 5).map(alert => `
            <div class="alert-item severity-${alert.severity.toLowerCase()}">
                <div class="alert-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <div class="alert-content">
                    <h4>${alert.productName}</h4>
                    <p>Stock: ${alert.currentStock} | Reorder Point: ${alert.reorderPoint}</p>
                    <small>${alert.warehouseName}</small>
                </div>
                <div class="alert-severity">
                    ${alert.severity}
                </div>
            </div>
        `).join('');

        alertsContainer.innerHTML = alertsHTML;
    }

    updateRecentActivity() {
        // Mock recent activity for now - this would come from audit logs
        const activityContainer = document.querySelector('.recent-activity');
        if (!activityContainer) return;

        const activities = [
            { action: 'Stock Adjustment', item: 'Dell Laptop', time: '2 minutes ago', type: 'stock-in' },
            { action: 'New Purchase Order', item: 'PO-2024-001', time: '15 minutes ago', type: 'purchase' },
            { action: 'Product Added', item: 'Cotton T-Shirt', time: '1 hour ago', type: 'product' },
            { action: 'Low Stock Alert', item: 'Laptop Charger', time: '2 hours ago', type: 'alert' }
        ];

        const activityHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon activity-${activity.type}">
                    <i class="fas ${this.getActivityIcon(activity.type)}"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-action">${activity.action}</div>
                    <div class="activity-item-name">${activity.item}</div>
                    <div class="activity-time">${activity.time}</div>
                </div>
            </div>
        `).join('');

        activityContainer.innerHTML = activityHTML;
    }

    getActivityIcon(type) {
        const icons = {
            'stock-in': 'fa-plus-circle',
            'stock-out': 'fa-minus-circle',
            'purchase': 'fa-shopping-cart',
            'product': 'fa-box',
            'alert': 'fa-exclamation-triangle',
            'user': 'fa-user'
        };
        return icons[type] || 'fa-circle';
    }

    initializeCharts() {
        // Initialize Stock Levels Chart
        this.initStockLevelsChart();
        
        // Initialize Inventory Value Chart
        this.initInventoryValueChart();
    }

    updateCharts() {
        // Update existing charts with new data
        if (this.charts.stockLevels) {
            this.updateStockLevelsChart();
        }
        if (this.charts.inventoryValue) {
            this.updateInventoryValueChart();
        }
    }

    initStockLevelsChart() {
        const ctx = document.getElementById('stockLevelsChart');
        if (!ctx) return;

        this.charts.stockLevels = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['In Stock', 'Low Stock', 'Out of Stock'],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    updateStockLevelsChart() {
        const inventory = this.dashboardData.inventory;
        const totalProducts = inventory.totalProducts || 0;
        const lowStockCount = inventory.lowStockCount || 0;
        const reorderCount = inventory.reorderCount || 0;
        
        const inStock = Math.max(0, totalProducts - lowStockCount);
        const outOfStock = reorderCount;
        const lowStock = Math.max(0, lowStockCount - outOfStock);

        this.charts.stockLevels.data.datasets[0].data = [inStock, lowStock, outOfStock];
        this.charts.stockLevels.update();
    }

    initInventoryValueChart() {
        const ctx = document.getElementById('inventoryValueChart');
        if (!ctx) return;

        this.charts.inventoryValue = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Stock Levels',
                    data: [65, 70, 68, 72, 69, 74, 76],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 2,
                    fill: true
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
                        beginAtZero: true
                    }
                }
            }
        });
    }

    updateInventoryValueChart() {
        // Mock data for now - this would come from historical inventory data
        const mockData = Array.from({length: 7}, () => Math.floor(Math.random() * 100) + 50);
        this.charts.inventoryValue.data.datasets[0].data = mockData;
        this.charts.inventoryValue.update();
    }

    setupEventListeners() {
        // Refresh button
        const refreshBtn = document.getElementById('refresh-dashboard');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.loadDashboardData();
                showNotification('Dashboard refreshed', 'success');
            });
        }

        // Quick action buttons
        this.setupQuickActions();
    }

    setupQuickActions() {
        // Add Stock button
        const addStockBtn = document.getElementById('add-stock-btn');
        if (addStockBtn) {
            addStockBtn.addEventListener('click', () => {
                window.location.href = '/add-stock-item.html';
            });
        }

        // Create Purchase Order button
        const createPOBtn = document.getElementById('create-po-btn');
        if (createPOBtn) {
            createPOBtn.addEventListener('click', () => {
                window.location.href = '/create-purchase-order.html';
            });
        }

        // View Inventory button
        const viewInventoryBtn = document.getElementById('view-inventory-btn');
        if (viewInventoryBtn) {
            viewInventoryBtn.addEventListener('click', () => {
                window.location.href = '/inventory.html';
            });
        }
    }

    startAutoRefresh() {
        // Refresh dashboard data every 5 minutes
        setInterval(() => {
            this.loadDashboardData();
        }, 5 * 60 * 1000);
    }

    // Utility methods
    formatNumber(num) {
        return new Intl.NumberFormat().format(num);
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dashboardApp = new DashboardApp();
});

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DashboardApp;
} 