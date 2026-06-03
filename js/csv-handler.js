// Export to CSV
function exportToCSV() {
    const bookId = getActiveBook();
    if (!bookId) {
        alert("Pilih buku kas terlebih dahulu!");
        return;
    }
    
    const transactions = getTransactions(bookId);
    if (transactions.length === 0) {
        alert("Belum ada transaksi untuk di-export.");
        return;
    }
    
    // Convert to CSV using PapaParse
    const csv = Papa.unparse(transactions, {
        header: true
    });
    
    // Create a Blob and trigger download
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Data_Keuangan_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Import from CSV
function importFromCSV(file) {
    const bookId = getActiveBook();
    if (!bookId) {
        alert("Pilih atau buat buku kas terlebih dahulu sebelum meng-import.");
        return;
    }
    
    if (!confirm("Peringatan: Meng-import data akan menimpa semua data transaksi di Buku Kas ini. Anda yakin?")) {
        return;
    }
    
    Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: function(results) {
            const data = results.data;
            
            // Validate basic structure (expected keys: id, date, type, category, amount, description)
            if (data.length > 0 && !('amount' in data[0] && 'type' in data[0])) {
                alert("Format CSV tidak valid. Pastikan ini adalah file dari hasil Export KeuanganKu.");
                return;
            }
            
            // Format data correctly before saving
            const formattedData = data.map(row => ({
                id: row.id || Date.now().toString() + Math.random().toString(36).substring(2, 5),
                date: row.date,
                type: row.type,
                category: row.category,
                amount: Number(row.amount) || 0,
                description: row.description || ''
            }));
            
            overwriteBookData(bookId, formattedData);
            alert("Data berhasil di-import!");
        },
        error: function(error) {
            alert("Gagal membaca file CSV: " + error.message);
        }
    });
}
