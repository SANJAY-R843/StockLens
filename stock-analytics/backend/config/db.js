const mysql = require('mysql2/promise');
require('dotenv').config();

// Create a connection pool for better performance and connection management
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'Sanjay2006!!',
    database: process.env.DB_NAME || 'stock_analytics',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 20,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

/**
 * Test database connectivity
 * @returns {Promise<boolean>} - true if connected, throws error otherwise
 */
const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        await connection.ping();
        console.log('[DB] MySQL connected successfully');
        connection.release();
        return true;
    } catch (error) {
        console.error('[DB] MySQL connection failed:', error.message);
        throw error;
    }
};

/**
 * Health check for database connectivity
 * @returns {Promise<{connected: boolean, message: string}>}
 */
const healthCheck = async () => {
    try {
        const connection = await pool.getConnection();
        await connection.query('SELECT 1');
        connection.release();
        return { connected: true, message: 'MySQL is reachable' };
    } catch (error) {
        return { connected: false, message: error.message };
    }
};

// Test connection on startup
testConnection().catch(err => {
    console.error('[DB] Initial connection test failed:', err.message);
});

module.exports = {
    pool,
    query: (...args) => pool.query(...args),
    execute: (...args) => pool.execute(...args),
    getConnection: () => pool.getConnection(),
    testConnection,
    healthCheck
};
