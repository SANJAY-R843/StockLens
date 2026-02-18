import React, { useState, useEffect, useRef } from 'react';
import Header from '../components/Header';
import StockSelector from '../components/StockSelector';
import StockChart from '../components/StockChart';
import AdvancedStockChart from '../components/AdvancedStockChart';
import AnalyticsPanel from '../components/AnalyticsPanel';
import PerformancePanel from '../components/PerformancePanel';
import Watchlist from '../components/Watchlist';
import NewsFeed from '../components/NewsFeed';
import StockComparison from '../components/StockComparison';
import Portfolio from '../components/Portfolio';
import useStockData from '../hooks/useStockData';
import { theme, commonStyles } from '../styles/theme';

const Dashboard = () => {
    const [selectedStock, setSelectedStock] = useState(null);
    const [livePrices, setLivePrices] = useState({});
    const [priceChanges, setPriceChanges] = useState({});
    const [priceMomentum, setPriceMomentum] = useState({});
    const [displayStartIndex, setDisplayStartIndex] = useState(0);
    const [showComparison, setShowComparison] = useState(false);
    const [showPortfolio, setShowPortfolio] = useState(false);
    const [useAdvancedChart, setUseAdvancedChart] = useState(true);
    const [activePanel, setActivePanel] = useState('chart'); // chart, analytics, performance
    const basePricesRef = useRef({});
    const priceHistoriesRef = useRef({}); // Store price histories for all stocks
    
    const {
        stocks,
        latestPrices,
        priceHistory,
        analytics,
        loading,
        error,
        refresh
    } = useStockData(selectedStock?.stock_id);

    // Store price history for selected stock (for comparison view)
    useEffect(() => {
        if (selectedStock && priceHistory.length > 0) {
            priceHistoriesRef.current[selectedStock.stock_id] = priceHistory;
        }
    }, [selectedStock, priceHistory]);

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
                    dayChange: (Math.random() - 0.3) * 2
                };
                initialMomentum[price.stock_id] = {
                    trend: Math.random() > 0.4 ? 1 : -1,
                    strength: 0.3 + Math.random() * 0.7,
                    trendDuration: Math.floor(Math.random() * 20) + 10,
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

    // Realistic price simulation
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
                    
                    momentum.ticksInTrend++;
                    
                    if (momentum.ticksInTrend >= momentum.trendDuration) {
                        if (Math.random() > 0.7) {
                            momentum.trend *= -1;
                            momentum.trendDuration = Math.floor(Math.random() * 20) + 10;
                            momentum.ticksInTrend = 0;
                            momentum.strength = 0.3 + Math.random() * 0.7;
                        }
                    }
                    
                    const baseFluctuation = currentPrice * 0.0003;
                    const trendBias = momentum.trend * momentum.strength * baseFluctuation;
                    const noise = (Math.random() - 0.5) * baseFluctuation * 0.5;
                    const fluctuation = trendBias + noise;
                    
                    let newPrice = currentPrice + fluctuation;
                    
                    const maxPrice = basePrice * 1.15;
                    const minPrice = basePrice * 0.85;
                    newPrice = Math.max(minPrice, Math.min(maxPrice, newPrice));
                    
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
        }, 1500);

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

    const styles = {
        container: {
            minHeight: '100vh',
            backgroundColor: theme.colors.background,
            color: theme.colors.text.primary
        },
        content: {
            maxWidth: '1600px',
            margin: '0 auto',
            padding: theme.spacing.lg
        },
        toolbar: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: theme.spacing.lg,
            flexWrap: 'wrap',
            gap: theme.spacing.md
        },
        toolbarLeft: {
            display: 'flex',
            gap: theme.spacing.sm,
            flexWrap: 'wrap'
        },
        toolbarBtn: {
            ...commonStyles.button,
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacing.xs
        },
        toolbarBtnSecondary: {
            padding: `${theme.spacing.sm} ${theme.spacing.md}`,
            backgroundColor: theme.colors.card,
            color: theme.colors.text.secondary,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.borderRadius.md,
            cursor: 'pointer',
            fontSize: theme.fontSize.sm,
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacing.xs,
            transition: 'all 0.2s ease'
        },
        toolbarStats: {
            display: 'flex',
            gap: theme.spacing.lg,
            alignItems: 'center'
        },
        stat: {
            textAlign: 'center'
        },
        statLabel: {
            fontSize: theme.fontSize.xs,
            color: theme.colors.text.muted
        },
        statValue: {
            fontSize: theme.fontSize.lg,
            fontWeight: 700,
            color: theme.colors.text.primary
        },
        grid: {
            display: 'grid',
            gridTemplateColumns: '320px 1fr 320px',
            gap: theme.spacing.lg
        },
        leftColumn: {
            display: 'flex',
            flexDirection: 'column',
            gap: theme.spacing.lg
        },
        middleColumn: {
            display: 'flex',
            flexDirection: 'column',
            gap: theme.spacing.lg,
            minWidth: 0
        },
        rightColumn: {
            display: 'flex',
            flexDirection: 'column',
            gap: theme.spacing.lg
        },
        selectedStockBanner: {
            ...commonStyles.glassCard,
            padding: theme.spacing.md,
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacing.md
        },
        selectedStockLogo: {
            width: '48px',
            height: '48px',
            borderRadius: theme.borderRadius.md,
            objectFit: 'contain',
            backgroundColor: theme.colors.card
        },
        selectedStockInfo: {
            flex: 1
        },
        selectedStockSymbol: {
            fontSize: theme.fontSize.xl,
            fontWeight: 700,
            color: theme.colors.text.primary,
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacing.sm
        },
        selectedStockName: {
            fontSize: theme.fontSize.sm,
            color: theme.colors.text.muted
        },
        selectedStockPrice: {
            textAlign: 'right'
        },
        livePrice: {
            fontSize: theme.fontSize.xl,
            fontWeight: 700
        },
        priceChange: {
            fontSize: theme.fontSize.sm,
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacing.xs,
            justifyContent: 'flex-end'
        },
        panelTabs: {
            display: 'flex',
            gap: theme.spacing.xs,
            marginBottom: theme.spacing.md
        },
        panelTab: {
            padding: `${theme.spacing.sm} ${theme.spacing.lg}`,
            backgroundColor: theme.colors.card,
            color: theme.colors.text.secondary,
            border: 'none',
            borderRadius: theme.borderRadius.md,
            cursor: 'pointer',
            fontSize: theme.fontSize.sm,
            fontWeight: 500,
            transition: 'all 0.2s ease'
        },
        panelTabActive: {
            backgroundColor: theme.colors.accent,
            color: '#fff'
        },
        chartToggle: {
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacing.sm,
            fontSize: theme.fontSize.sm,
            color: theme.colors.text.secondary
        },
        toggleSwitch: {
            width: '44px',
            height: '24px',
            backgroundColor: theme.colors.card,
            borderRadius: theme.borderRadius.full,
            position: 'relative',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
        },
        toggleSwitchActive: {
            backgroundColor: theme.colors.accent
        },
        toggleKnob: {
            width: '18px',
            height: '18px',
            backgroundColor: '#fff',
            borderRadius: '50%',
            position: 'absolute',
            top: '3px',
            left: '3px',
            transition: 'all 0.2s ease'
        },
        toggleKnobActive: {
            left: '23px'
        },
        latestPrices: {
            ...commonStyles.glassCard,
            padding: theme.spacing.md
        },
        pricesTitle: {
            fontSize: theme.fontSize.md,
            fontWeight: 600,
            marginBottom: theme.spacing.md,
            color: theme.colors.text.primary,
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacing.sm
        },
        liveIndicator: {
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: theme.fontSize.xs,
            color: theme.colors.success,
            marginLeft: 'auto'
        },
        liveDot: {
            width: '8px',
            height: '8px',
            backgroundColor: theme.colors.success,
            borderRadius: '50%',
            animation: 'pulse 1.5s ease-in-out infinite'
        },
        priceItem: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: theme.spacing.sm,
            backgroundColor: theme.colors.card,
            borderRadius: theme.borderRadius.md,
            marginBottom: theme.spacing.xs,
            cursor: 'pointer',
            transition: 'all 0.2s',
            border: `1px solid transparent`
        },
        priceItemSelected: {
            border: `1px solid ${theme.colors.accent}`
        },
        priceSymbol: {
            fontWeight: 600,
            color: theme.colors.accent,
            fontSize: theme.fontSize.sm
        },
        priceValue: {
            fontSize: theme.fontSize.sm,
            fontWeight: 600
        },
        progressBar: {
            marginTop: theme.spacing.md,
            height: '4px',
            backgroundColor: theme.colors.card,
            borderRadius: theme.borderRadius.full,
            overflow: 'hidden'
        },
        progressFill: {
            height: '100%',
            backgroundColor: theme.colors.accent,
            transition: 'width 0.3s ease'
        },
        rotationText: {
            textAlign: 'center',
            fontSize: theme.fontSize.xs,
            color: theme.colors.text.muted,
            marginTop: theme.spacing.xs
        },
        errorBanner: {
            ...commonStyles.card,
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            borderColor: theme.colors.danger,
            color: theme.colors.danger,
            padding: theme.spacing.md,
            marginBottom: theme.spacing.lg,
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacing.sm
        },
        emptyState: {
            ...commonStyles.glassCard,
            padding: theme.spacing.xl,
            textAlign: 'center',
            color: theme.colors.text.muted
        }
    };

    // Calculate market stats
    const marketStats = React.useMemo(() => {
        const prices = Object.values(priceChanges);
        const gainers = prices.filter(p => p.direction === 'up').length;
        const losers = prices.filter(p => p.direction === 'down').length;
        const avgChange = prices.length > 0 
            ? prices.reduce((acc, p) => acc + p.percent, 0) / prices.length 
            : 0;
        
        return { gainers, losers, avgChange, total: prices.length };
    }, [priceChanges]);

    return (
        <div style={styles.container}>
            <style>
                {`
                    @keyframes pulse { 
                        0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); } 
                        40% { opacity: 1; transform: scale(1); } 
                    }
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                    * { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
                    ::-webkit-scrollbar { width: 8px; height: 8px; }
                    ::-webkit-scrollbar-track { background: ${theme.colors.background}; }
                    ::-webkit-scrollbar-thumb { background: ${theme.colors.border}; border-radius: 4px; }
                    ::-webkit-scrollbar-thumb:hover { background: ${theme.colors.text.muted}; }
                `}
            </style>

            <Header 
                onRefresh={refresh}
                isConnected={true}
            />

            <div style={styles.content}>
                {/* Toolbar */}
                <div style={styles.toolbar}>
                    <div style={styles.toolbarLeft}>
                        <button 
                            style={styles.toolbarBtn}
                            onClick={() => setShowComparison(true)}
                        >
                            📊 Compare Stocks
                        </button>
                        <button 
                            style={styles.toolbarBtn}
                            onClick={() => setShowPortfolio(true)}
                        >
                            💼 Portfolio
                        </button>
                        <button 
                            style={styles.toolbarBtnSecondary}
                            onClick={refresh}
                            disabled={loading}
                        >
                            🔄 {loading ? 'Loading...' : 'Refresh'}
                        </button>
                    </div>
                    <div style={styles.toolbarStats}>
                        <div style={styles.stat}>
                            <div style={styles.statLabel}>Gainers</div>
                            <div style={{ ...styles.statValue, color: theme.colors.success }}>
                                {marketStats.gainers}
                            </div>
                        </div>
                        <div style={styles.stat}>
                            <div style={styles.statLabel}>Losers</div>
                            <div style={{ ...styles.statValue, color: theme.colors.danger }}>
                                {marketStats.losers}
                            </div>
                        </div>
                        <div style={styles.stat}>
                            <div style={styles.statLabel}>Avg Change</div>
                            <div style={{ 
                                ...styles.statValue, 
                                color: marketStats.avgChange >= 0 ? theme.colors.success : theme.colors.danger 
                            }}>
                                {marketStats.avgChange >= 0 ? '+' : ''}{marketStats.avgChange.toFixed(2)}%
                            </div>
                        </div>
                        <div style={styles.stat}>
                            <div style={styles.statLabel}>Total Stocks</div>
                            <div style={styles.statValue}>{marketStats.total}</div>
                        </div>
                    </div>
                </div>

                {/* Error Display */}
                {error && (
                    <div style={styles.errorBanner}>
                        ⚠️ Error: {error}. Make sure the backend server is running.
                    </div>
                )}

                {/* Main Grid */}
                <div style={styles.grid}>
                    {/* Left Column */}
                    <div style={styles.leftColumn}>
                        <StockSelector
                            stocks={stocks}
                            selectedStock={selectedStock}
                            onSelectStock={handleStockSelect}
                            loading={loading}
                        />

                        <Watchlist
                            stocks={stocks}
                            livePrices={livePrices}
                            priceChanges={priceChanges}
                            onSelectStock={handleStockSelect}
                        />
                    </div>

                    {/* Middle Column */}
                    <div style={styles.middleColumn}>
                        {/* Selected Stock Banner */}
                        {selectedStock && (
                            <div style={styles.selectedStockBanner}>
                                <img
                                    src={`https://logo.clearbit.com/${selectedStock.company_name?.split(' ')[0].toLowerCase()}.com`}
                                    alt=""
                                    style={styles.selectedStockLogo}
                                    onError={(e) => { 
                                        e.target.onerror = null;
                                        e.target.src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%230f3460" width="100" height="100"/><text x="50" y="55" font-size="40" fill="%2300d9ff" text-anchor="middle" dominant-baseline="middle">${selectedStock.symbol.charAt(0)}</text></svg>`;
                                    }}
                                />
                                <div style={styles.selectedStockInfo}>
                                    <div style={styles.selectedStockSymbol}>
                                        {selectedStock.symbol}
                                        <span style={{
                                            fontSize: theme.fontSize.xs,
                                            padding: `2px 8px`,
                                            backgroundColor: theme.colors.accent + '30',
                                            color: theme.colors.accent,
                                            borderRadius: theme.borderRadius.full
                                        }}>
                                            {selectedStock.sector}
                                        </span>
                                    </div>
                                    <div style={styles.selectedStockName}>{selectedStock.company_name}</div>
                                </div>
                                <div style={styles.selectedStockPrice}>
                                    {(() => {
                                        const price = livePrices[selectedStock.stock_id];
                                        const change = priceChanges[selectedStock.stock_id];
                                        if (!price) return null;
                                        const isUp = change?.direction === 'up';
                                        
                                        return (
                                            <>
                                                <div style={{
                                                    ...styles.livePrice,
                                                    color: isUp ? theme.colors.success : theme.colors.danger
                                                }}>
                                                    ${price.toFixed(2)}
                                                </div>
                                                <div style={{
                                                    ...styles.priceChange,
                                                    color: isUp ? theme.colors.success : theme.colors.danger
                                                }}>
                                                    <span>{isUp ? '▲' : '▼'}</span>
                                                    <span>
                                                        {isUp ? '+' : ''}{change?.change?.toFixed(2) || 0} 
                                                        ({isUp ? '+' : ''}{change?.percent?.toFixed(2) || 0}%)
                                                    </span>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>
                            </div>
                        )}

                        {/* Chart Toggle */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={styles.panelTabs}>
                                {[
                                    { key: 'chart', label: '📈 Chart' },
                                    { key: 'analytics', label: '📊 Analytics' },
                                    { key: 'performance', label: '⚡ Performance' }
                                ].map(tab => (
                                    <button
                                        key={tab.key}
                                        style={{
                                            ...styles.panelTab,
                                            ...(activePanel === tab.key ? styles.panelTabActive : {})
                                        }}
                                        onClick={() => setActivePanel(tab.key)}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                            
                            {activePanel === 'chart' && (
                                <div style={styles.chartToggle}>
                                    <span>Simple</span>
                                    <div 
                                        style={{
                                            ...styles.toggleSwitch,
                                            ...(useAdvancedChart ? styles.toggleSwitchActive : {})
                                        }}
                                        onClick={() => setUseAdvancedChart(!useAdvancedChart)}
                                    >
                                        <div style={{
                                            ...styles.toggleKnob,
                                            ...(useAdvancedChart ? styles.toggleKnobActive : {})
                                        }} />
                                    </div>
                                    <span>Advanced</span>
                                </div>
                            )}
                        </div>

                        {/* Panel Content */}
                        {activePanel === 'chart' && (
                            selectedStock ? (
                                useAdvancedChart ? (
                                    <AdvancedStockChart
                                        priceHistory={priceHistory}
                                        stockSymbol={selectedStock?.symbol}
                                        currentPrice={livePrices[selectedStock?.stock_id]}
                                    />
                                ) : (
                                    <StockChart
                                        priceHistory={priceHistory}
                                        stockSymbol={selectedStock?.symbol}
                                    />
                                )
                            ) : (
                                <div style={styles.emptyState}>
                                    <div style={{ fontSize: '48px', marginBottom: theme.spacing.md }}>📈</div>
                                    <div>Select a stock to view its chart</div>
                                </div>
                            )
                        )}

                        {activePanel === 'analytics' && (
                            <AnalyticsPanel analytics={analytics} />
                        )}

                        {activePanel === 'performance' && (
                            <PerformancePanel />
                        )}
                    </div>

                    {/* Right Column */}
                    <div style={styles.rightColumn}>
                        {/* Latest Prices */}
                        <div style={styles.latestPrices}>
                            <div style={styles.pricesTitle}>
                                🔥 Live Prices
                                <span style={styles.liveIndicator}>
                                    <span style={styles.liveDot}></span>
                                    LIVE
                                </span>
                            </div>
                            <div style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted, marginBottom: theme.spacing.sm }}>
                                Showing {displayStartIndex + 1}-{Math.min(displayStartIndex + 10, latestPrices.length)} of {latestPrices.length}
                            </div>
                            
                            {loading ? (
                                <div style={{ textAlign: 'center', padding: theme.spacing.lg, color: theme.colors.text.muted }}>
                                    Loading...
                                </div>
                            ) : latestPrices.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: theme.spacing.lg, color: theme.colors.text.muted }}>
                                    No price data available
                                </div>
                            ) : (
                                <>
                                    {latestPrices.slice(displayStartIndex, displayStartIndex + 10).map((price) => {
                                        const livePrice = livePrices[price.stock_id] || parseFloat(price.price);
                                        const changeData = priceChanges[price.stock_id] || { change: 0, percent: 0, direction: 'up' };
                                        const isPositive = changeData.direction === 'up';
                                        const isSelected = selectedStock?.stock_id === price.stock_id;
                                        
                                        return (
                                            <div
                                                key={price.price_id}
                                                style={{
                                                    ...styles.priceItem,
                                                    ...(isSelected ? styles.priceItemSelected : {})
                                                }}
                                                onClick={() => handlePriceItemClick(price)}
                                                onMouseEnter={(e) => {
                                                    if (!isSelected) e.currentTarget.style.backgroundColor = theme.colors.hover;
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.backgroundColor = theme.colors.card;
                                                }}
                                            >
                                                <div>
                                                    <div style={styles.priceSymbol}>{price.symbol}</div>
                                                    <div style={{ fontSize: theme.fontSize.xs, color: theme.colors.text.muted }}>
                                                        {price.sector}
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{
                                                        ...styles.priceValue,
                                                        color: isPositive ? theme.colors.success : theme.colors.danger
                                                    }}>
                                                        ${livePrice.toFixed(2)}
                                                    </div>
                                                    <div style={{
                                                        fontSize: theme.fontSize.xs,
                                                        color: isPositive ? theme.colors.success : theme.colors.danger,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '4px',
                                                        justifyContent: 'flex-end'
                                                    }}>
                                                        <span>{isPositive ? '▲' : '▼'}</span>
                                                        <span>{isPositive ? '+' : ''}{changeData.percent.toFixed(2)}%</span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    
                                    <div style={styles.progressBar}>
                                        <div style={{
                                            ...styles.progressFill,
                                            width: `${((displayStartIndex + 10) / latestPrices.length) * 100}%`
                                        }} />
                                    </div>
                                    <div style={styles.rotationText}>
                                        Auto-rotating every 3s
                                    </div>
                                </>
                            )}
                        </div>

                        {/* News Feed */}
                        <NewsFeed 
                            selectedStock={selectedStock}
                            stocks={stocks}
                        />
                    </div>
                </div>
            </div>

            {/* Modals */}
            {showComparison && (
                <StockComparison
                    stocks={stocks}
                    livePrices={livePrices}
                    priceChanges={priceChanges}
                    onClose={() => setShowComparison(false)}
                />
            )}

            {showPortfolio && (
                <Portfolio
                    stocks={stocks}
                    livePrices={livePrices}
                    priceChanges={priceChanges}
                    onClose={() => setShowPortfolio(false)}
                />
            )}
        </div>
    );
};

export default Dashboard;
