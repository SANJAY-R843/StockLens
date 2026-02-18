-- Stock Analytics Sample Data
-- Provides initial data for testing and development

USE stock_analytics;

-- =====================================================
-- Sample Stocks
-- =====================================================
INSERT INTO stocks (symbol, company_name, sector) VALUES
('AAPL', 'Apple Inc', 'Technology'),
('GOOGL', 'Alphabet Inc', 'Technology'),
('MSFT', 'Microsoft Corporation', 'Technology'),
('AMZN', 'Amazon.com Inc', 'Consumer Discretionary'),
('TSLA', 'Tesla Inc', 'Automotive'),
('JPM', 'JPMorgan Chase & Co', 'Financial Services'),
('JNJ', 'Johnson & Johnson', 'Healthcare'),
('V', 'Visa Inc', 'Financial Services'),
('PG', 'Procter & Gamble Co', 'Consumer Staples'),
('NVDA', 'NVIDIA Corporation', 'Technology');

-- =====================================================
-- Sample Stock Prices (Time-series data)
-- Generating price data for the last 7 days
-- =====================================================

-- Apple stock prices
INSERT INTO stock_prices (stock_id, price, volume, event_time) VALUES
(1, 178.50, 45000000, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(1, 179.25, 42000000, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(1, 177.80, 38000000, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(1, 180.15, 51000000, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(1, 181.90, 48000000, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(1, 183.25, 55000000, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(1, 182.60, 43000000, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(1, 184.10, 47000000, NOW());

-- Google stock prices
INSERT INTO stock_prices (stock_id, price, volume, event_time) VALUES
(2, 142.30, 25000000, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(2, 143.50, 23000000, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(2, 141.80, 28000000, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 144.20, 31000000, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(2, 145.75, 27000000, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(2, 146.90, 29000000, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 145.30, 24000000, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(2, 147.80, 26000000, NOW());

-- Microsoft stock prices
INSERT INTO stock_prices (stock_id, price, volume, event_time) VALUES
(3, 378.50, 22000000, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(3, 380.25, 20000000, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(3, 377.80, 24000000, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(3, 382.15, 26000000, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(3, 385.90, 23000000, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(3, 388.25, 28000000, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(3, 386.60, 21000000, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 390.10, 25000000, NOW());

-- Tesla stock prices
INSERT INTO stock_prices (stock_id, price, volume, event_time) VALUES
(5, 245.30, 95000000, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(5, 248.50, 88000000, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(5, 242.80, 102000000, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 251.20, 110000000, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(5, 255.75, 98000000, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(5, 260.90, 105000000, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(5, 258.30, 92000000, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(5, 262.80, 97000000, NOW());

-- NVIDIA stock prices
INSERT INTO stock_prices (stock_id, price, volume, event_time) VALUES
(10, 485.30, 45000000, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(10, 492.50, 48000000, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(10, 488.80, 52000000, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(10, 498.20, 55000000, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(10, 505.75, 51000000, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(10, 512.90, 58000000, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(10, 508.30, 49000000, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(10, 515.80, 53000000, NOW());

-- =====================================================
-- Sample Aggregated Metrics
-- =====================================================
INSERT INTO aggregated_metrics (stock_id, window_start, window_end, avg_price, min_price, max_price, total_volume, volatility) VALUES
(1, DATE_SUB(NOW(), INTERVAL 7 DAY), NOW(), 180.94, 177.80, 184.10, 369000000, 0.0215),
(2, DATE_SUB(NOW(), INTERVAL 7 DAY), NOW(), 144.69, 141.80, 147.80, 213000000, 0.0186),
(3, DATE_SUB(NOW(), INTERVAL 7 DAY), NOW(), 383.69, 377.80, 390.10, 189000000, 0.0142),
(5, DATE_SUB(NOW(), INTERVAL 7 DAY), NOW(), 253.19, 242.80, 262.80, 787000000, 0.0345),
(10, DATE_SUB(NOW(), INTERVAL 7 DAY), NOW(), 500.94, 485.30, 515.80, 411000000, 0.0278);

-- =====================================================
-- Sample Performance Logs
-- =====================================================
INSERT INTO performance_logs (query_name, execution_time_ms, rows_scanned, index_used) VALUES
('get_stock_prices_by_range', 45, 1000, 'idx_stock_prices_stock_time'),
('get_stock_prices_by_range', 320, 1000, NULL),
('calculate_daily_metrics', 78, 5000, 'idx_stock_prices_analytics'),
('get_aggregated_metrics', 12, 50, 'idx_aggregated_metrics_stock_window'),
('get_all_stocks', 5, 10, 'PRIMARY');
