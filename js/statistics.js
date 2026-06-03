let dailyChartInstance = null;
let categoryChartInstance = null;

// Calculate Totals
function calculateTotals(transactions) {
    let income = 0;
    let expense = 0;
    
    transactions.forEach(tx => {
        if (tx.type === 'income') {
            income += tx.amount;
        } else if (tx.type === 'expense') {
            expense += tx.amount;
        }
    });
    
    return {
        income,
        expense,
        balance: income - expense
    };
}

// Get Monday of the current week
function getMonday(d) {
    d = new Date(d);
    var day = d.getDay(),
        diff = d.getDate() - day + (day == 0 ? -6 : 1); // adjust when day is sunday
    return new Date(d.setDate(diff));
}

// Prepare data for Daily Chart (Senin - Minggu of current week)
function getDailyChartData(transactions) {
    const labels = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
    const dates = [];
    const today = new Date();
    const monday = getMonday(today);
    
    // Generate dates for Monday to Sunday
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(d.getDate() + i);
        const localDate = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        dates.push(localDate);
    }
    
    const incomeData = Array(7).fill(0);
    const expenseData = Array(7).fill(0);
    
    transactions.forEach(tx => {
        const index = dates.indexOf(tx.date);
        if (index !== -1) {
            if (tx.type === 'income') incomeData[index] += tx.amount;
            else expenseData[index] += tx.amount;
        }
    });
    
    return { labels, incomeData, expenseData };
}

// Prepare data for Category Chart (Expenses only)
function getCategoryChartData(transactions) {
    const categoryTotals = {};
    
    transactions.forEach(tx => {
        if (tx.type === 'expense') {
            categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
        }
    });
    
    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);
    
    return { labels, data };
}

// Format Currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

// Update UI and Charts
function updateDashboard() {
    const bookId = getActiveBook();
    const transactions = getTransactions(bookId);
    
    // 1. Update Totals
    const totals = calculateTotals(transactions);
    document.getElementById('total-balance').textContent = formatCurrency(totals.balance);
    document.getElementById('total-income').textContent = formatCurrency(totals.income);
    document.getElementById('total-expense').textContent = formatCurrency(totals.expense);
    
    // 2. Update Daily Chart
    const dailyData = getDailyChartData(transactions);
    const ctxDaily = document.getElementById('dailyChart');
    if (ctxDaily) {
        if (dailyChartInstance) dailyChartInstance.destroy();
        
        dailyChartInstance = new Chart(ctxDaily, {
            type: 'bar',
            data: {
                labels: dailyData.labels,
                datasets: [
                    {
                        label: 'Pemasukan',
                        data: dailyData.incomeData,
                        backgroundColor: '#10B981', // Success color
                        borderRadius: 4
                    },
                    {
                        label: 'Pengeluaran',
                        data: dailyData.expenseData,
                        backgroundColor: '#EF4444', // Danger color
                        borderRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }
    
    // 3. Update Category Chart
    const catData = getCategoryChartData(transactions);
    const ctxCat = document.getElementById('categoryChart');
    if (ctxCat) {
        if (categoryChartInstance) categoryChartInstance.destroy();
        
        categoryChartInstance = new Chart(ctxCat, {
            type: 'doughnut',
            data: {
                labels: catData.labels,
                datasets: [{
                    data: catData.data,
                    backgroundColor: [
                        '#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6B7280'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right' }
                }
            }
        });
    }
}

// --- Reports Dashboard ---
let reportCategoryChartInstance = null;

function updateReportDashboard(type, year, month) {
    const bookId = getActiveBook();
    const transactions = getTransactions(bookId);
    
    // Filter transactions
    const filteredTxs = transactions.filter(tx => {
        const txDate = new Date(tx.date);
        if (type === 'yearly') {
            return txDate.getFullYear() == year;
        } else {
            return txDate.getFullYear() == year && (txDate.getMonth() + 1) == month;
        }
    });
    
    // Update Totals
    const totals = calculateTotals(filteredTxs);
    const balEl = document.getElementById('report-balance');
    const incEl = document.getElementById('report-income');
    const expEl = document.getElementById('report-expense');
    
    if (balEl) balEl.textContent = formatCurrency(totals.balance);
    if (incEl) incEl.textContent = formatCurrency(totals.income);
    if (expEl) expEl.textContent = formatCurrency(totals.expense);
    
    // Update Category Chart
    const catData = getCategoryChartData(filteredTxs);
    const ctxCat = document.getElementById('reportCategoryChart');
    if (ctxCat) {
        if (reportCategoryChartInstance) reportCategoryChartInstance.destroy();
        
        reportCategoryChartInstance = new Chart(ctxCat, {
            type: 'doughnut',
            data: {
                labels: catData.labels.length > 0 ? catData.labels : ['Belum ada data'],
                datasets: [{
                    data: catData.data.length > 0 ? catData.data : [1],
                    backgroundColor: catData.data.length > 0 ? [
                        '#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6B7280'
                    ] : ['#E5E7EB'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right' }
                }
            }
        });
    }
    
    return filteredTxs;
}

// Listen to store events
storeEvents.addEventListener('transactionsChanged', updateDashboard);
storeEvents.addEventListener('activeBookChanged', updateDashboard);
