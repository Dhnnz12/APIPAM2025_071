const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// ENDPOINT REGISTER
router.post('/register', async (req, res) => {
    const { username, email, password } = req.body;

    try {
        // 1. Cek apakah username sudah ada (Sesuai SRS: Username harus unik) [cite: 249]
        const [existingUser] = await db.execute('SELECT * FROM pengguna WHERE username = ?', [username]);
        if (existingUser.length > 0) {
            return res.status(400).json({ message: 'Username sudah digunakan' });
        }

        // 2. Hash Password untuk keamanan [cite: 249]
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Simpan ke Database
        await db.execute(
            'INSERT INTO pengguna (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );

        res.status(201).json({ message: 'Registrasi berhasil!' });
    } catch (error) {
        res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
    }
});

// ENDPOINT LOGIN
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        // 1. Cari pengguna berdasarkan username
        const [users] = await db.execute('SELECT * FROM pengguna WHERE username = ?', [username]);
        if (users.length === 0) {
            return res.status(400).json({ message: 'Username atau password salah' });
        }

        const user = users[0];

        // 2. Cek Password menggunakan bcrypt
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ message: 'Username atau password salah' });
        }

        // 3. Buat JWT Token (Berlaku 1 hari)
        const token = jwt.sign(
            { id: user.id_pengguna, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            message: 'Login berhasil!',
            token: token,
            user: {
                id: user.id_pengguna,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
    }
});
 // ENDPOINT GANTI KATA SANDI
router.put('/change-password', async (req, res) => {
    const { id_pengguna, oldPassword, newPassword } = req.body;

    try {
        // 1. Cari pengguna berdasarkan ID
        const [users] = await db.execute('SELECT * FROM pengguna WHERE id_pengguna = ?', [id_pengguna]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'Pengguna tidak ditemukan' });
        }

        const user = users[0];

        // 2. Verifikasi kata sandi lama
        const isMatch = await bcrypt.compare(oldPassword, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ message: 'Kata sandi lama salah' });
        }

        // 3. Hash kata sandi baru
        const salt = await bcrypt.genSalt(10);
        const hashedNewPassword = await bcrypt.hash(newPassword, salt);

        // 4. Update di Database
        await db.execute(
            'UPDATE pengguna SET password_hash = ? WHERE id_pengguna = ?', 
            [hashedNewPassword, id_pengguna]
        );

        res.status(200).json({ message: 'Kata sandi berhasil diperbarui!' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
    }
});

module.exports = router;