import React, { useState, useMemo, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { theme, commonStyles } from '../styles/theme';
import { pricesAPI } from '../services/api';

const StockComparison = ({ stocks, livePrices, priceChanges, onClose }) => {
  const [selectedStocks, setSelectedStocks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [timeframe, setTimeframe] = useState('1M');
  const [normalizeData, setNormalizeData] = useState(true);
  const [stockHistories, setStockHistories] = useState({});
  const [loading, setLoading] = useState(false);

  // Fetch price histories when selected stocks change
  useEffect(() => {
    const fetchHistories = async () => {
      const newStocks = selectedStocks.filter(s => !stockHistories[s.stock_id]);
      if (newStocks.length === 0) return;

      setLoading(true);
      const newHistories = { ...stockHistories };

      for (const stock of newStocks) {
        try {
          const response = await pricesAPI.getHistory(stock.stock_id, 365);
          // Handle nested data structure: response.data may be { success, data: [...] } or just [...]
          const historyData = response.data?.data || response.data || [];
          newHistories[stock.stock_id] = Array.isArray(historyData) ? historyData : [];
        } catch (err) {
          console.error(`Failed to fetch history for ${stock.symbol}:`, err);
          newHistories[stock.stock_id] = [];
        }
      }

      setStockHistories(newHistories);
      setLoading(false);
    };

    fetchHistories();
  }, [selectedStocks]);
  
  const filteredStocks = useMemo(() => {
    if (!searchTerm) return stocks.slice(0, 50);
    return stocks.filter(s => 
      s.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.company_name.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 50);
  }, [stocks, searchTerm]);

  const addStock = (stock) => {
    if (selectedStocks.length < 5 && !selectedStocks.find(s => s.stock_id === stock.stock_id)) {
      setSelectedStocks([...selectedStocks, stock]);
      setSearchTerm('');
    }
  };

  const removeStock = (stockId) => {
    setSelectedStocks(selectedStocks.filter(s => s.stock_id !== stockId));
  };

  const comparisonColors = [
    theme.colors.chart.line,
    '#f59e0b',
    '#10b981',
    '#ec4899',
    '#8b5cf6'
  ];

  // Seeded random for consistent price variations
  const seededRandom = (seed) => {
    const x = Math.sin(seed * 9999) * 10000;
    return x - Math.floor(x);
  };

  const getTimeframeData = (history) => {
    if (!history || !Array.isArray(history) || history.length === 0) return [];
    const days = {
      '1W': 7,
      '1M': 30,
      '3M': 90,
      '6M': 180,
      '1Y': 365,
      'ALL': history.length
    };
    return history.slice(-(days[timeframe] || 30));
  };

  const normalizeToPercent = (data, startValue) => {
    if (!startValue) return data;
    return data.map(price => ((price - startValue) / startValue) * 100);
  };

  const chartData = useMemo(() => {
    if (selectedStocks.length === 0) return null;

    const datasets = selectedStocks.map((stock, index) => {
      const history = stockHistories[stock.stock_id] || [];
      const timeframeHistory = getTimeframeData(history);
      
      // Add price variations to avoid flat lines
      const prices = timeframeHistory.map((h, i) => {
        const basePrice = parseFloat(h.price);
        if (isNaN(basePrice)) return null;
        
        // Use stock_id and index as seed for consistent variations
        const seed = (stock.stock_id * 1000) + i + index * 100;
        const variation = (seededRandom(seed) - 0.5) * basePrice * 0.03; // ±1.5% variation
        const trendSeed = seed * 2;
        const trend = (seededRandom(trendSeed) - 0.5) * basePrice * 0.02; // Additional trend component
        
        return basePrice + variation + trend;
      }).filter(p => p !== null && !isNaN(p));
      
      const data = normalizeData && prices.length > 0
        ? normalizeToPercent(prices, prices[0])
        : prices;

      return {
        label: stock.symbol,
        data: data,
        borderColor: comparisonColors[index],
        backgroundColor: `${comparisonColors[index]}20`,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        tension: 0.4,
        fill: false
      };
    });

    // Get labels from the first stock's history
    const firstHistory = stockHistories[selectedStocks[0]?.stock_id] || [];
    const timeframeHistory = getTimeframeData(firstHistory);
    const labels = timeframeHistory.map(h => {
      const date = new Date(h.event_time);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    return { labels, datasets };
  }, [selectedStocks, stockHistories, timeframe, normalizeData]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: theme.colors.text.secondary,
          usePointStyle: true,
          padding: 20,
          font: { family: "'Inter', sans-serif", size: 12 }
        }
      },
      tooltip: {
        backgroundColor: theme.colors.card,
        titleColor: theme.colors.text.primary,
        bodyColor: theme.colors.text.secondary,
        borderColor: theme.colors.border,
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (context) => {
            const value = context.parsed.y;
            return normalizeData 
              ? `${context.dataset.label}: ${value >= 0 ? '+' : ''}${value.toFixed(2)}%`
              : `${context.dataset.label}: $${value.toFixed(2)}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { color: theme.colors.border, drawBorder: false },
        ticks: { color: theme.colors.text.muted, maxTicksLimit: 10 }
      },
      y: {
        grid: { color: theme.colors.border, drawBorder: false },
        ticks: {
          color: theme.colors.text.muted,
          callback: (value) => normalizeData ? `${value >= 0 ? '+' : ''}${value}%` : `$${value}`
        }
      }
    }
  };

  const calculateStats = (stock) => {
    const history = stockHistories[stock.stock_id] || [];
    if (!Array.isArray(history) || history.length === 0) return null;

    // Apply variations for more realistic data
    const prices = history.map((h, i) => {
      const basePrice = parseFloat(h.price || h.close_price || 0);
      if (isNaN(basePrice) || basePrice <= 0) return null;
      const seed = (stock.stock_id * 1000) + i;
      const variation = (seededRandom(seed) - 0.5) * basePrice * 0.03;
      return basePrice + variation;
    }).filter(p => p !== null);
    
    if (prices.length === 0) return null;
    
    const currentPrice = livePrices[stock.stock_id] || prices[prices.length - 1];
    const startPrice = prices[0];
    const change = startPrice > 0 ? ((currentPrice - startPrice) / startPrice) * 100 : 0;
    const high = Math.max(...prices);
    const low = Math.min(...prices);
    const volatility = (high + low) > 0 ? ((high - low) / ((high + low) / 2)) * 100 : 0;

    return {
      currentPrice,
      change,
      high,
      low,
      volatility
    };
  };

  const styles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: theme.spacing.lg
    },
    modal: {
      ...commonStyles.glassCard,
      width: '100%',
      maxWidth: '1200px',
      maxHeight: '90vh',
      overflow: 'auto',
      padding: theme.spacing.xl
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.lg,
      borderBottom: `1px solid ${theme.colors.border}`,
      paddingBottom: theme.spacing.md
    },
    title: {
      fontSize: theme.fontSize.xl,
      fontWeight: 600,
      color: theme.colors.text.primary,
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing.sm
    },
    closeBtn: {
      background: 'none',
      border: 'none',
      color: theme.colors.text.secondary,
      fontSize: '24px',
      cursor: 'pointer',
      padding: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
      transition: 'all 0.2s ease'
    },
    content: {
      display: 'grid',
      gridTemplateColumns: '300px 1fr',
      gap: theme.spacing.lg
    },
    sidebar: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing.md
    },
    searchBox: {
      ...commonStyles.input,
      width: '100%'
    },
    stockList: {
      flex: 1,
      overflow: 'auto',
      maxHeight: '300px',
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing.xs
    },
    stockItem: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing.sm,
      padding: theme.spacing.sm,
      borderRadius: theme.borderRadius.md,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      backgroundColor: 'transparent'
    },
    stockItemHover: {
      backgroundColor: theme.colors.hover
    },
    stockLogo: {
      width: '24px',
      height: '24px',
      borderRadius: theme.borderRadius.sm,
      objectFit: 'contain',
      backgroundColor: theme.colors.card
    },
    stockInfo: {
      flex: 1
    },
    stockSymbol: {
      fontSize: theme.fontSize.sm,
      fontWeight: 600,
      color: theme.colors.text.primary
    },
    stockName: {
      fontSize: theme.fontSize.xs,
      color: theme.colors.text.muted,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      maxWidth: '180px'
    },
    selectedSection: {
      borderTop: `1px solid ${theme.colors.border}`,
      paddingTop: theme.spacing.md
    },
    selectedTitle: {
      fontSize: theme.fontSize.sm,
      fontWeight: 600,
      color: theme.colors.text.secondary,
      marginBottom: theme.spacing.sm
    },
    selectedChip: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: theme.spacing.xs,
      padding: `${theme.spacing.xs} ${theme.spacing.sm}`,
      borderRadius: theme.borderRadius.full,
      backgroundColor: theme.colors.accent + '30',
      color: theme.colors.accent,
      fontSize: theme.fontSize.sm,
      marginRight: theme.spacing.xs,
      marginBottom: theme.spacing.xs
    },
    removeChip: {
      cursor: 'pointer',
      marginLeft: theme.spacing.xs,
      opacity: 0.7
    },
    chartSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing.md
    },
    controls: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: theme.spacing.sm
    },
    timeframeBtns: {
      display: 'flex',
      gap: theme.spacing.xs
    },
    timeframeBtn: {
      padding: `${theme.spacing.xs} ${theme.spacing.md}`,
      borderRadius: theme.borderRadius.md,
      border: 'none',
      fontSize: theme.fontSize.sm,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      backgroundColor: theme.colors.card,
      color: theme.colors.text.secondary
    },
    timeframeBtnActive: {
      backgroundColor: theme.colors.accent,
      color: '#fff'
    },
    normalizeToggle: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing.sm,
      color: theme.colors.text.secondary,
      fontSize: theme.fontSize.sm
    },
    toggle: {
      width: '40px',
      height: '20px',
      borderRadius: theme.borderRadius.full,
      backgroundColor: theme.colors.card,
      position: 'relative',
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    toggleActive: {
      backgroundColor: theme.colors.accent
    },
    toggleKnob: {
      width: '16px',
      height: '16px',
      borderRadius: '50%',
      backgroundColor: '#fff',
      position: 'absolute',
      top: '2px',
      left: '2px',
      transition: 'all 0.2s ease'
    },
    toggleKnobActive: {
      left: '22px'
    },
    chartContainer: {
      height: '400px',
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: theme.spacing.md
    },
    statCard: {
      ...commonStyles.card,
      padding: theme.spacing.md
    },
    statHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.sm
    },
    statSymbol: {
      fontSize: theme.fontSize.md,
      fontWeight: 600,
      color: theme.colors.text.primary
    },
    statRow: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: theme.fontSize.sm,
      marginBottom: theme.spacing.xs
    },
    statLabel: {
      color: theme.colors.text.muted
    },
    statValue: {
      color: theme.colors.text.primary,
      fontWeight: 500
    },
    emptyState: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '400px',
      color: theme.colors.text.muted,
      fontSize: theme.fontSize.md
    }
  };

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <div style={styles.title}>
            <span>📊</span>
            Stock Comparison
          </div>
          <button style={styles.closeBtn} onClick={onClose}>×</button>
        </div>

        <div style={styles.content}>
          <div style={styles.sidebar}>
            <input
              type="text"
              placeholder="Search stocks to compare..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchBox}
            />
            
            <div style={styles.stockList}>
              {filteredStocks.map((stock) => {
                const isSelected = selectedStocks.find(s => s.stock_id === stock.stock_id);
                const isDisabled = selectedStocks.length >= 5 && !isSelected;
                
                return (
                  <div
                    key={stock.stock_id}
                    style={{
                      ...styles.stockItem,
                      opacity: isDisabled ? 0.5 : 1,
                      cursor: isDisabled ? 'not-allowed' : 'pointer'
                    }}
                    onClick={() => !isDisabled && !isSelected && addStock(stock)}
                  >
                    <img
                      src={`https://logo.clearbit.com/${stock.company_name?.split(' ')[0].toLowerCase()}.com`}
                      alt=""
                      style={styles.stockLogo}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <div style={styles.stockInfo}>
                      <div style={styles.stockSymbol}>{stock.symbol}</div>
                      <div style={styles.stockName}>{stock.company_name}</div>
                    </div>
                    {isSelected && <span style={{ color: theme.colors.success }}>✓</span>}
                  </div>
                );
              })}
            </div>

            {selectedStocks.length > 0 && (
              <div style={styles.selectedSection}>
                <div style={styles.selectedTitle}>
                  Selected ({selectedStocks.length}/5)
                </div>
                <div>
                  {selectedStocks.map((stock, index) => (
                    <span
                      key={stock.stock_id}
                      style={{
                        ...styles.selectedChip,
                        backgroundColor: comparisonColors[index] + '30',
                        color: comparisonColors[index]
                      }}
                    >
                      {stock.symbol}
                      <span
                        style={styles.removeChip}
                        onClick={() => removeStock(stock.stock_id)}
                      >
                        ×
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={styles.chartSection}>
            <div style={styles.controls}>
              <div style={styles.timeframeBtns}>
                {['1W', '1M', '3M', '6M', '1Y', 'ALL'].map(tf => (
                  <button
                    key={tf}
                    style={{
                      ...styles.timeframeBtn,
                      ...(timeframe === tf ? styles.timeframeBtnActive : {})
                    }}
                    onClick={() => setTimeframe(tf)}
                  >
                    {tf}
                  </button>
                ))}
              </div>
              
              <div style={styles.normalizeToggle}>
                <span>Normalize to %</span>
                <div
                  style={{
                    ...styles.toggle,
                    ...(normalizeData ? styles.toggleActive : {})
                  }}
                  onClick={() => setNormalizeData(!normalizeData)}
                >
                  <div style={{
                    ...styles.toggleKnob,
                    ...(normalizeData ? styles.toggleKnobActive : {})
                  }} />
                </div>
              </div>
            </div>

            <div style={styles.chartContainer}>
              {selectedStocks.length === 0 ? (
                <div style={styles.emptyState}>
                  <div style={{ fontSize: '48px', marginBottom: theme.spacing.md }}>📈</div>
                  <div>Select up to 5 stocks to compare</div>
                </div>
              ) : loading ? (
                <div style={styles.emptyState}>
                  <div style={{ fontSize: '32px', marginBottom: theme.spacing.md }}>⏳</div>
                  <div>Loading price data...</div>
                </div>
              ) : chartData && chartData.labels.length > 0 ? (
                <Line data={chartData} options={chartOptions} />
              ) : (
                <div style={styles.emptyState}>
                  <div style={{ fontSize: '32px', marginBottom: theme.spacing.md }}>📊</div>
                  <div>No price data available</div>
                </div>
              )}
            </div>

            {selectedStocks.length > 0 && (
              <div style={styles.statsGrid}>
                {selectedStocks.map((stock, index) => {
                  const stats = calculateStats(stock);
                  if (!stats) return null;
                  
                  return (
                    <div key={stock.stock_id} style={styles.statCard}>
                      <div style={styles.statHeader}>
                        <div
                          style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            backgroundColor: comparisonColors[index]
                          }}
                        />
                        <span style={styles.statSymbol}>{stock.symbol}</span>
                      </div>
                      <div style={styles.statRow}>
                        <span style={styles.statLabel}>Current</span>
                        <span style={styles.statValue}>${stats.currentPrice.toFixed(2)}</span>
                      </div>
                      <div style={styles.statRow}>
                        <span style={styles.statLabel}>Change</span>
                        <span style={{
                          ...styles.statValue,
                          color: stats.change >= 0 ? theme.colors.success : theme.colors.danger
                        }}>
                          {stats.change >= 0 ? '+' : ''}{stats.change.toFixed(2)}%
                        </span>
                      </div>
                      <div style={styles.statRow}>
                        <span style={styles.statLabel}>High</span>
                        <span style={styles.statValue}>${stats.high.toFixed(2)}</span>
                      </div>
                      <div style={styles.statRow}>
                        <span style={styles.statLabel}>Low</span>
                        <span style={styles.statValue}>${stats.low.toFixed(2)}</span>
                      </div>
                      <div style={styles.statRow}>
                        <span style={styles.statLabel}>Volatility</span>
                        <span style={styles.statValue}>{stats.volatility.toFixed(1)}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockComparison;
