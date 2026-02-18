import React, { useState, useEffect, useRef } from 'react';
import StockSelector from '../components/StockSelector';
import StockChart from '../components/StockChart';
import AnalyticsPanel from '../components/AnalyticsPanel';
import PerformancePanel from '../components/PerformancePanel';
import useStockData from '../hooks/useStockData';

const styles = {
    container: {
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '20px'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px',
        paddingBottom: '20px',
        borderBottom: '1px solid #1a1a2e'
    },
    title: {
        fontSize: '28px',
        fontWeight: 'bold',
        color: '#00d9ff'
    },
    subtitle: {
        fontSize: '14px',
        color: '#666',
        marginTop: '4px'
    },
    refreshBtn: {
        padding: '10px 20px',
        backgroundColor: '#0f3460',
        color: '#00d9ff',
        border: '1px solid #00d9ff',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '14px',
        transition: 'all 0.2s'
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: '20px'
    },
    sidebar: {
        minWidth: '300px'
    },
    mainContent: {
        flex: 1
    },
    latestPrices: {
        backgroundColor: '#1a1a2e',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px'
    },
    pricesTitle: {
        fontSize: '16px',
        fontWeight: 'bold',
        marginBottom: '16px',
        color: '#e0e0e0'
    },
    priceItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px',
        backgroundColor: '#16213e',
        borderRadius: '8px',
        marginBottom: '8px',
        cursor: 'pointer',
        transition: 'all 0.2s'
    },
    priceSymbol: {
        fontWeight: 'bold',
        color: '#00d9ff'
    },
    priceValue: {
        fontSize: '16px',
        fontWeight: 'bold'
    },
    priceChange: {
        fontSize: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        marginTop: '2px'
    },
    positive: {
        color: '#00ff88'
    },
    negative: {
        color: '#ff4444'
    },
    loading: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '200px',
        color: '#666'
    },
    error: {
        backgroundColor: 'rgba(255, 68, 68, 0.1)',
        border: '1px solid #ff4444',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '20px',
        color: '#ff4444'
    },
    liveIndicator: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '12px',
        color: '#00ff88',
        marginLeft: '12px'
    },
    liveDot: {
        width: '8px',
        height: '8px',
        backgroundColor: '#00ff88',
        borderRadius: '50%',
        animation: 'pulse 1.5s ease-in-out infinite'
    },
    flashGreen: {
        animation: 'flashGreen 0.5s ease-out'
    },
    flashRed: {
        animation: 'flashRed 0.5s ease-out'
    }
};

