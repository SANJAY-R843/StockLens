const express = require('express');
const cors = require('cors');
const http = require('http');
require('dotenv').config();

const db = require('./config/db');
const stocksRoutes = require('./routes/stocks.routes');
const DataIngestionService = require('./services/dataIngestion.service');
const WebSocketService = require('./services/websocket.service');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/stocks', stocksRoutes);

// ==================== STEP 1: HEALTH CHECK ====================
// GET /api/health - Confirms MySQL connectivity
app.get('/api/health', async (req, res) => {
    try {
        const dbHealth = await db.healthCheck();
        
        if (dbHealth.connected) {
            res.json({ 
                status: 'Backend is running and connected to MySQL',
                database: dbHealth.message,
                timestamp: new Date().toISOString()
            });
        } else {
            res.status(500).json({ 
                status: 'Backend is running but MySQL is not reachable',
                error: dbHealth.message,
                timestamp: new Date().toISOString()
            });
        }
    } catch (error) {
        res.status(500).json({ 
            status: 'Backend is running but MySQL connection failed',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// ==================== STEP 5: PERFORMANCE LOGS ====================
// GET /api/performance - Returns data from performance_logs
app.get('/api/performance', async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT * FROM performance_logs ORDER BY logged_at DESC LIMIT 100`
        );
        res.json(rows);
    } catch (error) {
        console.error('[API] Error fetching performance logs:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('[ERROR]', err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Start server and initialize services
server.listen(PORT, async () => {
    console.log(`[SERVER] Running on port ${PORT}`);
    console.log(`[SERVER] Health check: http://localhost:${PORT}/api/health`);
    
    // Initialize WebSocket service
    try {
        WebSocketService.initialize(server);
        console.log('[SERVER] WebSocket service initialized');
    } catch (error) {
        console.error('[SERVER] WebSocket initialization failed:', error.message);
    }
    
    // Start real-time data ingestion (STEP 4)
    try {
        await DataIngestionService.initialize();
        console.log('[SERVER] Data ingestion service initialized');
    } catch (error) {
        console.error('[SERVER] Data ingestion initialization failed:', error.message);
    }
});

module.exports = app;
