-- Stock Analytics Database Indexes
-- Optimizes time-based queries for stock analytics

USE stock_analytics;

-- =====================================================
-- INDEXES FOR stock_prices TABLE
-- Critical for time-series query performance
-- =====================================================

-- Index on stock_id for filtering by specific stock
CREATE INDEX idx_stock_prices_stock_id ON stock_prices(stock_id);

-- Index on event_time for time-range queries
CREATE INDEX idx_stock_prices_event_time ON stock_prices(event_time);

-- Composite index for stock + time queries (most common pattern)
CREATE INDEX idx_stock_prices_stock_time ON stock_prices(stock_id, event_time);

-- Covering index for common analytics queries
CREATE INDEX idx_stock_prices_analytics ON stock_prices(stock_id, event_time, price, volume);

-- =====================================================
-- INDEXES FOR aggregated_metrics TABLE
-- Optimizes dashboard and trend queries
-- =====================================================

-- Index on stock_id for filtering
CREATE INDEX idx_aggregated_metrics_stock_id ON aggregated_metrics(stock_id);

-- Index on window times for time-range queries
CREATE INDEX idx_aggregated_metrics_window ON aggregated_metrics(window_start, window_end);

-- Composite index for stock + time window queries
CREATE INDEX idx_aggregated_metrics_stock_window ON aggregated_metrics(stock_id, window_start, window_end);

-- =====================================================
-- INDEXES FOR performance_logs TABLE
-- Helps analyze query patterns
-- =====================================================

-- Index on logged_at for recent logs
CREATE INDEX idx_performance_logs_logged_at ON performance_logs(logged_at);

-- Index on query_name for filtering by query type
CREATE INDEX idx_performance_logs_query_name ON performance_logs(query_name);

-- =====================================================
-- INDEXES FOR stocks TABLE
-- Quick lookups by symbol
-- =====================================================

-- Index on symbol (already UNIQUE, but explicit for clarity)
CREATE INDEX idx_stocks_symbol ON stocks(symbol);

-- Index on sector for sector-based queries
CREATE INDEX idx_stocks_sector ON stocks(sector);
