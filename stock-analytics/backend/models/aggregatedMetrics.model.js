const db = require('../config/db');

const AggregatedMetricsModel = {
    // Get metrics for a stock
    async getByStockId(stockId) {
        const [rows] = await db.query(
            `SELECT * FROM aggregated_metrics 
             WHERE stock_id = ? 
             ORDER BY window_end DESC`,
            [stockId]
        );
        return rows;
    },

    // Get latest metrics for a stock
    async getLatestByStockId(stockId) {
        const [rows] = await db.query(
            `SELECT * FROM aggregated_metrics 
             WHERE stock_id = ? 
             ORDER BY window_end DESC LIMIT 1`,
            [stockId]
        );
        return rows[0];
    },

    // Get metrics for all stocks
    async getAllLatest() {
        const [rows] = await db.query(
            `SELECT am.*, s.symbol, s.company_name, s.sector
             FROM aggregated_metrics am
             INNER JOIN stocks s ON am.stock_id = s.stock_id
             WHERE am.window_end = (
                 SELECT MAX(window_end) 
                 FROM aggregated_metrics 
                 WHERE stock_id = am.stock_id
             )
             ORDER BY s.symbol`
        );
        return rows;
    },

    // Create new metric entry
    async create(metricData) {
        const { stock_id, window_start, window_end, avg_price, min_price, max_price, total_volume, volatility } = metricData;
        const [result] = await db.query(
            `INSERT INTO aggregated_metrics 
             (stock_id, window_start, window_end, avg_price, min_price, max_price, total_volume, volatility) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [stock_id, window_start, window_end, avg_price, min_price, max_price, total_volume, volatility]
        );
        return { metric_id: result.insertId, ...metricData };
    },

    // Calculate and store metrics for a stock
    async calculateAndStore(stockId, windowStart, windowEnd) {
        // First, calculate the metrics from stock_prices
        const [metrics] = await db.query(
            `SELECT 
                AVG(price) as avg_price,
                MIN(price) as min_price,
                MAX(price) as max_price,
                SUM(volume) as total_volume,
                STDDEV(price) / AVG(price) as volatility
             FROM stock_prices
             WHERE stock_id = ? AND event_time BETWEEN ? AND ?`,
            [stockId, windowStart, windowEnd]
        );

        if (metrics[0].avg_price === null) {
            return null;
        }

        // Store the calculated metrics
        const metricData = {
            stock_id: stockId,
            window_start: windowStart,
            window_end: windowEnd,
            avg_price: metrics[0].avg_price,
            min_price: metrics[0].min_price,
            max_price: metrics[0].max_price,
            total_volume: metrics[0].total_volume,
            volatility: metrics[0].volatility
        };

        return this.create(metricData);
    },

    // Get metrics for a specific time range
    async getByTimeRange(stockId, startDate, endDate) {
        const [rows] = await db.query(
            `SELECT * FROM aggregated_metrics 
             WHERE stock_id = ? AND window_start >= ? AND window_end <= ?
             ORDER BY window_start ASC`,
            [stockId, startDate, endDate]
        );
        return rows;
    }
};

module.exports = AggregatedMetricsModel;
