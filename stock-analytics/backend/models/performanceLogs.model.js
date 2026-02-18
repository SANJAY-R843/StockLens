const db = require('../config/db');

const PerformanceLogsModel = {
    // STEP 5: Get all performance logs
    async getAll(limit = 100) {
        const [rows] = await db.query(
            `SELECT * FROM performance_logs 
             ORDER BY logged_at DESC 
             LIMIT ?`,
            [limit]
        );
        return rows;
    },

    // Get logs by query name
    async getByQueryName(queryName) {
        const [rows] = await db.query(
            `SELECT * FROM performance_logs 
             WHERE query_name = ? 
             ORDER BY logged_at DESC`,
            [queryName]
        );
        return rows;
    },

    // Log a query performance (STEP 6)
    async log(logData) {
        const { query_name, execution_time_ms, rows_scanned, index_used } = logData;
        const indexUsedBool = index_used === true || index_used === 1 || index_used === '1' ? 1 : 0;
        const [result] = await db.query(
            `INSERT INTO performance_logs 
             (query_name, execution_time_ms, rows_scanned, index_used) 
             VALUES (?, ?, ?, ?)`,
            [query_name, execution_time_ms, rows_scanned || 0, indexUsedBool]
        );
        return { log_id: result.insertId, ...logData };
    },

    // Get performance statistics by query name
    async getStatsByQueryName(queryName) {
        const [rows] = await db.query(
            `SELECT 
                query_name,
                COUNT(*) as execution_count,
                AVG(execution_time_ms) as avg_time_ms,
                MIN(execution_time_ms) as min_time_ms,
                MAX(execution_time_ms) as max_time_ms,
                AVG(rows_scanned) as avg_rows_scanned
             FROM performance_logs 
             WHERE query_name = ?
             GROUP BY query_name`,
            [queryName]
        );
        return rows[0];
    },

    // Get all performance statistics
    async getAllStats() {
        const [rows] = await db.query(
            `SELECT 
                query_name,
                COUNT(*) as execution_count,
                AVG(execution_time_ms) as avg_time_ms,
                MIN(execution_time_ms) as min_time_ms,
                MAX(execution_time_ms) as max_time_ms,
                AVG(rows_scanned) as avg_rows_scanned
             FROM performance_logs 
             GROUP BY query_name
             ORDER BY avg_time_ms DESC`
        );
        return rows;
    },

    // Compare indexed vs non-indexed performance
    async getIndexComparison() {
        const [rows] = await db.query(
            `SELECT 
                query_name,
                index_used,
                AVG(execution_time_ms) as avg_time_ms,
                AVG(rows_scanned) as avg_rows_scanned,
                COUNT(*) as execution_count
             FROM performance_logs 
             GROUP BY query_name, index_used
             ORDER BY query_name, index_used`
        );
        return rows;
    },

    // Clear old logs
    async clearOldLogs(daysToKeep = 30) {
        const [result] = await db.query(
            `DELETE FROM performance_logs 
             WHERE logged_at < DATE_SUB(NOW(), INTERVAL ? DAY)`,
            [daysToKeep]
        );
        return result.affectedRows;
    }
};

module.exports = PerformanceLogsModel;
