const db = require('../config/db');

const StocksModel = {
    // Get all stocks
    async getAll() {
        const [rows] = await db.query('SELECT * FROM stocks ORDER BY symbol');
        return rows;
    },

    // Get stock by ID
    async getById(stockId) {
        const [rows] = await db.query('SELECT * FROM stocks WHERE stock_id = ?', [stockId]);
        return rows[0];
    },

    // Get stock by symbol
    async getBySymbol(symbol) {
        const [rows] = await db.query('SELECT * FROM stocks WHERE symbol = ?', [symbol.toUpperCase()]);
        return rows[0];
    },

    // Create new stock
    async create(stockData) {
        const { symbol, company_name, sector } = stockData;
        const [result] = await db.query(
            'INSERT INTO stocks (symbol, company_name, sector) VALUES (?, ?, ?)',
            [symbol.toUpperCase(), company_name, sector]
        );
        return { stock_id: result.insertId, ...stockData };
    },

    // Update stock
    async update(stockId, stockData) {
        const { symbol, company_name, sector } = stockData;
        await db.query(
            'UPDATE stocks SET symbol = ?, company_name = ?, sector = ? WHERE stock_id = ?',
            [symbol.toUpperCase(), company_name, sector, stockId]
        );
        return this.getById(stockId);
    },

    // Delete stock
    async delete(stockId) {
        const [result] = await db.query('DELETE FROM stocks WHERE stock_id = ?', [stockId]);
        return result.affectedRows > 0;
    },

    // Get stocks by sector
    async getBySector(sector) {
        const [rows] = await db.query('SELECT * FROM stocks WHERE sector = ?', [sector]);
        return rows;
    },

    // Get or create stock by symbol
    async getOrCreate(symbol, companyName = null, sector = null) {
        let stock = await this.getBySymbol(symbol);
        if (!stock) {
            stock = await this.create({
                symbol: symbol.toUpperCase(),
                company_name: companyName || symbol,
                sector: sector || 'Unknown'
            });
        }
        return stock;
    }
};

module.exports = StocksModel;
