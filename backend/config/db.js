/**
 * =========================================
 * Database Configuration Module
 * File: config/db.js
 * Purpose: MySQL connection pool setup
 * =========================================
 */

const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

/**
 * Create MySQL connection pool
 * Uses promise-based API for async/await support
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelayMs: 0,
});

/**
 * Test database connection
 */
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    console.log('✓ MySQL Database Connected Successfully');
    return true;
  } catch (error) {
    console.error('✗ Database Connection Failed:', error.message);
    return false;
  }
};

module.exports = {
  pool,
  testConnection,
};
