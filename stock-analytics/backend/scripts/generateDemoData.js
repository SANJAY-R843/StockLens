/**
 * ============================================================
 * DEMO DATA GENERATOR - FOR TESTING PURPOSES ONLY
 * ============================================================
 * 
 * This script generates MOCK stock price data for testing.
 * DO NOT use this data for any real trading or financial decisions.
 * All prices are randomly generated and have no relation to actual market data.
 * 
 * Usage: node scripts/generateDemoData.js
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'stock_analytics',
    port: process.env.DB_PORT || 3306
};

// Base prices for different sectors (for realistic-looking data)
const SECTOR_BASE_PRICES = {
    'Technology': { min: 100, max: 500 },
    'Healthcare': { min: 80, max: 400 },
    'Financial Services': { min: 50, max: 300 },
    'Consumer Discretionary': { min: 60, max: 350 },
    'Consumer Staples': { min: 40, max: 200 },
    'Energy': { min: 30, max: 150 },
    'Industrials': { min: 80, max: 350 },
    'Communication Services': { min: 50, max: 300 },
    'Real Estate': { min: 40, max: 200 },
    'Utilities': { min: 30, max: 120 },
    'Materials': { min: 50, max: 250 },
    'Automotive': { min: 100, max: 400 },
    'Consumer Cyclical': { min: 80, max: 350 }
};

// Default price range if sector not found
const DEFAULT_PRICE_RANGE = { min: 50, max: 300 };

/**
 * Generate a random base price based on sector
 * @param {string} sector - Stock sector
 * @returns {number} - Base price
 */
function getBasePrice(sector) {
    const range = SECTOR_BASE_PRICES[sector] || DEFAULT_PRICE_RANGE;
    return Math.random() * (range.max - range.min) + range.min;
}

/**
 * Generate mock prices for a single stock over 40 days
 * @param {number} stockId - Stock ID in database
 * @param {string} symbol - Stock symbol
 * @param {string} sector - Stock sector
 * @returns {Array} - Array of price objects
 */
function generateMockPrices(stockId, symbol, sector) {
    const prices = [];
    const basePrice = getBasePrice(sector);
    let currentPrice = basePrice;
    
    // Generate 40 days of data, starting from 40 days ago
    const today = new Date();
    
    for (let i = 39; i >= 0; i--) {
        // Calculate date (40 days ago to today)
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        
        // Random daily variation between -3% and +3%
        const variation = (Math.random() * 6 - 3) / 100;
        currentPrice = currentPrice * (1 + variation);
        
        // Ensure price doesn't go below $1
        currentPrice = Math.max(currentPrice, 1);
        
        // Generate random volume (between 1M and 50M)
        const volume = Math.floor(Math.random() * 49000000) + 1000000;
        
        prices.push({
            stock_id: stockId,
            symbol: symbol,
            price: parseFloat(currentPrice.toFixed(2)),
            volume: volume,
            event_time: date.toISOString().slice(0, 19).replace('T', ' ')
        });
    }
    
    return prices;
}

/**
 * Main function to generate and insert demo data
 */
async function main() {
    console.log('============================================================');
    console.log('  DEMO DATA GENERATOR - FOR TESTING PURPOSES ONLY');
    console.log('============================================================');
    console.log('');
    console.log('⚠️  WARNING: This generates MOCK data, not real market prices!');
    console.log('');
    
    let connection;
    
    try {
        // Connect to database
        console.log('[1/5] Connecting to MySQL database...');
        connection = await mysql.createConnection(dbConfig);
        console.log('      ✓ Connected successfully');
        
        // Fetch all stocks from database
        console.log('[2/5] Fetching stocks from database...');
        const [stocks] = await connection.query(
            'SELECT stock_id, symbol, sector FROM stocks ORDER BY symbol'
        );
        console.log(`      ✓ Found ${stocks.length} stocks`);
        
        if (stocks.length === 0) {
            console.log('      ⚠ No stocks found in database. Run add_stocks.sql first.');
            return;
        }
        
        // Clear existing price data (optional - comment out to keep existing data)
        console.log('[3/5] Clearing existing price data...');
        await connection.query('DELETE FROM stock_prices');
        console.log('      ✓ Cleared existing prices');
        
        // Generate and insert mock data
        console.log('[4/5] Generating mock price data for 40 days...');
        console.log('      This may take a moment...');
        
        let totalPrices = 0;
        let processedStocks = 0;
        
        // Start transaction
        await connection.beginTransaction();
        
        try {
            for (const stock of stocks) {
                // Generate mock prices for this stock
                const prices = generateMockPrices(stock.stock_id, stock.symbol, stock.sector);
                
                // Batch insert prices
                const values = prices.map(p => [
                    p.stock_id,
                    p.price,
                    p.volume,
                    p.event_time
                ]);
                
                await connection.query(
                    `INSERT INTO stock_prices (stock_id, price, volume, event_time) VALUES ?`,
                    [values]
                );
                
                totalPrices += prices.length;
                processedStocks++;
                
                // Progress indicator
                if (processedStocks % 50 === 0) {
                    console.log(`      Processing: ${processedStocks}/${stocks.length} stocks...`);
                }
            }
            
            // Commit transaction
            await connection.commit();
            console.log(`      ✓ Generated ${totalPrices} price records for ${processedStocks} stocks`);
            
        } catch (error) {
            // Rollback on error
            await connection.rollback();
            throw error;
        }
        
        // Generate aggregated metrics
        console.log('[5/5] Generating aggregated metrics...');
        await connection.query('DELETE FROM aggregated_metrics');
        
        await connection.query(`
            INSERT INTO aggregated_metrics (stock_id, window_start, window_end, avg_price, min_price, max_price, total_volume, volatility)
            SELECT 
                stock_id,
                MIN(event_time) as window_start,
                MAX(event_time) as window_end,
                AVG(price) as avg_price,
                MIN(price) as min_price,
                MAX(price) as max_price,
                SUM(volume) as total_volume,
                STDDEV(price) / AVG(price) as volatility
            FROM stock_prices
            GROUP BY stock_id
        `);
        console.log('      ✓ Aggregated metrics generated');
        
        console.log('');
        console.log('============================================================');
        console.log('  DEMO DATA GENERATION COMPLETE!');
        console.log('============================================================');
        console.log(`  Total Stocks: ${processedStocks}`);
        console.log(`  Total Price Records: ${totalPrices}`);
        console.log(`  Date Range: 40 days`);
        console.log('');
        console.log('  Restart your backend server to see the new data.');
        console.log('============================================================');
        
    } catch (error) {
        console.error('');
        console.error('❌ ERROR:', error.message);
        console.error('');
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

// Run the script
main();
