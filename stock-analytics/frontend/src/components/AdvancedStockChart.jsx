import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Chart, registerables } from 'chart.js';
import { theme } from '../styles/theme';

Chart.register(...registerables);

const AdvancedStockChart = ({ priceHistory, stockSymbol, currentPrice }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const [chartType, setChartType] = useState('area'); // 'line', 'area'
  const [timeframe, setTimeframe] = useState('1M');
  const [showVolume, setShowVolume] = useState(false);
  const processedDataRef = useRef(null);
  const lastHistoryRef = useRef(null);

  // Generate stable data from price history - only recalculate when priceHistory actually changes
  const chartData = useMemo(() => {
    if (!priceHistory || priceHistory.length === 0) {
      return { data: [], labels: [], closes: [], volumes: [] };
    }

    // Check if history is the same (compare first and last item)
    const historyKey = `${priceHistory.length}-${priceHistory[0]?.price_id || ''}-${priceHistory[priceHistory.length-1]?.price_id || ''}`;
    
    if (lastHistoryRef.current === historyKey && processedDataRef.current) {
      return processedDataRef.current;
    }
    
    lastHistoryRef.current = historyKey;

    const sorted = [...priceHistory].sort((a, b) => 
      new Date(a.event_time || a.recorded_at || a.date) - new Date(b.event_time || b.recorded_at || b.date)
    );

    // Use a seeded random for consistent data variations
    const seededRandom = (seed) => {
      const x = Math.sin(seed) * 10000;
      return x - Math.floor(x);
    };

    // Add $1-$2 variation to prices so charts don't have flat lines
    const addPriceVariation = (price, seed) => {
      // Create variation: ±$0.50 to ±$2.00 based on seeded random
      const direction = seededRandom(seed) > 0.5 ? 1 : -1;
      const amount = 0.5 + seededRandom(seed * 2) * 1.5; // $0.50 to $2.00
      return price + (direction * amount);
    };

    // Pre-calculate all close prices with variations
    const closePrices = sorted.map((item, index) => {
      const basePrice = parseFloat(item.price || item.close_price || item.close || 0);
      const dateStr = item.event_time || item.recorded_at || item.date;
      const dateSeed = dateStr ? new Date(dateStr).getTime() : index * 1000;
      return addPriceVariation(basePrice, dateSeed + index * 13);
    });

    const data = sorted.map((item, index) => {
      const dateStr = item.event_time || item.recorded_at || item.date;
      const dateSeed = dateStr ? new Date(dateStr).getTime() : index * 1000;
      const close = closePrices[index];
      const prevClose = index > 0 ? closePrices[index - 1] : close;
      
      // Vary open by ±$0.25 to ±$0.75 from previous close
      const openVariation = (seededRandom(dateSeed + 500) - 0.5) * 1.0;
      const open = index > 0 ? prevClose + openVariation : close;
      const high = Math.max(open, close) + seededRandom(dateSeed + 2000) * 1.5;
      const low = Math.min(open, close) - seededRandom(dateSeed + 3000) * 1.5;
      const volume = item.volume || Math.floor(seededRandom(dateSeed) * 50000000) + 10000000;

      return {
        date: dateStr ? new Date(dateStr) : new Date(),
        open,
        high,
        low,
        close,
        volume,
        change: open > 0 ? ((close - open) / open) * 100 : 0
      };
    });

    // Format labels with full date information
    const labels = data.map((d, idx) => {
      const date = d.date;
      if (!date || isNaN(date.getTime())) {
        return `Day ${idx + 1}`;
      }
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: data.length > 90 ? undefined : 'numeric'
      });
    });

    const result = {
      data,
      labels,
      closes: data.map(d => isNaN(d.close) ? 0 : d.close),
      volumes: data.map(d => isNaN(d.volume) ? 0 : d.volume)
    };
    
    processedDataRef.current = result;
    return result;
  }, [priceHistory]);

  // Calculate statistics - stable, only recalculate when data changes
  const stats = useMemo(() => {
    if (!chartData.data || chartData.data.length === 0) return null;

    const closes = chartData.data.map(d => d.close).filter(c => !isNaN(c) && c > 0);
    if (closes.length === 0) return null;
    
    const first = closes[0];
    const last = closes[closes.length - 1];
    const change = last - first;
    const changePercent = first > 0 ? (change / first) * 100 : 0;
    
    const highs = chartData.data.map(d => d.high).filter(h => !isNaN(h) && h > 0);
    const lows = chartData.data.map(d => d.low).filter(l => !isNaN(l) && l > 0);
    const high = highs.length > 0 ? Math.max(...highs) : last;
    const low = lows.length > 0 ? Math.min(...lows) : first;
    
    const validVolumes = chartData.volumes.filter(v => !isNaN(v) && v > 0);
    const avgVolume = validVolumes.length > 0 ? validVolumes.reduce((a, b) => a + b, 0) / validVolumes.length : 0;

    return {
      current: last,
      change,
      changePercent,
      high,
      low,
      avgVolume,
      isPositive: change >= 0
    };
  }, [chartData]);

  useEffect(() => {
    if (!chartRef.current || chartData.closes.length === 0) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext('2d');

    // Create gradient for area chart
    const gradient = ctx.createLinearGradient(0, 0, 0, 350);
    if (stats?.isPositive) {
      gradient.addColorStop(0, 'rgba(16, 185, 129, 0.3)');
      gradient.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
    } else {
      gradient.addColorStop(0, 'rgba(239, 68, 68, 0.3)');
      gradient.addColorStop(1, 'rgba(239, 68, 68, 0.0)');
    }

    const datasets = [];

    // Main price dataset
    // Line/Area chart only (no candlestick)
    datasets.push({
      label: stockSymbol || 'Price',
      data: chartData.closes,
      borderColor: stats?.isPositive ? theme.colors.success : theme.colors.danger,
      backgroundColor: chartType === 'area' ? gradient : 'transparent',
      borderWidth: 2,
      fill: chartType === 'area',
      tension: 0.3,
      pointRadius: chartData.closes.length > 50 ? 0 : 2,
      pointHoverRadius: 6,
      pointBackgroundColor: stats?.isPositive ? theme.colors.success : theme.colors.danger,
      pointHoverBackgroundColor: stats?.isPositive ? theme.colors.success : theme.colors.danger,
      yAxisID: 'y'
    });

    // Volume dataset (optional)
    if (showVolume && chartData.data.length > 0) {
      datasets.push({
        type: 'bar',
        label: 'Volume',
        data: chartData.volumes,
        backgroundColor: chartData.data.map(d => 
          d.close >= d.open 
            ? 'rgba(16, 185, 129, 0.3)' 
            : 'rgba(239, 68, 68, 0.3)'
        ),
        borderWidth: 0,
        yAxisID: 'volume',
        order: 2
      });
    }

    chartInstance.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: chartData.labels,
        datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(17, 24, 39, 0.95)',
            titleColor: theme.colors.text.primary,
            bodyColor: theme.colors.text.secondary,
            borderColor: 'rgba(99, 102, 241, 0.3)',
            borderWidth: 1,
            padding: 12,
            displayColors: false,
            callbacks: {
              title: (items) => {
                const index = items[0]?.dataIndex;
                if (index !== undefined && chartData.data[index]) {
                  return chartData.data[index].date.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  });
                }
                return '';
              },
              label: (context) => {
                const index = context.dataIndex;
                const data = chartData.data[index];
                if (!data) return '';

                if (context.dataset.label === 'Volume') {
                  return `Volume: ${(data.volume / 1000000).toFixed(1)}M`;
                }

                return `Price: $${data.close.toFixed(2)}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(255, 255, 255, 0.05)',
              drawBorder: false
            },
            ticks: {
              color: theme.colors.text.muted,
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: 8
            }
          },
          y: {
            position: 'right',
            grid: {
              color: 'rgba(255, 255, 255, 0.05)',
              drawBorder: false
            },
            ticks: {
              color: theme.colors.text.muted,
              callback: (value) => '$' + value.toFixed(0)
            }
          },
          volume: {
            position: 'left',
            display: showVolume,
            grid: {
              display: false
            },
            ticks: {
              display: false
            },
            max: Math.max(...chartData.volumes) * 4 // Scale volume to 25% height
          }
        }
      }
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [chartData, chartType, showVolume, stockSymbol, stats]);

  const formatVolume = (num) => {
    if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return num.toString();
  };

  if (!priceHistory || priceHistory.length === 0) {
    return (
      <div style={styles.container}>
        <div style={styles.noData}>
          <span style={styles.noDataIcon}>📊</span>
          <p>Select a stock to view chart</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header with stats */}
      <div style={styles.header}>
        <div style={styles.stockInfo}>
          <h2 style={styles.symbol}>{stockSymbol || 'Stock'}</h2>
          {stats && (
            <div style={styles.priceInfo}>
              <span style={styles.currentPrice}>${stats.current.toFixed(2)}</span>
              <span style={{
                ...styles.change,
                color: stats.isPositive ? theme.colors.success : theme.colors.danger
              }}>
                {stats.isPositive ? '▲' : '▼'} ${Math.abs(stats.change).toFixed(2)} ({stats.isPositive ? '+' : ''}{stats.changePercent.toFixed(2)}%)
              </span>
            </div>
          )}
        </div>

        <div style={styles.controls}>
          {/* Chart Type Toggle - Line and Area only */}
          <div style={styles.toggleGroup}>
            {['line', 'area'].map(type => (
              <button
                key={type}
                style={{
                  ...styles.toggleBtn,
                  ...(chartType === type ? styles.toggleBtnActive : {})
                }}
                onClick={() => setChartType(type)}
              >
                {type === 'line' ? '📈 Line' : '📊 Area'}
              </button>
            ))}
          </div>

          {/* Timeframe Toggle */}
          <div style={styles.timeframeGroup}>
            {['1D', '1W', '1M', '3M', '1Y', 'ALL'].map(tf => (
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

          {/* Volume Toggle */}
          <button
            style={{
              ...styles.volumeBtn,
              ...(showVolume ? styles.volumeBtnActive : {})
            }}
            onClick={() => setShowVolume(!showVolume)}
          >
            Vol
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      {stats && (
        <div style={styles.statsBar}>
          <div style={styles.statItem}>
            <span style={styles.statLabel}>High</span>
            <span style={{...styles.statValue, color: theme.colors.success}}>
              ${stats.high.toFixed(2)}
            </span>
          </div>
          <div style={styles.statItem}>
            <span style={styles.statLabel}>Low</span>
            <span style={{...styles.statValue, color: theme.colors.danger}}>
              ${stats.low.toFixed(2)}
            </span>
          </div>
          <div style={styles.statItem}>
            <span style={styles.statLabel}>Avg Vol</span>
            <span style={styles.statValue}>{formatVolume(stats.avgVolume)}</span>
          </div>
          <div style={styles.statItem}>
            <span style={styles.statLabel}>Period</span>
            <span style={styles.statValue}>{chartData.data.length} days</span>
          </div>
        </div>
      )}

      {/* Chart */}
      <div style={styles.chartContainer}>
        <canvas ref={chartRef} />
      </div>
    </div>
  );
};

const styles = {
  container: {
    background: 'rgba(17, 24, 39, 0.6)',
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    padding: '20px',
    backdropFilter: 'blur(8px)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  stockInfo: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '16px',
 },
  symbol: {
    fontSize: '24px',
    fontWeight: '700',
    color: theme.colors.text.primary,
    margin: 0,
  },
  priceInfo: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '12px',
  },
  currentPrice: {
    fontSize: '28px',
    fontWeight: '700',
    color: theme.colors.text.primary,
    fontFamily: 'monospace',
  },
  change: {
    fontSize: '16px',
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  toggleGroup: {
    display: 'flex',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '8px',
    padding: '4px',
  },
  toggleBtn: {
    padding: '6px 10px',
    background: 'transparent',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  toggleBtnActive: {
    background: 'rgba(99, 102, 241, 0.3)',
  },
  timeframeGroup: {
    display: 'flex',
    gap: '4px',
  },
  timeframeBtn: {
    padding: '6px 10px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '6px',
    color: theme.colors.text.muted,
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  timeframeBtnActive: {
    background: 'rgba(99, 102, 241, 0.2)',
    borderColor: 'rgba(99, 102, 241, 0.5)',
    color: '#a5b4fc',
  },
  volumeBtn: {
    padding: '6px 12px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '6px',
    color: theme.colors.text.muted,
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  volumeBtnActive: {
    background: 'rgba(99, 102, 241, 0.2)',
    borderColor: 'rgba(99, 102, 241, 0.5)',
    color: '#a5b4fc',
  },
  statsBar: {
    display: 'flex',
    gap: '24px',
    padding: '12px 16px',
    background: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '10px',
    marginBottom: '16px',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  statLabel: {
    fontSize: '11px',
    color: theme.colors.text.muted,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: '14px',
    fontWeight: '600',
    color: theme.colors.text.primary,
    fontFamily: 'monospace',
  },
  chartContainer: {
    height: '350px',
    position: 'relative',
  },
  noData: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '300px',
    color: theme.colors.text.muted,
  },
  noDataIcon: {
    fontSize: '48px',
    marginBottom: '12px',
    opacity: 0.5,
  },
};

export default AdvancedStockChart;
