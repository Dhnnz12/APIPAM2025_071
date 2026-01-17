const express = require('express');
const app = express();
const authRoutes = require('./routes/auth'); // Import route auth
require('dotenv').config();
const db = require('./config/db');
app.use(express.json());

// Gunakan route auth dengan prefix /api/auth
app.use('/api/auth', authRoutes);

// Endpoint untuk mendapatkan semua data aksara
app.get('/api/aksara', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM data_aksara');
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data' });
    }
});


app.post('/aksara', (req, res) => {
    const { nama, deskripsi, asal_daerah, gambar_url } = req.body;
    const query = "INSERT INTO data_aksara (nama, deskripsi, asal_daerah, gambar_url) VALUES (?, ?, ?, ?)";
    
    db.query(query, [nama, deskripsi, asal_daerah, gambar_url], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Gagal" }); // Jangan biarkan tanpa respon
        }
        res.status(200).json({ message: "Berhasil" }); // Respon ini penting untuk Android
    });
});
// Update Data
app.put('/aksara/:id', (req, res) => {
    const id = req.params.id;
    const { nama, deskripsi, asal_daerah, gambar_url } = req.body;
    const query = "UPDATE data_aksara SET nama = ?, deskripsi = ?, asal_daerah = ?, gambar_url = ? WHERE id = ?";
    
    db.query(query, [nama, deskripsi, asal_daerah, gambar_url, id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.status(200).json({ message: "Data berhasil diperbarui" });
    });
});

app.get('/api/aksara/:id', async (req, res) => {
    const aksaraId = req.params.id;
    console.log(">>> Request masuk untuk ID:", aksaraId);

    try {
        // Pastikan nama tabel 'data_aksara' sudah benar di database
        const [rows] = await db.execute('SELECT * FROM data_aksara WHERE id = ?', [aksaraId]);

        if (rows.length > 0) {
            console.log(">>> Data ditemukan:", rows[0].nama);
            res.json(rows[0]); // Kirim objek tunggal {} bukan array [{}]
        } else {
            console.log(">>> Data tidak ditemukan di DB");
            res.status(404).json({ message: 'Aksara tidak ditemukan' });
        }
    } catch (error) {
        // ERROR 500 biasanya terpancing di sini
        console.error(">>> ERROR SQL:", error.message);
        res.status(500).json({ error: "Terjadi kesalahan pada server" });
    }
});
app.delete('/aksara/:id', (req, res) => {
    const id = req.params.id; // Harus ambil dari params
    db.query("DELETE FROM data_aksara WHERE id = ?", [id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.status(200).send("Berhasil");
    });
});
// --- CRUD PANDUAN PENULISAN (FIXED UNTUK ANDROID) ---

// --- FIX: Ambil panduan berdasarkan ID Aksara ---
app.get('/api/panduan/:id_aksara', async (req, res) => {
    const idAksara = req.params.id_aksara;
    console.log(`>>> Request masuk untuk ID Aksara: ${idAksara}`);

    // Gunakan try-catch agar jika error, server tetap memberikan respon (tidak gantung)
    try {
        // Gunakan [rows] jika Anda menggunakan mysql2/promise
        // Jika Anda menggunakan mysql biasa, hapus "await" dan gunakan callback
        const [rows] = await db.execute(
            "SELECT ID_Panduan, ID_Aksara, Karakter_Target, File_Animasi, Urutan_Langkah FROM panduan_penulisan WHERE ID_Aksara = ?", 
            [idAksara]
        );

        console.log(`>>> Berhasil mengambil ${rows.length} data`);
        res.status(200).json(rows); // Kirim data ke browser/Android
    } catch (error) {
        console.error("!!! ERROR DATABASE:", error.message);
        res.status(500).json({ message: "Terjadi kesalahan database", error: error.message });
    }
});

// --- FIX: Tambah Panduan ---
app.post('/api/panduan', async (req, res) => {
    const { ID_Aksara, Karakter_Target, File_Animasi, Urutan_Langkah } = req.body;
    try {
        await db.execute(
            "INSERT INTO panduan_penulisan (ID_Aksara, Karakter_Target, File_Animasi, Urutan_Langkah) VALUES (?, ?, ?, ?)",
            [ID_Aksara, Karakter_Target, File_Animasi, Urutan_Langkah]
        );
        res.status(201).json({ message: "Berhasil ditambahkan" });
    } catch (error) {
        console.error("!!! ERROR INSERT:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// --- FIX: Hapus Panduan ---
app.delete('/api/panduan/:id', async (req, res) => {
    const id = req.params.id;
    try {
        await db.execute("DELETE FROM panduan_penulisan WHERE ID_Panduan = ?", [id]);
        res.status(200).json({ message: "Berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// 3. PUT Update Panduan
app.put('/api/panduan/:id', (req, res) => {
    const id = req.params.id;
    const { Karakter_Target, File_Animasi, Urutan_Langkah } = req.body;
    const query = "UPDATE panduan_penulisan SET Karakter_Target = ?, File_Animasi = ?, Urutan_Langkah = ? WHERE ID_Panduan = ?";
    
    db.query(query, [Karakter_Target, File_Animasi, Urutan_Langkah, id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json({ message: "Berhasil" });
    });
});


app.get('/', (req, res) => {
    res.send('Server Nusantara Aksara Berjalan!');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});