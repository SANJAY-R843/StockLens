const express = require('express');
const router = express.Router();
const StocksController = require('../controllers/stocks.controller');

// ==================== STEP 5: READ APIs FOR DASHBOARD ====================

// 1) GET /api/stocks - Returns list of stocks from MySQL
router.get('/', StocksController.getAllStocks);

// 2) GET /api/stocks/:id/prices - Returns ordered price history
router.get('/:id/prices', StocksController.getPriceHistory);

// Additional stock routes
router.get('/symbol/:symbol', StocksController.getStockBySymbol);
router.get('/:id', StocksController.getStockById);
router.post('/', StocksController.createStock);

// ==================== PRICES ROUTES ====================
router.get('/prices/latest', StocksController.getAllLatestPrices);
router.get('/:id/ohlc', StocksController.getOHLCData);
router.post('/prices', StocksController.addPrice);

// ==================== STEP 6: ANALYTICS ROUTES ====================
router.get('/:id/analytics', StocksController.getAnalyticsSummary);
router.get('/:id/analytics/average', StocksController.getAveragePrice);
router.get('/:id/analytics/minmax', StocksController.getMinMaxPrice);
router.get('/:id/analytics/moving-average', StocksController.getMovingAverage);
router.get('/:id/analytics/volatility', StocksController.getVolatility);
router.get('/:id/analytics/trend', StocksController.getTrend);
router.get('/:id/analytics/explain', StocksController.explainQueryPlan);

// ==================== PERFORMANCE ROUTES ====================
router.get('/performance/stats', StocksController.getPerformanceStats);
router.get('/performance/logs', StocksController.getPerformanceLogs);
router.get('/performance/index-comparison', StocksController.getIndexComparison);

module.exports = router;
