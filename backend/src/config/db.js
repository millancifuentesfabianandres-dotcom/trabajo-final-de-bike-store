const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,    // fechas como texto 'YYYY-MM-DD HH:MM:SS'
  decimalNumbers: true, // DECIMAL llega como número y no como texto
});

async function testConnection() {
  await pool.query('SELECT 1');
}

module.exports = { pool, testConnection };
