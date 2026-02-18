import { useState, useEffect, useCallback } from 'react';
import { stocksAPI, pricesAPI, analyticsAPI } from '../services/api';

export const useStockData = (selectedStockId = null, refreshInterval = null) => {
    const [stocks, setStocks] = useState([]);
    const [latestPrices, setLatestPrices] = useState([]);
    const [priceHistory, setPriceHistory] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch all stocks
    const fetchStocks = useCallback(async () => {
        try {
            console.log('[useStockData] Fetching stocks...');
            const response = await stocksAPI.getAll();
            console.log('[useStockData] Stocks response:', response.data);
            const stocksData = response.data?.data || [];
            console.log('[useStockData] Stocks count:', stocksData.length);
            setStocks(stocksData);
        } catch (err) {
            console.error('[useStockData] Fetch stocks error:', err);
            setError(err.message);
        }
    }, []);

    // Fetch latest prices for all stocks
    const fetchLatestPrices = useCallback(async () => {
        try {
            console.log('[useStockData] Fetching latest prices...');
            const response = await pricesAPI.getAllLatest();
            console.log('[useStockData] Prices response:', response.data);
            const pricesData = response.data?.data || [];
            console.log('[useStockData] Prices count:', pricesData.length);
            setLatestPrices(pricesData);
        } catch (err) {
            console.error('[useStockData] Fetch prices error:', err);
            setError(err.message);
        }
    }, []);

    // Fetch price history for selected stock
    const fetchPriceHistory = useCallback(async (stockId, days = 30) => {
        if (!stockId) return;
        try {
            const response = await pricesAPI.getHistory(stockId, days);
            setPriceHistory(response.data?.data || []);
        } catch (err) {
            setError(err.message);
        }
    }, []);

    // Fetch analytics for selected stock
    const fetchAnalytics = useCallback(async (stockId, days = 30) => {
        if (!stockId) return;
        try {
            const response = await analyticsAPI.getReport(stockId, days);
            setAnalytics(response.data?.data || null);
        } catch (err) {
            setError(err.message);
        }
    }, []);

    // Initial data fetch
    useEffect(() => {
        const loadInitialData = async () => {
            setLoading(true);
            await Promise.all([fetchStocks(), fetchLatestPrices()]);
            setLoading(false);
        };
        loadInitialData();
    }, [fetchStocks, fetchLatestPrices]);

    // Fetch data for selected stock
    useEffect(() => {
        if (selectedStockId) {
            fetchPriceHistory(selectedStockId);
            fetchAnalytics(selectedStockId);
        }
    }, [selectedStockId, fetchPriceHistory, fetchAnalytics]);

    // Auto-refresh if interval is set
    useEffect(() => {
        if (!refreshInterval) return;

        const interval = setInterval(() => {
            fetchLatestPrices();
            if (selectedStockId) {
                fetchPriceHistory(selectedStockId);
                fetchAnalytics(selectedStockId);
            }
        }, refreshInterval);

        return () => clearInterval(interval);
    }, [refreshInterval, selectedStockId, fetchLatestPrices, fetchPriceHistory, fetchAnalytics]);

    // Refresh data manually
    const refresh = useCallback(async () => {
        setLoading(true);
        await Promise.all([fetchStocks(), fetchLatestPrices()]);
        if (selectedStockId) {
            await Promise.all([
                fetchPriceHistory(selectedStockId),
                fetchAnalytics(selectedStockId)
            ]);
        }
        setLoading(false);
    }, [selectedStockId, fetchStocks, fetchLatestPrices, fetchPriceHistory, fetchAnalytics]);

    return {
        stocks,
        latestPrices,
        priceHistory,
        analytics,
        loading,
        error,
        refresh,
        fetchPriceHistory,
        fetchAnalytics
    };
};

export default useStockData;
