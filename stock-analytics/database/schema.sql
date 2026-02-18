-- =====================================================
-- Stock Analytics Database Schema
-- Real-Time Stock Analytics System
-- =====================================================

CREATE DATABASE IF NOT EXISTS stock_analytics;
USE stock_analytics;

-- Disable foreign key checks for clean drops
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- TABLE 1: stocks (MASTER TABLE)
-- Purpose: Stores basic stock info (static data)
-- =====================================================
DROP TABLE IF EXISTS performance_logs;
DROP TABLE IF EXISTS aggregated_metrics;
DROP TABLE IF EXISTS stock_prices;
DROP TABLE IF EXISTS prices;
DROP TABLE IF EXISTS stocks;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE stocks (
    stock_id INT AUTO_INCREMENT PRIMARY KEY,
    symbol VARCHAR(10) UNIQUE NOT NULL,
    company_name VARCHAR(100),
    sector VARCHAR(50)
) ENGINE=InnoDB;

-- =====================================================
-- TABLE 2: stock_prices (TIME-SERIES DATA)
-- Purpose: Stores every price update (high-frequency data)
-- Optimized for time-based queries with composite index
-- =====================================================
CREATE TABLE stock_prices (
    price_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    stock_id INT NOT NULL,
    price DECIMAL(10, 2),
    volume INT,
    event_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stock_id) REFERENCES stocks(stock_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================
-- TABLE 3: aggregated_metrics (ANALYTICS DATA)
-- Purpose: Stores pre-computed analytics for dashboards
-- =====================================================
CREATE TABLE aggregated_metrics (
    metric_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    stock_id INT NOT NULL,
    window_start TIMESTAMP,
    window_end TIMESTAMP,
    avg_price DECIMAL(10, 2),
    min_price DECIMAL(10, 2),
    max_price DECIMAL(10, 2),
    total_volume BIGINT,
    volatility DECIMAL(10, 6),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stock_id) REFERENCES stocks(stock_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================
-- TABLE 4: performance_logs (OPTIMIZATION TRACKING)
-- Purpose: Tracks query performance for optimization analysis
-- =====================================================
CREATE TABLE performance_logs (
    log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    query_name VARCHAR(100),
    execution_time_ms INT,
    rows_scanned INT,
    index_used BOOLEAN,
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================
-- INDEXES FOR OPTIMIZATION
-- =====================================================
-- Composite index on stock_prices for efficient time-range queries
CREATE INDEX idx_stock_prices_stock_time ON stock_prices(stock_id, event_time);

-- Index on performance_logs for query analysis
CREATE INDEX idx_performance_logs_query ON performance_logs(query_name);
CREATE INDEX idx_performance_logs_time ON performance_logs(logged_at);

-- =====================================================
-- SEED DATA: Initial stocks for tracking
-- =====================================================
INSERT INTO stocks (symbol, company_name, sector) VALUES 
('AAPL', 'Apple Inc.', 'Technology'),
('GOOGL', 'Alphabet Inc.', 'Technology'),
('MSFT', 'Microsoft Corporation', 'Technology'),
('AMZN', 'Amazon.com Inc.', 'Consumer Cyclical'),
('TSLA', 'Tesla Inc.', 'Automotive')
ON DUPLICATE KEY UPDATE company_name = VALUES(company_name), sector = VALUES(sector);
