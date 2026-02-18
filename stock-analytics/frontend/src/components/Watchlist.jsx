import React, { useState, useEffect } from 'react';
import { theme } from '../styles/theme';

// Company domains for logos
const COMPANY_DOMAINS = {
  'AAPL': 'apple.com', 'MSFT': 'microsoft.com', 'GOOGL': 'google.com',
  'AMZN': 'amazon.com', 'NVDA': 'nvidia.com', 'TSLA': 'tesla.com',
  'META': 'meta.com', 'JPM': 'jpmorganchase.com', 'V': 'visa.com',
  'JNJ': 'jnj.com', 'WMT': 'walmart.com', 'MA': 'mastercard.com',
  'PG': 'pg.com', 'HD': 'homedepot.com', 'DIS': 'disney.com',
  'NFLX': 'netflix.com', 'PYPL': 'paypal.com', 'ADBE': 'adobe.com',
  'CRM': 'salesforce.com', 'INTC': 'intel.com', 'AMD': 'amd.com',
};

const getLogoUrl = (symbol) => {
  const domain = COMPANY_DOMAINS[symbol];
  return domain ? `https://logo.clearbit.com/${domain}` : null;
};

const Watchlist = ({ stocks, livePrices, priceChanges, onSelectStock }) => {
  const [watchlist, setWatchlist] = useState([
    { symbol: 'AAPL', name: 'Apple Inc.', alert: { type: 'above', price: 200 } },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', alert: { type: 'below', price: 140 } },
    { symbol: 'MSFT', name: 'Microsoft Corp.', alert: null },
    { symbol: 'NVDA', name: 'NVIDIA Corp.', alert: { type: 'above', price: 800 } },
    { symbol: 'TSLA', name: 'Tesla Inc.', alert: null },
  ]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const getStockData = (symbol) => {
    const stock = stocks?.find(s => s.symbol === symbol);
    if (stock) {
      const price = livePrices?.[stock.stock_id] || 150 + Math.random() * 100;
      const change = priceChanges?.[stock.stock_id] || { percent: (Math.random() - 0.4) * 5, direction: 'up' };
      return { ...stock, price, change: change.percent, direction: change.direction };
    }
    return { price: 150 + Math.random() * 100, change: (Math.random() - 0.4) * 5 };
  };

  const removeFromWatchlist = (symbol) => {
    setWatchlist(prev => prev.filter(item => item.symbol !== symbol));
  };

  const addToWatchlist = (stock) => {
    if (!watchlist.find(w => w.symbol === stock.symbol)) {
      setWatchlist(prev => [...prev, { 
        symbol: stock.symbol, 
        name: stock.company_name,
        alert: null 
      }]);
    }
    setShowAddModal(false);
    setSearchQuery('');
  };

  const filteredStocks = stocks?.filter(s => 
    !watchlist.find(w => w.symbol === s.symbol) &&
    (s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
     s.company_name?.toLowerCase().includes(searchQuery.toLowerCase()))
  ).slice(0, 5);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>
          <span style={styles.icon}>⭐</span>
          Watchlist
          <span style={styles.count}>({watchlist.length})</span>
        </h3>
        <button 
          style={styles.addBtn}
          onClick={() => setShowAddModal(!showAddModal)}
        >
          {showAddModal ? '✕' : '+ Add'}
        </button>
      </div>

      {/* Add Stock Modal */}
      {showAddModal && (
        <div style={styles.addModal}>
          <input
            type="text"
            placeholder="Search stocks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
            autoFocus
          />
          <div style={styles.searchResults}>
            {filteredStocks?.map(stock => (
              <div 
                key={stock.stock_id}
                style={styles.searchItem}
                onClick={() => addToWatchlist(stock)}
              >
                <span style={styles.searchSymbol}>{stock.symbol}</span>
                <span style={styles.searchName}>{stock.company_name}</span>
              </div>
            ))}
            {searchQuery && filteredStocks?.length === 0 && (
              <div style={styles.noResults}>No stocks found</div>
            )}
          </div>
        </div>
      )}

      <div style={styles.list}>
        {watchlist.map((item) => {
          const data = getStockData(item.symbol);
          const isUp = data.change >= 0 || data.direction === 'up';

          return (
            <div 
              key={item.symbol} 
              style={styles.watchlistItem}
              onClick={() => {
                const stock = stocks?.find(s => s.symbol === item.symbol);
                if (stock) onSelectStock(stock);
              }}
            >
              <div style={styles.stockInfo}>
                <StockLogo symbol={item.symbol} />
                <div>
                  <div style={styles.symbol}>{item.symbol}</div>
                  <div style={styles.name}>{item.name}</div>
                  {item.alert && (
                    <div style={styles.alert}>
                      🔔 {item.alert.type === 'above' ? '>' : '<'} ${item.alert.price}
                    </div>
                  )}
                </div>
              </div>
              <div style={styles.priceInfo}>
                <div style={{
                  ...styles.price,
                  color: isUp ? theme.colors.accent.success : theme.colors.accent.danger
                }}>
                  ${data.price.toFixed(2)}
                </div>
                <div style={{
                  ...styles.change,
                  color: isUp ? theme.colors.accent.success : theme.colors.accent.danger
                }}>
                  {isUp ? '▲' : '▼'} {Math.abs(data.change).toFixed(2)}%
                </div>
              </div>
              <button 
                style={styles.removeBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  removeFromWatchlist(item.symbol);
                }}
                title="Remove from watchlist"
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      {watchlist.length === 0 && (
        <div style={styles.empty}>
          <span style={styles.emptyIcon}>📋</span>
          <p style={styles.emptyText}>Your watchlist is empty</p>
          <button 
            style={styles.addFirstBtn}
            onClick={() => setShowAddModal(true)}
          >
            Add your first stock
          </button>
        </div>
      )}
    </div>
  );
};

// Stock Logo Component
const StockLogo = ({ symbol, size = 36 }) => {
  const [hasError, setHasError] = useState(false);
  const logoUrl = getLogoUrl(symbol);

  if (!logoUrl || hasError) {
    return (
      <div style={{
        width: size,
        height: size,
        borderRadius: '8px',
        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.4,
        fontWeight: 'bold',
        color: '#fff',
      }}>
        {symbol.charAt(0)}
      </div>
    );
  }

  return (
    <img
      src={logoUrl}
      alt={symbol}
      style={{
        width: size,
        height: size,
        borderRadius: '8px',
        objectFit: 'contain',
        backgroundColor: '#fff',
      }}
      onError={() => setHasError(true)}
    />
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
    alignItems: 'center',
    marginBottom: '16px',
  },
  title: {
    fontSize: '16px',
    fontWeight: '600',
    color: theme.colors.text.primary,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    margin: 0,
  },
  icon: {
    fontSize: '18px',
  },
  count: {
    fontSize: '12px',
    color: theme.colors.text.muted,
    fontWeight: 'normal',
  },
  addBtn: {
    padding: '6px 12px',
    background: 'rgba(99, 102, 241, 0.2)',
    border: '1px solid rgba(99, 102, 241, 0.3)',
    borderRadius: '8px',
    color: '#a5b4fc',
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  addModal: {
    marginBottom: '16px',
    padding: '12px',
    background: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '10px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
  },
  searchInput: {
    width: '100%',
    padding: '10px 14px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    color: theme.colors.text.primary,
    fontSize: '14px',
    outline: 'none',
    marginBottom: '8px',
  },
  searchResults: {
    maxHeight: '150px',
    overflowY: 'auto',
  },
  searchItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'background 0.2s ease',
  },
  searchSymbol: {
    fontWeight: '600',
    color: theme.colors.accent.primary,
    minWidth: '60px',
  },
  searchName: {
    fontSize: '13px',
    color: theme.colors.text.secondary,
  },
  noResults: {
    padding: '20px',
    textAlign: 'center',
    color: theme.colors.text.muted,
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    maxHeight: '300px',
    overflowY: 'auto',
  },
  watchlistItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px',
    background: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    border: '1px solid transparent',
  },
  stockInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
  },
  symbol: {
    fontSize: '14px',
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  name: {
    fontSize: '11px',
    color: theme.colors.text.muted,
    marginTop: '2px',
  },
  alert: {
    fontSize: '10px',
    color: theme.colors.accent.warning,
    marginTop: '4px',
    padding: '2px 6px',
    background: 'rgba(245, 158, 11, 0.1)',
    borderRadius: '4px',
    display: 'inline-block',
  },
  priceInfo: {
    textAlign: 'right',
    marginRight: '12px',
  },
  price: {
    fontSize: '14px',
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  change: {
    fontSize: '12px',
    fontWeight: '500',
    fontFamily: 'monospace',
  },
  removeBtn: {
    width: '24px',
    height: '24px',
    background: 'rgba(239, 68, 68, 0.1)',
    border: 'none',
    borderRadius: '6px',
    color: theme.colors.accent.danger,
    fontSize: '16px',
    cursor: 'pointer',
    opacity: 0.6,
    transition: 'opacity 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    textAlign: 'center',
    padding: '40px 20px',
  },
  emptyIcon: {
    fontSize: '48px',
    opacity: 0.5,
  },
  emptyText: {
    color: theme.colors.text.muted,
    marginTop: '12px',
  },
  addFirstBtn: {
    marginTop: '16px',
    padding: '10px 20px',
    background: theme.colors.gradients.primary,
    border: 'none',
    borderRadius: '8px',
    color: '#fff',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
};

export default Watchlist;
