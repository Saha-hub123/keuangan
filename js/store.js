// Data structure keys
const STORAGE_KEY_BOOKS = 'keuangan_books';
const STORAGE_KEY_ACTIVE_BOOK = 'keuangan_active_book';
const STORAGE_KEY_TX_PREFIX = 'keuangan_tx_';

// State Event Emitter (Simple implementation)
const storeEvents = new EventTarget();

function initStore() {
    let books = getBooks();
    if (books.length === 0) {
        // Create default book
        addBook('Buku Utama');
    }
}

// --- Books Management ---
function getBooks() {
    const books = localStorage.getItem(STORAGE_KEY_BOOKS);
    return books ? JSON.parse(books) : [];
}

function addBook(name) {
    const books = getBooks();
    const newBook = {
        id: Date.now().toString(),
        name: name,
        createdAt: new Date().toISOString()
    };
    books.push(newBook);
    localStorage.setItem(STORAGE_KEY_BOOKS, JSON.stringify(books));
    
    // If it's the first book, set it as active
    if (books.length === 1) {
        setActiveBook(newBook.id);
    }
    
    storeEvents.dispatchEvent(new Event('booksChanged'));
    return newBook;
}

function getActiveBook() {
    let activeId = localStorage.getItem(STORAGE_KEY_ACTIVE_BOOK);
    const books = getBooks();
    
    // Ensure active book exists in list
    if (activeId && !books.find(b => b.id === activeId)) {
        activeId = null;
    }
    
    if (!activeId && books.length > 0) {
        activeId = books[0].id;
        setActiveBook(activeId);
    }
    
    return activeId;
}

function setActiveBook(id) {
    localStorage.setItem(STORAGE_KEY_ACTIVE_BOOK, id);
    storeEvents.dispatchEvent(new Event('activeBookChanged'));
}

// --- Transactions Management ---
function getTransactions(bookId) {
    if (!bookId) return [];
    const txs = localStorage.getItem(STORAGE_KEY_TX_PREFIX + bookId);
    return txs ? JSON.parse(txs) : [];
}

function saveTransactions(bookId, txs) {
    localStorage.setItem(STORAGE_KEY_TX_PREFIX + bookId, JSON.stringify(txs));
    storeEvents.dispatchEvent(new Event('transactionsChanged'));
}

function addTransaction(bookId, txData) {
    const txs = getTransactions(bookId);
    const newTx = {
        id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
        date: txData.date, // YYYY-MM-DD
        type: txData.type, // 'income' or 'expense'
        category: txData.category,
        amount: Number(txData.amount),
        description: txData.description
    };
    // Keep sorted by date descending
    txs.push(newTx);
    txs.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    saveTransactions(bookId, txs);
    return newTx;
}

function deleteTransaction(bookId, txId) {
    let txs = getTransactions(bookId);
    txs = txs.filter(t => t.id !== txId);
    saveTransactions(bookId, txs);
}

// Full Reset / Import function
function overwriteBookData(bookId, newTransactions) {
    // Sort before saving
    newTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    saveTransactions(bookId, newTransactions);
}
