document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Store (Load data)
    initStore();
    
    // 2. DOM Elements
    const bookSelect = document.getElementById('active-book');
    const transactionList = document.getElementById('transaction-list');
    
    // Modals
    const modalTx = document.getElementById('modal-transaction');
    const modalBook = document.getElementById('modal-book');
    const btnAddTx = document.getElementById('btn-add-transaction');
    const btnAddBook = document.getElementById('btn-new-book');
    const closeBtns = document.querySelectorAll('.close-modal, .btn-cancel');
    
    // Forms
    const formTx = document.getElementById('form-transaction');
    const formBook = document.getElementById('form-book');
    const txTypeRadios = document.getElementsByName('tx-type');
    const txCategory = document.getElementById('tx-category');
    const txAmountInput = document.getElementById('tx-amount');
    
    // Tabs
    const tabDashboard = document.getElementById('tab-dashboard');
    const tabReport = document.getElementById('tab-report');
    const viewDashboard = document.getElementById('view-dashboard');
    const viewReport = document.getElementById('view-report');
    
    // Report Filters
    const reportType = document.getElementById('report-type');
    const reportYear = document.getElementById('report-year');
    const reportMonth = document.getElementById('report-month');
    const filterMonthGroup = document.getElementById('filter-month-group');
    
    // CSV
    const btnExport = document.getElementById('btn-export-csv');
    const btnImport = document.getElementById('btn-import-csv');
    const fileInput = document.getElementById('csv-file-input');

    // 3. Functions
    function renderBooks() {
        const books = getBooks();
        const activeId = getActiveBook();
        
        bookSelect.innerHTML = '';
        books.forEach(book => {
            const option = document.createElement('option');
            option.value = book.id;
            option.textContent = book.name;
            if (book.id === activeId) option.selected = true;
            bookSelect.appendChild(option);
        });

        if (window.refreshCustomSelect) {
            window.refreshCustomSelect(bookSelect);
        }
    }

    function renderTransactions() {
        const bookId = getActiveBook();
        const txs = getTransactions(bookId);
        
        transactionList.innerHTML = '';
        
        if (txs.length === 0) {
            transactionList.innerHTML = `<tr><td colspan="6" class="text-center text-muted">Belum ada transaksi di buku ini.</td></tr>`;
            return;
        }
        
        txs.forEach(tx => {
            const tr = document.createElement('tr');
            
            // Format Date & Time
            const d = new Date(tx.date);
            const dateStr = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
            const timeStr = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
            const dateTimeStr = tx.date.includes('T') ? `${dateStr}, ${timeStr}` : dateStr;
            
            // Amount Cells
            const isIncome = tx.type === 'income';
            const incomeText = isIncome ? `<span class="text-success">${formatCurrency(tx.amount)}</span>` : '-';
            const expenseText = !isIncome ? `<span class="text-danger">${formatCurrency(tx.amount)}</span>` : '-';
            
            tr.innerHTML = `
                <td>${dateTimeStr}</td>
                <td>${tx.description}</td>
                <td><span style="background: var(--bg-color); padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.8rem;">${tx.category}</span></td>
                <td>${incomeText}</td>
                <td>${expenseText}</td>
                <td class="action-btns">
                    <button class="btn-del" data-id="${tx.id}" title="Hapus"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            transactionList.appendChild(tr);
        });
        
        // Bind delete buttons
        document.querySelectorAll('.btn-del').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                if(confirm('Yakin ingin menghapus transaksi ini?')) {
                    deleteTransaction(getActiveBook(), id);
                }
            });
        });
    }

    function updateCategoryDropdown() {
        // Show/hide options based on selected type
        const selectedType = document.querySelector('input[name="tx-type"]:checked')?.value;
        const optExpense = document.querySelector('.opt-expense');
        const optIncome = document.querySelector('.opt-income');
        
        if (selectedType === 'income') {
            optExpense.style.display = 'none';
            optIncome.style.display = 'block';
        } else if (selectedType === 'expense') {
            optExpense.style.display = 'block';
            optIncome.style.display = 'none';
        }
        // Reset selection if hidden
        txCategory.value = "";
        
        if (window.refreshCustomSelect) {
            window.refreshCustomSelect(txCategory);
        }
    }

    function renderReportTransactions(txs) {
        const reportTxList = document.getElementById('report-transaction-list');
        if (!reportTxList) return;
        
        reportTxList.innerHTML = '';
        if (txs.length === 0) {
            reportTxList.innerHTML = `<tr><td colspan="5" class="text-center text-muted">Belum ada transaksi pada periode ini.</td></tr>`;
            return;
        }
        
        txs.forEach(tx => {
            const tr = document.createElement('tr');
            const d = new Date(tx.date);
            const dateStr = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
            const timeStr = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
            const dateTimeStr = tx.date.includes('T') ? `${dateStr}, ${timeStr}` : dateStr;
            
            const isIncome = tx.type === 'income';
            const incomeText = isIncome ? `<span class="text-success">${formatCurrency(tx.amount)}</span>` : '-';
            const expenseText = !isIncome ? `<span class="text-danger">${formatCurrency(tx.amount)}</span>` : '-';
            
            tr.innerHTML = `
                <td>${dateTimeStr}</td>
                <td>${tx.description}</td>
                <td><span style="background: var(--bg-color); padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.8rem;">${tx.category}</span></td>
                <td>${incomeText}</td>
                <td>${expenseText}</td>
            `;
            reportTxList.appendChild(tr);
        });
    }

    function openModal(modal) {
        modal.classList.add('show');
    }

    function closeModal() {
        modalTx.classList.remove('show');
        modalBook.classList.remove('show');
        formTx.reset();
        formBook.reset();
    }

    // --- Report Functions ---
    function populateReportYears() {
        const currentYear = new Date().getFullYear();
        reportYear.innerHTML = '';
        for (let i = currentYear - 5; i <= currentYear; i++) {
            const opt = document.createElement('option');
            opt.value = i;
            opt.textContent = i;
            if (i === currentYear) opt.selected = true;
            reportYear.appendChild(opt);
        }
        
        if (window.refreshCustomSelect) {
            window.refreshCustomSelect(reportYear);
        }
    }

    function initReportFilters() {
        populateReportYears();
        const currentMonth = new Date().getMonth() + 1;
        reportMonth.value = currentMonth;
        
        reportType.addEventListener('change', () => {
            if (reportType.value === 'yearly') {
                filterMonthGroup.style.display = 'none';
            } else {
                filterMonthGroup.style.display = 'block';
            }
            triggerReportUpdate();
        });
        
        reportYear.addEventListener('change', triggerReportUpdate);
        reportMonth.addEventListener('change', triggerReportUpdate);
    }

    function triggerReportUpdate() {
        const type = reportType.value;
        const year = parseInt(reportYear.value, 10);
        const month = parseInt(reportMonth.value, 10);
        if (typeof updateReportDashboard === 'function') {
            const filteredTxs = updateReportDashboard(type, year, month);
            renderReportTransactions(filteredTxs);
        }
    }

    // 4. Event Listeners
    
    // Store Events (Re-render when data changes)
    storeEvents.addEventListener('booksChanged', renderBooks);
    storeEvents.addEventListener('activeBookChanged', () => {
        renderBooks();
        renderTransactions();
        updateDashboard(); // Call to statistics.js
        triggerReportUpdate();
    });
    storeEvents.addEventListener('transactionsChanged', () => {
        renderTransactions();
        updateDashboard();
        triggerReportUpdate();
    });

    // Tab Listeners
    if (tabDashboard && tabReport) {
        const pageTitle = document.getElementById('page-title');
        
        tabDashboard.addEventListener('click', () => {
            tabDashboard.classList.add('active');
            tabReport.classList.remove('active');
            viewDashboard.style.display = 'flex';
            viewReport.style.display = 'none';
            if(pageTitle) pageTitle.textContent = 'Dashboard';
        });

        tabReport.addEventListener('click', () => {
            tabReport.classList.add('active');
            tabDashboard.classList.remove('active');
            viewDashboard.style.display = 'none';
            viewReport.style.display = 'flex';
            if(pageTitle) pageTitle.textContent = 'Laporan';
            triggerReportUpdate();
        });
    }

    // Book Selector Change
    bookSelect.addEventListener('change', (e) => {
        setActiveBook(e.target.value);
    });

    // Modals Handlers
    btnAddTx.addEventListener('click', () => {
        // Set default datetime to right now (local time)
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const hh = String(today.getHours()).padStart(2, '0');
        const min = String(today.getMinutes()).padStart(2, '0');
        
        document.getElementById('tx-date').value = `${yyyy}-${mm}-${dd}T${hh}:${min}`;
        
        // Select Expense by default
        document.querySelector('input[value="expense"]').checked = true;
        updateCategoryDropdown();
        openModal(modalTx);
    });
    
    btnAddBook.addEventListener('click', () => openModal(modalBook));
    
    closeBtns.forEach(btn => btn.addEventListener('click', closeModal));
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === modalTx) closeModal();
        if (e.target === modalBook) closeModal();
    });

    // Handle Transaction Type Change
    txTypeRadios.forEach(radio => {
        radio.addEventListener('change', updateCategoryDropdown);
    });

    // Submit Forms
    formBook.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('book-name').value.trim();
        if (name) {
            addBook(name);
            closeModal();
        }
    });

    // Format Number Input with Thousands Separator
    txAmountInput.addEventListener('input', function(e) {
        let val = this.value.replace(/\D/g, ''); // Remove non-digits
        if (val) {
            this.value = parseInt(val, 10).toLocaleString('id-ID');
        } else {
            this.value = '';
        }
    });

    formTx.addEventListener('submit', (e) => {
        e.preventDefault();
        const type = document.querySelector('input[name="tx-type"]:checked').value;
        const date = document.getElementById('tx-date').value;
        
        // Clean the formatted amount (remove dots)
        const amountStr = document.getElementById('tx-amount').value;
        const amount = parseInt(amountStr.replace(/\./g, ''), 10);
        
        const category = document.getElementById('tx-category').value;
        const desc = document.getElementById('tx-desc').value;
        
        const bookId = getActiveBook();
        if (bookId) {
            addTransaction(bookId, { type, date, amount, category, description: desc });
            closeModal();
        }
    });

    // CSV Handlers
    btnExport.addEventListener('click', exportToCSV);
    
    btnImport.addEventListener('click', () => {
        fileInput.click();
    });
    
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            importFromCSV(file);
        }
        // Reset input
        e.target.value = '';
    });

    // 5. Initial Render
    renderBooks();
    renderTransactions();
    updateDashboard(); // Initial chart and totals render
    initReportFilters(); // Init report filters and trigger report render
});
