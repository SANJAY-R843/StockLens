import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// ==================== STOCKS API ====================
export const stocksAPI = {
    getAll: () => api.get('/stocks'),
    getById: (id) => api.get(`/stocks/${id}`),
    getBySymbol: (symbol) => api.get(`/stocks/symbol/${symbol}`),
    create: (data) => api.post('/stocks', data)
};

// ==================== PRICES API ====================
export const pricesAPI = {
    getAllLatest: () => api.get('/stocks/prices/latest'),
    getHistory: (stockId, days = 30) => api.get(`/stocks/${stockId}/prices?days=${days}`),
    getOHLC: (stockId, days = 30) => api.get(`/stocks/${stockId}/ohlc?days=${days}`),
    add: (data) => api.post('/stocks/prices', data)
};

// ==================== ANALYTICS API ====================
export const analyticsAPI = {
    getAllMetrics: () => api.get('/stocks/metrics/all'),
    getStockMetrics: (stockId) => api.get(`/stocks/${stockId}/analytics`),
    getMovingAverage: (stockId, days = 7) => api.get(`/stocks/${stockId}/analytics/moving-average?days=${days}`),
    getVolatility: (stockId, days = 30) => api.get(`/stocks/${stockId}/analytics/volatility?days=${days}`),
    getTrend: (stockId, days = 30) => api.get(`/stocks/${stockId}/analytics/trend?days=${days}`),
    getReport: (stockId, days = 30) => api.get(`/stocks/${stockId}/analytics?days=${days}`),
    refreshMetrics: (stockId) => api.post(`/stocks/${stockId}/refresh-metrics`)
};

// ==================== PERFORMANCE API ====================
export const performanceAPI = {
    getLogs: (limit = 100) => api.get(`/stocks/performance/logs?limit=${limit}`),
    getStats: () => api.get('/stocks/performance/stats'),
    getIndexComparison: () => api.get('/stocks/performance/index-comparison')
};

// Health check
export const healthCheck = () => api.get('/health');

export default api;
