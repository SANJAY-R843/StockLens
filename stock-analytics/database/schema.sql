-- =====================================================
-- Stock Analytics Database Schema
-- Real-Time Stock Analytics System
-- =====================================================
-- Normalization: Every table is in BCNF.
-- Functional Dependencies are enforced via PK, UNIQUE,
-- NOT NULL, and FK constraints. See NORMALIZATION_NOTES.md
-- for a full analysis.
-- =====================================================

CREATE DATABASE IF NOT EXISTS stock_analytics;
USE stock_analytics;

-- Disable foreign key checks for clean drops
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- TABLE 1: stocks (MASTER TABLE)
-- Purpose: Stores basic stock info (static data)
-- BCNF Key: stock_id (PK); symbol (candidate key, UNIQUE)
-- FDs: stock_id → symbol, company_name, sector
--      symbol  → stock_id, company_name, sector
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
    company_name VARCHAR(100) NOT NULL,
    sector VARCHAR(50) NOT NULL
) ENGINE=InnoDB;

-- =====================================================
-- TABLE 2: stock_prices (TIME-SERIES DATA)
-- Purpose: Stores every price update (high-frequency data)
-- BCNF Key: price_id (PK); (stock_id, event_time) candidate key
-- FDs: price_id → stock_id, price, volume, event_time
--      (stock_id, event_time) → price, volume
-- Constraints: NOT NULL on all business columns, FK RESTRICT
-- =====================================================
CREATE TABLE stock_prices (
    price_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    stock_id INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    volume INT NOT NULL,
    event_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_stock_prices_stock
        FOREIGN KEY (stock_id) REFERENCES stocks(stock_id)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =====================================================
-- TABLE 3: aggregated_metrics (ANALYTICS DATA)
-- Purpose: Stores pre-computed analytics for dashboards
-- BCNF Key: metric_id (PK); (stock_id, window_start, window_end) UNIQUE
-- FDs: metric_id → stock_id, window_start, window_end, avg_price, ...
--      (stock_id, window_start, window_end) → avg_price, min_price,
--          max_price, total_volume, volatility
-- Constraints: UNIQUE on (stock_id, window_start, window_end) to
--   prevent duplicate metric windows (insert anomaly prevention).
--   FK RESTRICT to prevent orphan metrics.
-- =====================================================
CREATE TABLE aggregated_metrics (
    metric_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    stock_id INT NOT NULL,
    window_start TIMESTAMP NOT NULL,
    window_end TIMESTAMP NOT NULL,
    avg_price DECIMAL(10, 2),
    min_price DECIMAL(10, 2),
    max_price DECIMAL(10, 2),
    total_volume BIGINT,
    volatility DECIMAL(10, 6),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_metrics_stock_window
        UNIQUE (stock_id, window_start, window_end),
    CONSTRAINT fk_aggregated_metrics_stock
        FOREIGN KEY (stock_id) REFERENCES stocks(stock_id)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =====================================================
-- TABLE 4: performance_logs (OPTIMIZATION TRACKING)
-- Purpose: Tracks query performance for optimization analysis
-- BCNF Key: log_id (PK)
-- FDs: log_id → query_name, execution_time_ms, rows_scanned,
--              index_used, action, table_name, record_id,
--              message, logged_at
-- =====================================================
CREATE TABLE performance_logs (
    log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    query_name VARCHAR(100) NOT NULL,
    execution_time_ms INT,
    rows_scanned INT,
    index_used BOOLEAN,
    action VARCHAR(50),
    table_name VARCHAR(64),
    record_id BIGINT,
    message VARCHAR(255),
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