const Dashboard = () => {
    const [selectedStock, setSelectedStock] = useState(null);
    const [livePrices, setLivePrices] = useState({});
    const [priceChanges, setPriceChanges] = useState({});
    const [priceMomentum, setPriceMomentum] = useState({});
    const [displayStartIndex, setDisplayStartIndex] = useState(0);
    const basePricesRef = useRef({});
    
    const {
        stocks,
        latestPrices,
        priceHistory,
        analytics,
        loading,
        error,
        refresh
    } = useStockData(selectedStock?.stock_id);

    // Initialize live prices and momentum from API data
    useEffect(() => {
        if (latestPrices.length > 0) {
            const initialPrices = {};
            const initialChanges = {};
            const initialMomentum = {};
            
            latestPrices.forEach(price => {
                const basePrice = parseFloat(price.price);
                initialPrices[price.stock_id] = basePrice;
                initialChanges[price.stock_id] = { 
                    change: 0, 
                    percent: 0, 
                    direction: 'up',
                    dayChange: (Math.random() - 0.3) * 2 // Bias towards positive
                };
                // Initialize momentum - tends to continue in same direction
                initialMomentum[price.stock_id] = {
                    trend: Math.random() > 0.4 ? 1 : -1, // 60% chance of uptrend
                    strength: 0.3 + Math.random() * 0.7, // How strong the trend is
                    trendDuration: Math.floor(Math.random() * 20) + 10, // How long trend lasts
                    ticksInTrend: 0
                };
            });
            
            setLivePrices(initialPrices);
            setPriceChanges(initialChanges);
            setPriceMomentum(initialMomentum);
            basePricesRef.current = { ...initialPrices };
        }
    }, [latestPrices]);

    // Rotate through stocks every 3 seconds
    useEffect(() => {
        if (latestPrices.length === 0) return;
        
        const rotateInterval = setInterval(() => {
            setDisplayStartIndex(prev => {
                const next = prev + 10;
                return next >= latestPrices.length ? 0 : next;
            });
        }, 3000);
        
        return () => clearInterval(rotateInterval);
    }, [latestPrices.length]);

    // Realistic price simulation - gradual movements with trends
    useEffect(() => {
        if (Object.keys(livePrices).length === 0) return;

        const interval = setInterval(() => {
            setLivePrices(prev => {
                const newPrices = { ...prev };
                const newChanges = { ...priceChanges };
                const newMomentum = { ...priceMomentum };
                
                Object.keys(newPrices).forEach(stockId => {
                    const currentPrice = newPrices[stockId];
                    const basePrice = basePricesRef.current[stockId] || currentPrice;
                    let momentum = newMomentum[stockId] || { trend: 1, strength: 0.5, trendDuration: 15, ticksInTrend: 0 };
                    
                    // Increment ticks in current trend
                    momentum.ticksInTrend++;
                    
                    // Maybe reverse trend after duration expires (with some randomness)
                    if (momentum.ticksInTrend >= momentum.trendDuration) {
                        if (Math.random() > 0.7) { // 30% chance to reverse
                            momentum.trend *= -1;
                            momentum.trendDuration = Math.floor(Math.random() * 20) + 10;
                            momentum.ticksInTrend = 0;
                            momentum.strength = 0.3 + Math.random() * 0.7;
                        }
                    }
                    
                    // Small fluctuation with trend bias
                    // Base fluctuation is tiny (0.01% to 0.05%)
                    const baseFluctuation = currentPrice * 0.0003;
                    const trendBias = momentum.trend * momentum.strength * baseFluctuation;
                    const noise = (Math.random() - 0.5) * baseFluctuation * 0.5;
                    const fluctuation = trendBias + noise;
                    
                    // Apply fluctuation
                    let newPrice = currentPrice + fluctuation;
                    
                    // Keep price within reasonable bounds (±15% from base)
                    const maxPrice = basePrice * 1.15;
                    const minPrice = basePrice * 0.85;
                    newPrice = Math.max(minPrice, Math.min(maxPrice, newPrice));
                    
                    // Calculate change from base (day's change)
                    const dayChange = newPrice - basePrice;
                    const dayPercent = (dayChange / basePrice) * 100;
                    
                    newPrices[stockId] = newPrice;
                    newMomentum[stockId] = momentum;
                    newChanges[stockId] = {
                        change: dayChange,
                        percent: dayPercent,
                        direction: dayChange >= 0 ? 'up' : 'down',
                        flash: false
                    };
                });
                
                setPriceChanges(newChanges);
                setPriceMomentum(newMomentum);
                return newPrices;
            });
        }, 1500); // Update every 1.5 seconds for smoother feel

        return () => clearInterval(interval);
    }, [livePrices, priceChanges, priceMomentum]);

    const handleStockSelect = (stock) => {
        setSelectedStock(stock);
    };

    const handlePriceItemClick = (price) => {
        const stock = stocks.find(s => s.stock_id === price.stock_id);
        if (stock) {
            setSelectedStock(stock);
        }
    };

    return (
        <div style={styles.container}>
            {/* Header */}
            <div style={styles.header}>
                <div>
                    <div style={styles.title}>Stock Analytics Dashboard</div>
                    <div style={styles.subtitle}>
                        Real-time stock price analysis and performance insights
                    </div>
                </div>
                <button
                    style={styles.refreshBtn}
                    onClick={refresh}
                    disabled={loading}
                >
                    {loading ? 'Loading...' : 'Refresh Data'}
                </button>
            </div>

            {/* Error Display */}
            {error && (
                <div style={styles.error}>
                    Error: {error}. Make sure the backend server is running.
                </div>
            )}

            {/* Main Grid */}
            <div style={styles.grid}>
                {/* Sidebar */}
                <div style={styles.sidebar}>
                    <StockSelector
                        stocks={stocks}
                        selectedStock={selectedStock}
                        onSelectStock={handleStockSelect}
                        loading={loading}
                    />

                    {/* Latest Prices */}
                    <div style={styles.latestPrices}>
                        <div style={styles.pricesTitle}>
                            Live Prices
                            <span style={styles.liveIndicator}>
                                <span style={styles.liveDot}></span>
                                LIVE
                            </span>
                            <span style={{ fontSize: '11px', color: '#666', marginLeft: '8px' }}>
                                ({displayStartIndex + 1}-{Math.min(displayStartIndex + 10, latestPrices.length)} of {latestPrices.length})
                            </span>
                        </div>
                        {loading ? (
                            <div style={styles.loading}>Loading...</div>
                        ) : latestPrices.length === 0 ? (
                            <div style={{ color: '#666', textAlign: 'center', padding: '20px' }}>
                                No price data available
                            </div>
                        ) : (
                            <>
                            {latestPrices.slice(displayStartIndex, displayStartIndex + 10).map((price) => {
                                const livePrice = livePrices[price.stock_id] || parseFloat(price.price);
                                const changeData = priceChanges[price.stock_id] || { change: 0, percent: 0, direction: 'up' };
                                const isPositive = changeData.direction === 'up';
                                
                                return (
                                    <div
                                        key={price.price_id}
                                        style={{
                                            ...styles.priceItem,
                                            border: selectedStock?.stock_id === price.stock_id
                                                ? '1px solid #00d9ff'
                                                : '1px solid transparent'
                                        }}
                                        onClick={() => handlePriceItemClick(price)}
                                    >
                                        <div>
                                            <div style={styles.priceSymbol}>{price.symbol}</div>
                                            <div style={{ fontSize: '11px', color: '#666' }}>
                                                {price.sector}
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{
                                                ...styles.priceValue,
                                                color: isPositive ? '#00ff88' : '#ff4444',
                                                transition: 'color 0.5s ease'
                                            }}>
                                                ${livePrice.toFixed(2)}
                                            </div>
                                            <div style={{
                                                ...styles.priceChange,
                                                ...(isPositive ? styles.positive : styles.negative)
                                            }}>
                                                <span>{isPositive ? '▲' : '▼'}</span>
                                                <span>
                                                    {isPositive ? '+' : ''}{changeData.change.toFixed(2)} 
                                                    ({isPositive ? '+' : ''}{changeData.percent.toFixed(2)}%)
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            {/* Progress bar showing rotation */}
                            <div style={{ 
                                marginTop: '12px', 
                                height: '4px', 
                                backgroundColor: '#0f3460',
                                borderRadius: '2px',
                                overflow: 'hidden'
                            }}>
                                <div style={{
                                    width: `${((displayStartIndex + 10) / latestPrices.length) * 100}%`,
                                    height: '100%',
                                    backgroundColor: '#00d9ff',
                                    transition: 'width 0.3s ease',
                                    borderRadius: '2px'
                                }}></div>
                            </div>
                            <div style={{ 
                                textAlign: 'center', 
                                fontSize: '10px', 
                                color: '#666', 
                                marginTop: '6px' 
                            }}>
                                Auto-rotating every 3s
                            </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Main Content */}
                <div style={styles.mainContent}>
                    <StockChart
                        priceHistory={priceHistory}
                        stockSymbol={selectedStock?.symbol}
                    />

                    <AnalyticsPanel analytics={analytics} />

                    <PerformancePanel />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
