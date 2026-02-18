import React from 'react';

const styles = {
    container: {
        backgroundColor: '#1a1a2e',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px'
    },
    title: {
        fontSize: '18px',
        fontWeight: 'bold',
        marginBottom: '16px',
        color: '#e0e0e0'
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '16px'
    },
    card: {
        backgroundColor: '#16213e',
        borderRadius: '8px',
        padding: '16px',
        textAlign: 'center'
    },
    cardLabel: {
        fontSize: '12px',
        color: '#888',
        marginBottom: '8px',
        textTransform: 'uppercase'
    },
    cardValue: {
        fontSize: '24px',
        fontWeight: 'bold'
    },
    positive: {
        color: '#00ff88'
    },
    negative: {
        color: '#ff4444'
    },
    neutral: {
        color: '#00d9ff'
    },
    trendBadge: {
        display: 'inline-block',
        padding: '4px 12px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: 'bold',
        marginTop: '8px'
    },
    bullish: {
        backgroundColor: 'rgba(0, 255, 136, 0.2)',
        color: '#00ff88'
    },
    bearish: {
        backgroundColor: 'rgba(255, 68, 68, 0.2)',
        color: '#ff4444'
    },
    noData: {
        textAlign: 'center',
        padding: '40px',
        color: '#666'
    }
};

const AnalyticsPanel = ({ analytics }) => {
    if (!analytics) {
        return (
            <div style={styles.container}>
                <div style={styles.title}>Analytics</div>
                <div style={styles.noData}>Select a stock to view analytics</div>
            </div>
        );
    }

    // Handle both nested format and flat format from API
    const data = analytics;

    const formatNumber = (num) => {
        if (num === null || num === undefined) return '-';
        return parseFloat(num).toFixed(2);
    };

    const formatPercent = (num) => {
        if (num === null || num === undefined) return '-';
        return `${parseFloat(num).toFixed(2)}%`;
    };

    const formatVolume = (num) => {
        if (num === null || num === undefined) return '-';
        if (num >= 1000000000) return `${(num / 1000000000).toFixed(1)}B`;
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toString();
    };

    const getTrendStyle = (trendValue) => {
        if (trendValue === 'BULLISH') return { ...styles.trendBadge, ...styles.bullish };
        if (trendValue === 'BEARISH') return { ...styles.trendBadge, ...styles.bearish };
        return { ...styles.trendBadge, backgroundColor: 'rgba(0, 217, 255, 0.2)', color: '#00d9ff' };
    };

    const getValueStyle = (value) => {
        if (value > 0) return styles.positive;
        if (value < 0) return styles.negative;
        return styles.neutral;
    };

    return (
        <div style={styles.container}>
            <div style={styles.title}>
                Analytics 
                <span style={{ fontSize: '12px', color: '#666', marginLeft: '8px' }}>
                    ({data.period_days || 30} days • {data.data_points || 0} data points)
                </span>
            </div>
            
            <div style={styles.grid}>
                {/* Trend Card */}
                <div style={styles.card}>
                    <div style={styles.cardLabel}>Trend</div>
                    <div style={getTrendStyle(data.trend)}>
                        {data.trend === 'BULLISH' ? '▲ ' : data.trend === 'BEARISH' ? '▼ ' : ''}
                        {data.trend || 'N/A'}
                    </div>
                    <div style={{ ...styles.cardValue, fontSize: '16px', marginTop: '8px', ...getValueStyle(data.percent_change) }}>
                        {data.percent_change > 0 ? '▲ +' : data.percent_change < 0 ? '▼ ' : ''}{formatPercent(data.percent_change)}
                    </div>
                </div>

                {/* Average Price Card */}
                <div style={styles.card}>
                    <div style={styles.cardLabel}>Average Price</div>
                    <div style={{ ...styles.cardValue, ...styles.neutral }}>
                        ${formatNumber(data.average_price)}
                    </div>
                </div>

                {/* High Price Card */}
                <div style={styles.card}>
                    <div style={styles.cardLabel}>High Price</div>
                    <div style={{ ...styles.cardValue, ...styles.positive }}>
                        ${formatNumber(data.max_price)}
                    </div>
                </div>

                {/* Low Price Card */}
                <div style={styles.card}>
                    <div style={styles.cardLabel}>Low Price</div>
                    <div style={{ ...styles.cardValue, ...styles.negative }}>
                        ${formatNumber(data.min_price)}
                    </div>
                </div>

                {/* Price Range Card */}
                <div style={styles.card}>
                    <div style={styles.cardLabel}>Price Range</div>
                    <div style={{ ...styles.cardValue, ...styles.neutral }}>
                        ${formatNumber(data.price_range)}
                    </div>
                </div>

                {/* Volatility Card */}
                <div style={styles.card}>
                    <div style={styles.cardLabel}>Volatility</div>
                    <div style={{ ...styles.cardValue, ...styles.neutral }}>
                        {formatPercent((data.volatility || 0) * 100)}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                        Std Dev: ${formatNumber(data.std_deviation)}
                    </div>
                </div>

                {/* Execution Time Card */}
                <div style={styles.card}>
                    <div style={styles.cardLabel}>Query Time</div>
                    <div style={{ ...styles.cardValue, color: data.total_execution_time_ms < 100 ? '#00ff88' : '#ffaa00' }}>
                        {data.total_execution_time_ms || 0}ms
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                        execution time
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsPanel;
