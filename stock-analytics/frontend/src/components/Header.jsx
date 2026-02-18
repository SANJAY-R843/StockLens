import React, { useState, useEffect } from 'react';
import { theme } from '../styles/theme';

const Header = ({ onRefresh, isConnected }) => {
  const [marketData, setMarketData] = useState({
    sp500: { value: 5234.56, change: 0.75, prevChange: 0.75 },
    nasdaq: { value: 16432.12, change: 1.23, prevChange: 1.23 },
    dow: { value: 39876.54, change: -0.12, prevChange: -0.12 },
    btc: { value: 67432.00, change: 2.34, prevChange: 2.34 },
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isMarketOpen, setIsMarketOpen] = useState(true);

  // Update time every second
  useEffect(() => {
    const timeInterval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      // Check if market is open (9:30 AM - 4:00 PM EST, Mon-Fri)
      const hours = now.getHours();
      const day = now.getDay();
      const isWeekday = day >= 1 && day <= 5;
      const isDuringHours = hours >= 9 && hours < 16;
      setIsMarketOpen(isWeekday && isDuringHours);
    }, 1000);

    return () => clearInterval(timeInterval);
  }, []);

  // Simulate market data updates with realistic movements
  useEffect(() => {
    const dataInterval = setInterval(() => {
      setMarketData(prev => {
        const updateIndex = (current, volatility = 0.0002) => {
          const momentum = current.change > 0 ? 0.6 : 0.4;
          const direction = Math.random() < momentum ? 1 : -1;
          const change = direction * Math.random() * volatility * current.value;
          const newValue = current.value + change;
          const newChange = current.change + (direction * Math.random() * 0.05);
          
          return {
            value: newValue,
            change: Math.max(-5, Math.min(5, newChange)),
            prevChange: current.change
          };
        };

        return {
          sp500: updateIndex(prev.sp500, 0.0001),
          nasdaq: updateIndex(prev.nasdaq, 0.00015),
          dow: updateIndex(prev.dow, 0.00008),
          btc: updateIndex(prev.btc, 0.0003),
        };
      });
    }, 2000);

    return () => clearInterval(dataInterval);
  }, []);

  const formatNumber = (num, decimals = 2) => {
    return num.toLocaleString('en-US', { 
      minimumFractionDigits: decimals, 
      maximumFractionDigits: decimals 
    });
  };

  const MarketIndex = ({ name, value, change, prefix = '' }) => {
    const isUp = change >= 0;
    return (
      <div style={styles.indexItem}>
        <span style={styles.indexName}>{name}</span>
        <span style={styles.indexValue}>{prefix}{formatNumber(value)}</span>
        <span style={{
          ...styles.indexChange,
          color: isUp ? theme.colors.accent.success : theme.colors.accent.danger
        }}>
          {isUp ? '▲' : '▼'} {Math.abs(change).toFixed(2)}%
        </span>
      </div>
    );
  };

  return (
    <header style={styles.header}>
      {/* Logo Section */}
      <div style={styles.logoSection}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>📈</span>
          <span style={styles.logoText}>StockLens</span>
          <span style={styles.proBadge}>PRO</span>
        </div>
      </div>

      {/* Market Ticker */}
      <div style={styles.marketTicker}>
        <MarketIndex 
          name="S&P 500" 
          value={marketData.sp500.value} 
          change={marketData.sp500.change} 
        />
        <div style={styles.divider} />
        <MarketIndex 
          name="NASDAQ" 
          value={marketData.nasdaq.value} 
          change={marketData.nasdaq.change} 
        />
        <div style={styles.divider} />
        <MarketIndex 
          name="DOW" 
          value={marketData.dow.value} 
          change={marketData.dow.change} 
        />
        <div style={styles.divider} />
        <MarketIndex 
          name="BTC/USD" 
          value={marketData.btc.value} 
          change={marketData.btc.change}
          prefix="$"
        />
      </div>

      {/* Right Section */}
      <div style={styles.rightSection}>
        {/* Connection Status */}
        <div style={styles.connectionStatus}>
          <span style={{
            ...styles.connectionDot,
            backgroundColor: isConnected ? theme.colors.accent.success : theme.colors.accent.warning
          }} />
          <span style={styles.connectionText}>
            {isConnected ? 'Live' : 'Connecting...'}
          </span>
        </div>

        {/* Market Status */}
        <div style={styles.marketStatus}>
          <span style={{
            ...styles.statusDot,
            backgroundColor: isMarketOpen ? theme.colors.accent.success : theme.colors.accent.danger
          }} />
          <span style={{
            ...styles.statusText,
            color: isMarketOpen ? theme.colors.accent.success : theme.colors.accent.danger
          }}>
            {isMarketOpen ? 'Market Open' : 'Market Closed'}
          </span>
        </div>

        {/* Time */}
        <div style={styles.timeContainer}>
          <div style={styles.time}>
            {currentTime.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              second: '2-digit',
              hour12: true
            })}
          </div>
          <div style={styles.date}>
            {currentTime.toLocaleDateString('en-US', { 
              weekday: 'short',
              month: 'short', 
              day: 'numeric'
            })}
          </div>
        </div>

        {/* Refresh Button */}
        <button 
          style={styles.refreshBtn}
          onClick={onRefresh}
          title="Refresh Data"
        >
          🔄
        </button>
      </div>
    </header>
  );
};

const styles = {
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 24px',
    background: 'linear-gradient(180deg, rgba(17, 24, 39, 0.98) 0%, rgba(10, 14, 23, 0.95) 100%)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  logoSection: {
    display: 'flex',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  logoIcon: {
    fontSize: '28px',
  },
  logoText: {
    fontSize: '24px',
    fontWeight: '700',
    background: theme.colors.gradients.primary,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  proBadge: {
    fontSize: '10px',
    fontWeight: '700',
    padding: '2px 6px',
    background: theme.colors.gradients.gold,
    borderRadius: '4px',
    color: '#000',
  },
  marketTicker: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    padding: '10px 24px',
    background: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.05)',
  },
  indexItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  indexName: {
    fontSize: '12px',
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  indexValue: {
    fontSize: '14px',
    color: theme.colors.text.primary,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  indexChange: {
    fontSize: '12px',
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  divider: {
    width: '1px',
    height: '24px',
    background: 'rgba(255, 255, 255, 0.1)',
  },
  rightSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  connectionStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  connectionDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    animation: 'pulse 2s infinite',
  },
  connectionText: {
    fontSize: '12px',
    color: theme.colors.text.secondary,
  },
  marketStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 12px',
    background: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '8px',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    boxShadow: '0 0 10px currentColor',
  },
  statusText: {
    fontSize: '12px',
    fontWeight: '500',
  },
  timeContainer: {
    textAlign: 'right',
  },
  time: {
    fontSize: '16px',
    color: theme.colors.text.primary,
    fontFamily: 'monospace',
    fontWeight: '600',
  },
  date: {
    fontSize: '11px',
    color: theme.colors.text.muted,
  },
  refreshBtn: {
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(99, 102, 241, 0.1)',
    border: '1px solid rgba(99, 102, 241, 0.3)',
    borderRadius: '10px',
    fontSize: '18px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
};

export default Header;
