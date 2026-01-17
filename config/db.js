const mysql = require('mysql2');
require('dotenv').config();

// Membuat pool koneksi agar tidak perlu buka-tutup koneksi setiap saat
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Cek apakah koneksi berhasil
db.getConnection((err, connection) => {
    if (err) {
        console.error('Koneksi database gagal: ', err.message);
    } else {
        console.log('Koneksi MySQL Berhasil Terhubung!');
        connection.release();
    }
});

module.exports = db.promise(); // Menggunakan promise agar bisa pakai async/await