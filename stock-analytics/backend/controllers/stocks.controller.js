/**
 * Stocks Controller
 * Handles all stock-related HTTP requests
 * 
 * STEP 5: Read APIs for Dashboard
 * STEP 6: Analytics & Performance APIs
 */

const StocksModel = require('../models/stocks.model');
const StockPricesModel = require('../models/stockPrices.model');
const PerformanceLogsModel = require('../models/performanceLogs.model');
const AnalyticsService = require('../services/analytics.service');

const StocksController = {
    // ==================== STEP 5: STOCKS APIs ====================
    
    /**
     * GET /api/stocks
     * Returns list of stocks from MySQL
     */
    async getAllStocks(req, res) {
        try {
            const stocks = await StocksModel.getAll();
            res.json({
                success: true,
                count: stocks.length,
                data: stocks
            });
        } catch (error) {
            console.error('[Controller] getAllStocks error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/stocks/:id
     * Get stock by ID
     */
    async getStockById(req, res) {
        try {
            const stock = await StocksModel.getById(req.params.id);
            if (!stock) {
                return res.status(404).json({ success: false, error: 'Stock not found' });
            }
            res.json({ success: true, data: stock });
        } catch (error) {
            console.error('[Controller] getStockById error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/stocks/symbol/:symbol
     * Get stock by symbol
     */
    async getStockBySymbol(req, res) {
        try {
            const stock = await StocksModel.getBySymbol(req.params.symbol);
            if (!stock) {
                return res.status(404).json({ success: false, error: 'Stock not found' });
            }
            res.json({ success: true, data: stock });
        } catch (error) {
            console.error('[Controller] getStockBySymbol error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * POST /api/stocks
     * Create a new stock
     */
    async createStock(req, res) {
        try {
            const { symbol, company_name, sector } = req.body;
            if (!symbol) {
                return res.status(400).json({ success: false, error: 'Symbol is required' });
            }
            const stock = await StocksModel.create({ symbol, company_name, sector });
            res.status(201).json({ success: true, data: stock });
        } catch (error) {
            console.error('[Controller] createStock error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // ==================== STEP 5: PRICES APIs ====================

    /**
     * GET /api/stocks/:id/prices
     * Returns ordered price history from stock_prices
     */
    async getPriceHistory(req, res) {
        try {
            const { id } = req.params;
            const { days = 30 } = req.query;
            const prices = await StockPricesModel.getPriceHistory(id, parseInt(days));
            res.json({
                success: true,
                stock_id: parseInt(id),
                period_days: parseInt(days),
                count: prices.length,
                data: prices
            });
        } catch (error) {
            console.error('[Controller] getPriceHistory error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/stocks/prices/latest
     * Get latest prices for all stocks
     */
    async getAllLatestPrices(req, res) {
        try {
            const prices = await StockPricesModel.getAllLatestPrices();
            res.json({
                success: true,
                count: prices.length,
                data: prices
            });
        } catch (error) {
            console.error('[Controller] getAllLatestPrices error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/stocks/:id/ohlc
     * Get OHLC data for charting
     */
    async getOHLCData(req, res) {
        try {
            const { id } = req.params;
            const { days = 30 } = req.query;
            const ohlc = await StockPricesModel.getDailyOHLC(id, parseInt(days));
            res.json({
                success: true,
                stock_id: parseInt(id),
                count: ohlc.length,
                data: ohlc
            });
        } catch (error) {
            console.error('[Controller] getOHLCData error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * POST /api/stocks/prices
     * Add a new price entry
     */
    async addPrice(req, res) {
        try {
            const price = await StockPricesModel.create(req.body);
            res.status(201).json({ success: true, data: price });
        } catch (error) {
            console.error('[Controller] addPrice error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // ==================== STEP 6: ANALYTICS APIs ====================

    /**
     * GET /api/stocks/:id/analytics
     * Get comprehensive analytics summary
     */
    async getAnalyticsSummary(req, res) {
        try {
            const { id } = req.params;
            const { days = 30 } = req.query;
            const analytics = await AnalyticsService.getAnalyticsSummary(id, parseInt(days));
            res.json({ success: true, data: analytics });
        } catch (error) {
            console.error('[Controller] getAnalyticsSummary error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/stocks/:id/analytics/average
     * Get average price
     */
    async getAveragePrice(req, res) {
        try {
            const { id } = req.params;
            const { days = 30 } = req.query;
            const result = await AnalyticsService.calculateAveragePrice(id, parseInt(days));
            res.json({ success: true, data: result });
        } catch (error) {
            console.error('[Controller] getAveragePrice error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/stocks/:id/analytics/minmax
     * Get min/max price
     */
    async getMinMaxPrice(req, res) {
        try {
            const { id } = req.params;
            const { days = 30 } = req.query;
            const result = await AnalyticsService.calculateMinMaxPrice(id, parseInt(days));
            res.json({ success: true, data: result });
        } catch (error) {
            console.error('[Controller] getMinMaxPrice error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/stocks/:id/analytics/moving-average
     * Get moving average using SQL window function
     */
    async getMovingAverage(req, res) {
        try {
            const { id } = req.params;
            const { window = 5, days = 30 } = req.query;
            const result = await AnalyticsService.calculateMovingAverage(id, parseInt(window), parseInt(days));
            res.json({ success: true, data: result });
        } catch (error) {
            console.error('[Controller] getMovingAverage error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/stocks/:id/analytics/volatility
     * Get volatility analysis
     */
    async getVolatility(req, res) {
        try {
            const { id } = req.params;
            const { days = 30 } = req.query;
            const result = await AnalyticsService.calculateVolatility(id, parseInt(days));
            res.json({ success: true, data: result });
        } catch (error) {
            console.error('[Controller] getVolatility error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/stocks/:id/analytics/trend
     * Get price trend analysis
     */
    async getTrend(req, res) {
        try {
            const { id } = req.params;
            const { days = 30 } = req.query;
            const result = await AnalyticsService.getPriceTrend(id, parseInt(days));
            res.json({ success: true, data: result });
        } catch (error) {
            console.error('[Controller] getTrend error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/stocks/:id/analytics/explain
     * Explain query execution plan (for optimization verification)
     */
    async explainQueryPlan(req, res) {
        try {
            const { id } = req.params;
            const result = await AnalyticsService.explainQueryPlan(id);
            res.json({ success: true, data: result });
        } catch (error) {
            console.error('[Controller] explainQueryPlan error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // ==================== PERFORMANCE APIs ====================

    /**
     * GET /api/stocks/performance/stats
     * Get performance statistics
     */
    async getPerformanceStats(req, res) {
        try {
            const stats = await AnalyticsService.getPerformanceStats();
            res.json({
                success: true,
                count: stats.length,
                data: stats
            });
        } catch (error) {
            console.error('[Controller] getPerformanceStats error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/stocks/performance/logs
     * Get performance logs
     */
    async getPerformanceLogs(req, res) {
        try {
            const { limit = 100 } = req.query;
            const logs = await PerformanceLogsModel.getAll(parseInt(limit));
            res.json({
                success: true,
                count: logs.length,
                data: logs
            });
        } catch (error) {
            console.error('[Controller] getPerformanceLogs error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    /**
     * GET /api/stocks/performance/index-comparison
     * Get index vs no-index comparison
     */
    async getIndexComparison(req, res) {
        try {
            const comparison = await PerformanceLogsModel.getIndexComparison();
            // Transform index_used to has_index boolean for frontend
            const transformedData = comparison.map(row => ({
                ...row,
                has_index: row.index_used === 1 || row.index_used === true
            }));
            res.json({
                success: true,
                count: transformedData.length,
                data: transformedData
            });
        } catch (error) {
            console.error('[Controller] getIndexComparison error:', error.message);
            res.status(500).json({ success: false, error: error.message });
        }
    }
};

module.exports = StocksController;
