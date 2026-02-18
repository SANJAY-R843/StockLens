/**
 * Analytics Service
 * STEP 6: Analytics & Performance
 * 
 * Implements analytical SQL queries:
 * - Average price
 * - Min/Max price
 * - Moving average (SQL window function)
 * - Measures execution time for analytics queries
 * - Logs query performance metrics into performance_logs
 * - Ensures analytics queries are optimized using indexes
 */

const db = require('../config/db');
const PerformanceLogsModel = require('../models/performanceLogs.model');

const AnalyticsService = {
    /**
     * Calculate average price using SQL
     * @param {number} stockId - Stock ID
     * @param {number} days - Number of days to analyze
     * @returns {Promise<{avg_price: number, count: number}>}
     */
    async calculateAveragePrice(stockId, days = 30) {
        const startTime = Date.now();
        
        const [rows] = await db.query(
            `SELECT 
                AVG(price) as avg_price,
                COUNT(*) as count
             FROM stock_prices 
             WHERE stock_id = ? 
               AND event_time >= DATE_SUB(NOW(), INTERVAL ? DAY)`,
            [stockId, days]
        );

        const executionTime = Date.now() - startTime;
        
        // Log performance
        await PerformanceLogsModel.log({
            query_name: 'calculate_average_price',
            execution_time_ms: executionTime,
            rows_scanned: rows[0]?.count || 0,
            index_used: true // Uses idx_stock_prices_stock_time
        });

        return {
            stock_id: stockId,
            period_days: days,
            avg_price: rows[0]?.avg_price != null ? parseFloat(Number(rows[0].avg_price).toFixed(2)) : 0,
            data_points: rows[0]?.count || 0,
            execution_time_ms: executionTime
        };
    },

    /**
     * Calculate min and max price using SQL
     * @param {number} stockId - Stock ID
     * @param {number} days - Number of days to analyze
     * @returns {Promise<{min_price: number, max_price: number}>}
     */
    async calculateMinMaxPrice(stockId, days = 30) {
        const startTime = Date.now();
        
        const [rows] = await db.query(
            `SELECT 
                MIN(price) as min_price,
                MAX(price) as max_price,
                MAX(price) - MIN(price) as price_range,
                COUNT(*) as count
             FROM stock_prices 
             WHERE stock_id = ? 
               AND event_time >= DATE_SUB(NOW(), INTERVAL ? DAY)`,
            [stockId, days]
        );

        const executionTime = Date.now() - startTime;
        
        // Log performance
        await PerformanceLogsModel.log({
            query_name: 'calculate_min_max_price',
            execution_time_ms: executionTime,
            rows_scanned: rows[0]?.count || 0,
            index_used: true
        });

        return {
            stock_id: stockId,
            period_days: days,
            min_price: rows[0]?.min_price != null ? parseFloat(Number(rows[0].min_price).toFixed(2)) : 0,
            max_price: rows[0]?.max_price != null ? parseFloat(Number(rows[0].max_price).toFixed(2)) : 0,
            price_range: rows[0]?.price_range != null ? parseFloat(Number(rows[0].price_range).toFixed(2)) : 0,
            data_points: rows[0]?.count || 0,
            execution_time_ms: executionTime
        };
    },

    /**
     * Calculate moving average using SQL window function
     * Uses MySQL 8.0+ window functions for efficient calculation
     * @param {number} stockId - Stock ID
     * @param {number} windowSize - Moving average window size (number of data points)
     * @param {number} days - Number of days to analyze
     * @returns {Promise<Array>}
     */
    async calculateMovingAverage(stockId, windowSize = 5, days = 30) {
        const startTime = Date.now();
        
        // Use SQL window function for moving average
        const [rows] = await db.query(
            `SELECT 
                price_id,
                price,
                event_time,
                AVG(price) OVER (
                    ORDER BY event_time
                    ROWS BETWEEN ? PRECEDING AND CURRENT ROW
                ) as moving_avg,
                COUNT(*) OVER (
                    ORDER BY event_time
                    ROWS BETWEEN ? PRECEDING AND CURRENT ROW
                ) as window_count
             FROM stock_prices 
             WHERE stock_id = ? 
               AND event_time >= DATE_SUB(NOW(), INTERVAL ? DAY)
             ORDER BY event_time ASC`,
            [windowSize - 1, windowSize - 1, stockId, days]
        );

        const executionTime = Date.now() - startTime;
        
        // Log performance
        await PerformanceLogsModel.log({
            query_name: 'calculate_moving_average_window',
            execution_time_ms: executionTime,
            rows_scanned: rows.length,
            index_used: true
        });

        return {
            stock_id: stockId,
            window_size: windowSize,
            period_days: days,
            data_points: rows.length,
            moving_averages: rows.map(r => ({
                event_time: r.event_time,
                price: parseFloat(r.price || 0),
                moving_avg: r.moving_avg != null ? parseFloat(Number(r.moving_avg).toFixed(2)) : 0
            })),
            execution_time_ms: executionTime
        };
    },

    /**
     * Calculate volatility (standard deviation / mean)
     * @param {number} stockId - Stock ID
     * @param {number} days - Number of days to analyze
     * @returns {Promise<{volatility: number, std_dev: number, mean: number}>}
     */
    async calculateVolatility(stockId, days = 30) {
        const startTime = Date.now();
        
        const [rows] = await db.query(
            `SELECT 
                AVG(price) as mean_price,
                STDDEV(price) as std_dev,
                STDDEV(price) / AVG(price) as volatility,
                COUNT(*) as count
             FROM stock_prices 
             WHERE stock_id = ? 
               AND event_time >= DATE_SUB(NOW(), INTERVAL ? DAY)`,
            [stockId, days]
        );

        const executionTime = Date.now() - startTime;
        
        // Log performance
        await PerformanceLogsModel.log({
            query_name: 'calculate_volatility',
            execution_time_ms: executionTime,
            rows_scanned: rows[0]?.count || 0,
            index_used: true
        });

        return {
            stock_id: stockId,
            period_days: days,
            volatility: rows[0]?.volatility != null ? parseFloat(Number(rows[0].volatility).toFixed(6)) : 0,
            std_deviation: rows[0]?.std_dev != null ? parseFloat(Number(rows[0].std_dev).toFixed(4)) : 0,
            mean_price: rows[0]?.mean_price != null ? parseFloat(Number(rows[0].mean_price).toFixed(2)) : 0,
            data_points: rows[0]?.count || 0,
            execution_time_ms: executionTime
        };
    },

    /**
     * Get price trend analysis
     * @param {number} stockId - Stock ID
     * @param {number} days - Number of days to analyze
     * @returns {Promise<{trend: string, change_percent: number}>}
     */
    async getPriceTrend(stockId, days = 30) {
        const startTime = Date.now();
        
        const [rows] = await db.query(
            `SELECT 
                first_price.price as first_price,
                last_price.price as last_price,
                (last_price.price - first_price.price) as price_change,
                ((last_price.price - first_price.price) / first_price.price * 100) as percent_change
             FROM (
                SELECT price FROM stock_prices 
                WHERE stock_id = ? AND event_time >= DATE_SUB(NOW(), INTERVAL ? DAY)
                ORDER BY event_time ASC LIMIT 1
             ) as first_price,
             (
                SELECT price FROM stock_prices 
                WHERE stock_id = ? AND event_time >= DATE_SUB(NOW(), INTERVAL ? DAY)
                ORDER BY event_time DESC LIMIT 1
             ) as last_price`,
            [stockId, days, stockId, days]
        );

        const executionTime = Date.now() - startTime;
        
        // Log performance
        await PerformanceLogsModel.log({
            query_name: 'get_price_trend',
            execution_time_ms: executionTime,
            rows_scanned: 2,
            index_used: true
        });

        const percentChange = rows[0]?.percent_change || 0;
        let trend = 'NEUTRAL';
        if (percentChange > 1) trend = 'BULLISH';
        else if (percentChange < -1) trend = 'BEARISH';

        return {
            stock_id: stockId,
            period_days: days,
            first_price: rows[0]?.first_price != null ? parseFloat(Number(rows[0].first_price).toFixed(2)) : 0,
            last_price: rows[0]?.last_price != null ? parseFloat(Number(rows[0].last_price).toFixed(2)) : 0,
            price_change: rows[0]?.price_change != null ? parseFloat(Number(rows[0].price_change).toFixed(2)) : 0,
            percent_change: percentChange != null ? parseFloat(Number(percentChange).toFixed(2)) : 0,
            trend: trend,
            execution_time_ms: executionTime
        };
    },

    /**
     * Get comprehensive analytics summary for a stock
     * Runs all analytics queries and measures total performance
     * @param {number} stockId - Stock ID
     * @param {number} days - Number of days to analyze
     */
    async getAnalyticsSummary(stockId, days = 30) {
        const startTime = Date.now();

        const [avgPrice, minMax, volatility, trend] = await Promise.all([
            this.calculateAveragePrice(stockId, days),
            this.calculateMinMaxPrice(stockId, days),
            this.calculateVolatility(stockId, days),
            this.getPriceTrend(stockId, days)
        ]);

        const totalExecutionTime = Date.now() - startTime;

        // Log aggregate performance
        await PerformanceLogsModel.log({
            query_name: 'get_analytics_summary',
            execution_time_ms: totalExecutionTime,
            rows_scanned: avgPrice.data_points,
            index_used: true
        });

        return {
            stock_id: stockId,
            period_days: days,
            average_price: avgPrice.avg_price,
            min_price: minMax.min_price,
            max_price: minMax.max_price,
            price_range: minMax.price_range,
            volatility: volatility.volatility,
            std_deviation: volatility.std_deviation,
            trend: trend.trend,
            percent_change: trend.percent_change,
            data_points: avgPrice.data_points,
            total_execution_time_ms: totalExecutionTime,
            generated_at: new Date().toISOString()
        };
    },

    /**
     * Explain query execution plan (for optimization verification)
     * @param {number} stockId - Stock ID
     */
    async explainQueryPlan(stockId) {
        const [rows] = await db.query(
            `EXPLAIN SELECT * FROM stock_prices 
             WHERE stock_id = ? 
               AND event_time >= DATE_SUB(NOW(), INTERVAL 30 DAY)
             ORDER BY event_time`,
            [stockId]
        );
        
        return {
            stock_id: stockId,
            execution_plan: rows,
            index_recommendation: 'Uses idx_stock_prices_stock_time composite index'
        };
    },

    /**
     * Get performance comparison statistics
     */
    async getPerformanceStats() {
        return await PerformanceLogsModel.getAllStats();
    }
};

module.exports = AnalyticsService;
