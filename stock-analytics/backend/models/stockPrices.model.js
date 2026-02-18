const db = require('../config/db');

const StockPricesModel = {
    // Get prices for a stock within a time range
    async getByStockAndTimeRange(stockId, startTime, endTime) {
        const [rows] = await db.query(
            `SELECT * FROM stock_prices 
             WHERE stock_id = ? AND event_time BETWEEN ? AND ?
             ORDER BY event_time ASC`,
            [stockId, startTime, endTime]
        );
        return rows;
    },

    // Get latest price for a stock
    async getLatestPrice(stockId) {
        const [rows] = await db.query(
            `SELECT * FROM stock_prices 
             WHERE stock_id = ? 
             ORDER BY event_time DESC LIMIT 1`,
            [stockId]
        );
        return rows[0];
    },

    // Get latest prices for all stocks
    async getAllLatestPrices() {
        const [rows] = await db.query(
            `SELECT sp.*, s.symbol, s.company_name, s.sector
             FROM stock_prices sp
             INNER JOIN stocks s ON sp.stock_id = s.stock_id
             WHERE sp.event_time = (
                 SELECT MAX(event_time) 
                 FROM stock_prices 
                 WHERE stock_id = sp.stock_id
             )
             ORDER BY s.symbol`
        );
        return rows;
    },

    // Insert new price
    async create(priceData) {
        const { stock_id, price, volume, event_time } = priceData;
        const [result] = await db.query(
            'INSERT INTO stock_prices (stock_id, price, volume, event_time) VALUES (?, ?, ?, ?)',
            [stock_id, price, volume, event_time || new Date()]
        );
        return { price_id: result.insertId, ...priceData };
    },

    // Bulk insert prices
    async bulkCreate(pricesArray) {
        if (pricesArray.length === 0) return 0;
        const values = pricesArray.map(p => [p.stock_id, p.price, p.volume, p.event_time || new Date()]);
        const [result] = await db.query(
            'INSERT INTO stock_prices (stock_id, price, volume, event_time) VALUES ?',
            [values]
        );
        return result.affectedRows;
    },

    // STEP 5: Get price history for a stock (ordered)
    async getPriceHistory(stockId, days = 30) {
        const [rows] = await db.query(
            `SELECT price_id, stock_id, price, volume, event_time
             FROM stock_prices 
             WHERE stock_id = ? AND event_time >= DATE_SUB(NOW(), INTERVAL ? DAY)
             ORDER BY event_time ASC`,
            [stockId, days]
        );
        return rows;
    },

    // Get daily OHLC data
    async getDailyOHLC(stockId, days = 30) {
        const [rows] = await db.query(
            `SELECT 
                DATE(event_time) as date,
                (SELECT price FROM stock_prices sp2 
                 WHERE sp2.stock_id = sp.stock_id 
                 AND DATE(sp2.event_time) = DATE(sp.event_time)
                 ORDER BY sp2.event_time ASC LIMIT 1) as open,
                MAX(price) as high,
                MIN(price) as low,
                (SELECT price FROM stock_prices sp3 
                 WHERE sp3.stock_id = sp.stock_id 
                 AND DATE(sp3.event_time) = DATE(sp.event_time)
                 ORDER BY sp3.event_time DESC LIMIT 1) as close,
                SUM(volume) as volume
             FROM stock_prices sp
             WHERE stock_id = ? AND event_time >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY DATE(event_time)
             ORDER BY date ASC`,
            [stockId, days]
        );
        return rows;
    },

    // Get count of prices for a stock
    async getCountByStock(stockId) {
        const [rows] = await db.query(
            'SELECT COUNT(*) as count FROM stock_prices WHERE stock_id = ?',
            [stockId]
        );
        return rows[0].count;
    }
};

module.exports = StockPricesModel;
