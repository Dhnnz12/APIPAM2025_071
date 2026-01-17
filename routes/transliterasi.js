const express = require('express');
const router = express.Router();
const db = require('../config/db'); // Asumsi koneksi database kamu

// Endpoint untuk mendapatkan aturan transliterasi
router.get('/aturan/:id_aksara', (req, res) => {
    const idAksara = req.params.id_aksara;
    
    // Query mengambil data dari tabel aturan_transliterasi
    const query = "SELECT * FROM aturan_transliterasi WHERE ID_Aksara = ?";
    
    db.query(query, [idAksara], (err, results) => {
        if (err) {
            return res.status(500).json({ 
                status: "Gagal", 
                pesan_kesalahan: err.message // Sesuai Kamus Data SRS
            });
        }
        
        // Mengembalikan hasil transliterasi (Teks_Aksara_Output)
        res.json(results); 
    });
});

module.exports = router;