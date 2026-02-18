/**
 * Data Ingestion Service
 * STEP 4: Real-Time Data Ingestion
 * 
 * Scheduled job that fetches real stock prices from API
 * and inserts them into the MySQL database.
 * 
 * Features:
 * - Runs every 10 seconds (configurable)
 * - Resolves stock_id from stocks table
 * - Atomic MySQL inserts with error handling
 * - Graceful API failure handling
 */

const db = require('../config/db');
const StockMarketApiService = require('./stockMarketApi.service');

const INGESTION_INTERVAL_MS = parseInt(process.env.INGESTION_INTERVAL_MS) || 10000; // Default: 10 seconds

let ingestionInterval = null;
let isRunning = false;

const DataIngestionService = {
    /**
     * Initialize the data ingestion service
     * Starts the scheduled job that fetches and stores stock prices
     */
    async initialize() {
        console.log('[Ingestion] Initializing data ingestion service...');
        
        // Check API status
        const apiStatus = StockMarketApiService.getApiStatus();
        if (!apiStatus.configured) {
            console.warn('[Ingestion] WARNING: No stock API keys configured. Using simulated data.');
            console.warn('[Ingestion] Set FINNHUB_API_KEY or ALPHA_VANTAGE_API_KEY in .env for real data.');
        } else {
            console.log('[Ingestion] API Status:', apiStatus);
        }

        // Run initial ingestion
        await this.runIngestionCycle();

        // Start scheduled ingestion
        this.startScheduledIngestion();
        
        console.log(`[Ingestion] Scheduled to run every ${INGESTION_INTERVAL_MS / 1000} seconds`);
    },

    /**
     * Start the scheduled ingestion job
     */
    startScheduledIngestion() {
        if (ingestionInterval) {
            clearInterval(ingestionInterval);
        }

        ingestionInterval = setInterval(async () => {
            await this.runIngestionCycle();
        }, INGESTION_INTERVAL_MS);
    },

    /**
     * Stop the scheduled ingestion job
     */
    stopScheduledIngestion() {
        if (ingestionInterval) {
            clearInterval(ingestionInterval);
            ingestionInterval = null;
            console.log('[Ingestion] Scheduled ingestion stopped');
        }
    },

    /**
     * Run a single ingestion cycle
     * Fetches prices for all tracked stocks and inserts into database
     */
    async runIngestionCycle() {
        if (isRunning) {
            console.log('[Ingestion] Skipping cycle - previous cycle still running');
            return;
        }

        isRunning = true;
        const startTime = Date.now();

        try {
            // Step 1: Get all tracked stocks from database
            const stocks = await this.getTrackedStocks();
            
            if (stocks.length === 0) {
                console.log('[Ingestion] No stocks to track');
                return;
            }

            console.log(`[Ingestion] Fetching prices for ${stocks.length} stocks...`);

            // Step 2: Fetch prices from API
            const symbols = stocks.map(s => s.symbol);
            const quotes = await StockMarketApiService.fetchMultipleStocks(symbols);

            if (quotes.length === 0) {
                console.warn('[Ingestion] No quotes received from API');
                return;
            }

            // Step 3: Insert prices into database (atomically)
            const insertedCount = await this.insertPrices(stocks, quotes);
            
            const executionTime = Date.now() - startTime;
            console.log(`[Ingestion] Inserted ${insertedCount} prices in ${executionTime}ms`);

            // Log performance
            await this.logPerformance('data_ingestion_cycle', executionTime, insertedCount);

        } catch (error) {
            console.error('[Ingestion] Cycle failed:', error.message);
        } finally {
            isRunning = false;
        }
    },

    /**
     * Get all tracked stocks from the database
     * @returns {Promise<Array<{stock_id: number, symbol: string}>>}
     */
    async getTrackedStocks() {
        try {
            const [rows] = await db.query('SELECT stock_id, symbol FROM stocks ORDER BY symbol');
            return rows;
        } catch (error) {
            console.error('[Ingestion] Failed to get tracked stocks:', error.message);
            return [];
        }
    },

    /**
     * Insert price data into the database
     * Uses atomic transaction for data integrity
     * @param {Array} stocks - Array of stock records
     * @param {Array} quotes - Array of price quotes
     * @returns {Promise<number>} - Number of prices inserted
     */
    async insertPrices(stocks, quotes) {
        const connection = await db.getConnection();
        let insertedCount = 0;

        try {
            await connection.beginTransaction();

            // Create a map of symbol to stock_id for quick lookup
            const stockMap = new Map(stocks.map(s => [s.symbol.toUpperCase(), s.stock_id]));

            for (const quote of quotes) {
                const stockId = stockMap.get(quote.symbol.toUpperCase());
                
                if (!stockId) {
                    console.warn(`[Ingestion] No stock_id found for symbol: ${quote.symbol}`);
                    continue;
                }

                await connection.execute(
                    `INSERT INTO stock_prices (stock_id, price, volume, event_time) 
                     VALUES (?, ?, ?, ?)`,
                    [stockId, quote.price, quote.volume, quote.timestamp]
                );
                
                insertedCount++;
            }

            await connection.commit();
            return insertedCount;

        } catch (error) {
            await connection.rollback();
            console.error('[Ingestion] Transaction failed, rolled back:', error.message);
            throw error;
        } finally {
            connection.release();
        }
    },

    /**
     * Log performance metrics
     * @param {string} queryName - Name of the operation
     * @param {number} executionTimeMs - Execution time in milliseconds
     * @param {number} rowsAffected - Number of rows affected
     */
    async logPerformance(queryName, executionTimeMs, rowsAffected) {
        try {
            await db.execute(
                `INSERT INTO performance_logs (query_name, execution_time_ms, rows_scanned, index_used) 
                 VALUES (?, ?, ?, ?)`,
                [queryName, executionTimeMs, rowsAffected, true]
            );
        } catch (error) {
            console.error('[Ingestion] Failed to log performance:', error.message);
        }
    },

    /**
     * Manually trigger an ingestion cycle (for testing)
     */
    async triggerManualIngestion() {
        console.log('[Ingestion] Manual ingestion triggered');
        await this.runIngestionCycle();
    },

    /**
     * Get ingestion service status
     */
    getStatus() {
        return {
            running: !!ingestionInterval,
            intervalMs: INGESTION_INTERVAL_MS,
            apiStatus: StockMarketApiService.getApiStatus()
        };
    }
};

module.exports = DataIngestionService;
