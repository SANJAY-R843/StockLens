import React, { useState, useMemo } from 'react';
import { Doughnut, Line } from 'react-chartjs-2';
import { theme, commonStyles } from '../styles/theme';

const Portfolio = ({ stocks, livePrices, priceChanges, onClose }) => {
  const [holdings, setHoldings] = useState(() => {
    const saved = localStorage.getItem('stocklens_portfolio');
    return saved ? JSON.parse(saved) : [];
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newHolding, setNewHolding] = useState({
    stock: null,
    shares: '',
    avgPrice: ''
  });

  const saveHoldings = (newHoldings) => {
    setHoldings(newHoldings);
    localStorage.setItem('stocklens_portfolio', JSON.stringify(newHoldings));
  };

  const addHolding = () => {
    if (!newHolding.stock || !newHolding.shares || !newHolding.avgPrice) return;
    
    const existingIndex = holdings.findIndex(h => h.stock_id === newHolding.stock.stock_id);
    
    if (existingIndex >= 0) {
      // Average down/up existing position
      const existing = holdings[existingIndex];
      const totalShares = parseFloat(existing.shares) + parseFloat(newHolding.shares);
      const totalCost = (existing.shares * existing.avgPrice) + (parseFloat(newHolding.shares) * parseFloat(newHolding.avgPrice));
      const newAvgPrice = totalCost / totalShares;
      
      const updated = [...holdings];
      updated[existingIndex] = {
        ...existing,
        shares: totalShares,
        avgPrice: newAvgPrice
      };
      saveHoldings(updated);
    } else {
      saveHoldings([...holdings, {
        stock_id: newHolding.stock.stock_id,
        symbol: newHolding.stock.symbol,
        company_name: newHolding.stock.company_name,
        shares: parseFloat(newHolding.shares),
        avgPrice: parseFloat(newHolding.avgPrice)
      }]);
    }
    
    setNewHolding({ stock: null, shares: '', avgPrice: '' });
    setShowAddModal(false);
  };

  const removeHolding = (stockId) => {
    saveHoldings(holdings.filter(h => h.stock_id !== stockId));
  };

  const filteredStocks = useMemo(() => {
    if (!searchTerm) return stocks.slice(0, 30);
    return stocks.filter(s => 
      s.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.company_name.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 30);
  }, [stocks, searchTerm]);

  const portfolioStats = useMemo(() => {
    if (holdings.length === 0) return null;

    let totalValue = 0;
    let totalCost = 0;
    let dayChange = 0;
    const holdingsWithStats = [];

    holdings.forEach(holding => {
      const currentPrice = livePrices[holding.stock_id] || holding.avgPrice;
      const change = priceChanges[holding.stock_id] || 0;
      
      const holdingValue = currentPrice * holding.shares;
      const holdingCost = holding.avgPrice * holding.shares;
      const holdingPnL = holdingValue - holdingCost;
      const holdingPnLPercent = ((currentPrice - holding.avgPrice) / holding.avgPrice) * 100;
      const holdingDayChange = (currentPrice * change / 100) * holding.shares;

      totalValue += holdingValue;
      totalCost += holdingCost;
      dayChange += holdingDayChange;

      holdingsWithStats.push({
        ...holding,
        currentPrice,
        value: holdingValue,
        pnl: holdingPnL,
        pnlPercent: holdingPnLPercent,
        dayChange: holdingDayChange,
        allocation: 0 // Will be calculated after totalValue is known
      });
    });

    // Calculate allocations
    holdingsWithStats.forEach(h => {
      h.allocation = (h.value / totalValue) * 100;
    });

    const totalPnL = totalValue - totalCost;
    const totalPnLPercent = ((totalValue - totalCost) / totalCost) * 100;
    const dayChangePercent = (dayChange / (totalValue - dayChange)) * 100;

    return {
      totalValue,
      totalCost,
      totalPnL,
      totalPnLPercent,
      dayChange,
      dayChangePercent,
      holdings: holdingsWithStats.sort((a, b) => b.value - a.value)
    };
  }, [holdings, livePrices, priceChanges]);

  const allocationChartData = useMemo(() => {
    if (!portfolioStats) return null;

    const colors = [
      theme.colors.accent,
      '#f59e0b',
      '#10b981',
      '#ec4899',
      '#8b5cf6',
      '#14b8a6',
      '#f97316',
      '#06b6d4'
    ];

    return {
      labels: portfolioStats.holdings.map(h => h.symbol),
      datasets: [{
        data: portfolioStats.holdings.map(h => h.value),
        backgroundColor: portfolioStats.holdings.map((_, i) => colors[i % colors.length]),
        borderColor: theme.colors.background,
        borderWidth: 2
      }]
    };
  }, [portfolioStats]);

  const allocationChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        display: true,
        position: 'right',
        labels: {
          color: theme.colors.text.secondary,
          usePointStyle: true,
          padding: 15,
          font: { size: 11 }
        }
      },
      tooltip: {
        backgroundColor: theme.colors.card,
        titleColor: theme.colors.text.primary,
        bodyColor: theme.colors.text.secondary,
        callbacks: {
          label: (context) => {
            const value = context.parsed;
            const percent = ((value / portfolioStats.totalValue) * 100).toFixed(1);
            return `${context.label}: $${value.toLocaleString(undefined, { minimumFractionDigits: 2 })} (${percent}%)`;
          }
        }
      }
    }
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
      maxWidth: '1100px',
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
    headerActions: {
      display: 'flex',
      gap: theme.spacing.sm
    },
    addBtn: {
      ...commonStyles.button,
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing.xs
    },
    closeBtn: {
      background: 'none',
      border: 'none',
      color: theme.colors.text.secondary,
      fontSize: '24px',
      cursor: 'pointer',
      padding: theme.spacing.sm
    },
    summaryGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: theme.spacing.md,
      marginBottom: theme.spacing.lg
    },
    summaryCard: {
      ...commonStyles.card,
      padding: theme.spacing.md,
      textAlign: 'center'
    },
    summaryLabel: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.text.muted,
      marginBottom: theme.spacing.xs
    },
    summaryValue: {
      fontSize: theme.fontSize.xl,
      fontWeight: 700,
      color: theme.colors.text.primary
    },
    summaryChange: {
      fontSize: theme.fontSize.sm,
      marginTop: theme.spacing.xs
    },
    content: {
      display: 'grid',
      gridTemplateColumns: '350px 1fr',
      gap: theme.spacing.lg
    },
    chartSection: {
      ...commonStyles.card,
      padding: theme.spacing.md,
      height: '300px'
    },
    holdingsSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing.sm
    },
    holdingCard: {
      ...commonStyles.card,
      padding: theme.spacing.md,
      display: 'grid',
      gridTemplateColumns: '1fr auto auto auto',
      alignItems: 'center',
      gap: theme.spacing.md
    },
    holdingInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing.sm
    },
    holdingLogo: {
      width: '32px',
      height: '32px',
      borderRadius: theme.borderRadius.sm,
      objectFit: 'contain',
      backgroundColor: theme.colors.card
    },
    holdingSymbol: {
      fontSize: theme.fontSize.md,
      fontWeight: 600,
      color: theme.colors.text.primary
    },
    holdingShares: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.text.muted
    },
    holdingValue: {
      textAlign: 'right'
    },
    holdingPrice: {
      fontSize: theme.fontSize.md,
      fontWeight: 600,
      color: theme.colors.text.primary
    },
    holdingPnL: {
      fontSize: theme.fontSize.sm
    },
    holdingAllocation: {
      width: '60px',
      textAlign: 'center'
    },
    allocationBar: {
      height: '4px',
      backgroundColor: theme.colors.border,
      borderRadius: theme.borderRadius.full,
      overflow: 'hidden',
      marginTop: theme.spacing.xs
    },
    allocationFill: {
      height: '100%',
      backgroundColor: theme.colors.accent,
      transition: 'width 0.3s ease'
    },
    removeBtn: {
      background: 'none',
      border: 'none',
      color: theme.colors.text.muted,
      cursor: 'pointer',
      fontSize: '18px',
      padding: theme.spacing.xs,
      opacity: 0.5,
      transition: 'opacity 0.2s'
    },
    emptyState: {
      textAlign: 'center',
      padding: theme.spacing.xl,
      color: theme.colors.text.muted
    },
    addModal: {
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      ...commonStyles.glassCard,
      padding: theme.spacing.lg,
      width: '400px',
      zIndex: 1001
    },
    addModalTitle: {
      fontSize: theme.fontSize.lg,
      fontWeight: 600,
      color: theme.colors.text.primary,
      marginBottom: theme.spacing.md
    },
    formGroup: {
      marginBottom: theme.spacing.md
    },
    formLabel: {
      display: 'block',
      fontSize: theme.fontSize.sm,
      color: theme.colors.text.secondary,
      marginBottom: theme.spacing.xs
    },
    formInput: {
      ...commonStyles.input,
      width: '100%'
    },
    stockSelector: {
      position: 'relative'
    },
    stockDropdown: {
      position: 'absolute',
      top: '100%',
      left: 0,
      right: 0,
      backgroundColor: theme.colors.card,
      border: `1px solid ${theme.colors.border}`,
      borderRadius: theme.borderRadius.md,
      maxHeight: '200px',
      overflow: 'auto',
      zIndex: 10
    },
    stockOption: {
      padding: theme.spacing.sm,
      cursor: 'pointer',
      display: 'flex',
      gap: theme.spacing.sm,
      alignItems: 'center',
      transition: 'background-color 0.15s'
    },
    formActions: {
      display: 'flex',
      gap: theme.spacing.sm,
      justifyContent: 'flex-end',
      marginTop: theme.spacing.lg
    },
    cancelBtn: {
      padding: `${theme.spacing.sm} ${theme.spacing.lg}`,
      backgroundColor: 'transparent',
      border: `1px solid ${theme.colors.border}`,
      color: theme.colors.text.secondary,
      borderRadius: theme.borderRadius.md,
      cursor: 'pointer'
    },
    submitBtn: {
      ...commonStyles.button
    }
  };

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <div style={styles.title}>
            <span>💼</span>
            Portfolio Tracker
          </div>
          <div style={styles.headerActions}>
            <button style={styles.addBtn} onClick={() => setShowAddModal(true)}>
              <span>+</span> Add Position
            </button>
            <button style={styles.closeBtn} onClick={onClose}>×</button>
          </div>
        </div>

        {portfolioStats ? (
          <>
            <div style={styles.summaryGrid}>
              <div style={styles.summaryCard}>
                <div style={styles.summaryLabel}>Total Value</div>
                <div style={styles.summaryValue}>
                  ${portfolioStats.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
              <div style={styles.summaryCard}>
                <div style={styles.summaryLabel}>Total P&L</div>
                <div style={{
                  ...styles.summaryValue,
                  color: portfolioStats.totalPnL >= 0 ? theme.colors.success : theme.colors.danger
                }}>
                  {portfolioStats.totalPnL >= 0 ? '+' : ''}${portfolioStats.totalPnL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div style={{
                  ...styles.summaryChange,
                  color: portfolioStats.totalPnLPercent >= 0 ? theme.colors.success : theme.colors.danger
                }}>
                  {portfolioStats.totalPnLPercent >= 0 ? '+' : ''}{portfolioStats.totalPnLPercent.toFixed(2)}%
                </div>
              </div>
              <div style={styles.summaryCard}>
                <div style={styles.summaryLabel}>Day Change</div>
                <div style={{
                  ...styles.summaryValue,
                  color: portfolioStats.dayChange >= 0 ? theme.colors.success : theme.colors.danger
                }}>
                  {portfolioStats.dayChange >= 0 ? '+' : ''}${portfolioStats.dayChange.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div style={{
                  ...styles.summaryChange,
                  color: portfolioStats.dayChangePercent >= 0 ? theme.colors.success : theme.colors.danger
                }}>
                  {portfolioStats.dayChangePercent >= 0 ? '+' : ''}{portfolioStats.dayChangePercent.toFixed(2)}%
                </div>
              </div>
              <div style={styles.summaryCard}>
                <div style={styles.summaryLabel}>Positions</div>
                <div style={styles.summaryValue}>{holdings.length}</div>
              </div>
            </div>

            <div style={styles.content}>
              <div style={styles.chartSection}>
                {allocationChartData && (
                  <Doughnut data={allocationChartData} options={allocationChartOptions} />
                )}
              </div>

              <div style={styles.holdingsSection}>
                {portfolioStats.holdings.map(holding => (
                  <div key={holding.stock_id} style={styles.holdingCard}>
                    <div style={styles.holdingInfo}>
                      <img
                        src={`https://logo.clearbit.com/${holding.company_name?.split(' ')[0].toLowerCase()}.com`}
                        alt=""
                        style={styles.holdingLogo}
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                      <div>
                        <div style={styles.holdingSymbol}>{holding.symbol}</div>
                        <div style={styles.holdingShares}>
                          {holding.shares.toLocaleString()} shares @ ${holding.avgPrice.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    
                    <div style={styles.holdingValue}>
                      <div style={styles.holdingPrice}>
                        ${holding.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div style={{
                        ...styles.holdingPnL,
                        color: holding.pnl >= 0 ? theme.colors.success : theme.colors.danger
                      }}>
                        {holding.pnl >= 0 ? '+' : ''}${holding.pnl.toFixed(2)} ({holding.pnlPercent >= 0 ? '+' : ''}{holding.pnlPercent.toFixed(2)}%)
                      </div>
                    </div>

                    <div style={styles.holdingAllocation}>
                      <div style={{ fontSize: theme.fontSize.sm, color: theme.colors.text.secondary }}>
                        {holding.allocation.toFixed(1)}%
                      </div>
                      <div style={styles.allocationBar}>
                        <div style={{
                          ...styles.allocationFill,
                          width: `${holding.allocation}%`
                        }} />
                      </div>
                    </div>

                    <button
                      style={styles.removeBtn}
                      onClick={() => removeHolding(holding.stock_id)}
                      onMouseEnter={(e) => e.target.style.opacity = 1}
                      onMouseLeave={(e) => e.target.style.opacity = 0.5}
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div style={styles.emptyState}>
            <div style={{ fontSize: '64px', marginBottom: theme.spacing.md }}>💼</div>
            <div style={{ fontSize: theme.fontSize.lg, marginBottom: theme.spacing.sm }}>
              Your portfolio is empty
            </div>
            <div style={{ marginBottom: theme.spacing.lg }}>
              Add your first position to start tracking your investments
            </div>
            <button style={styles.addBtn} onClick={() => setShowAddModal(true)}>
              + Add Position
            </button>
          </div>
        )}

        {showAddModal && (
          <>
            <div 
              style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000 }}
              onClick={() => setShowAddModal(false)}
            />
            <div style={styles.addModal}>
              <div style={styles.addModalTitle}>Add Position</div>
              
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Stock</label>
                <div style={styles.stockSelector}>
                  <input
                    type="text"
                    placeholder="Search for a stock..."
                    value={newHolding.stock ? newHolding.stock.symbol : searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setNewHolding({ ...newHolding, stock: null });
                    }}
                    style={styles.formInput}
                  />
                  {searchTerm && !newHolding.stock && (
                    <div style={styles.stockDropdown}>
                      {filteredStocks.map(stock => (
                        <div
                          key={stock.stock_id}
                          style={styles.stockOption}
                          onClick={() => {
                            setNewHolding({ ...newHolding, stock });
                            setSearchTerm('');
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = theme.colors.hover}
                          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                        >
                          <span style={{ fontWeight: 600 }}>{stock.symbol}</span>
                          <span style={{ color: theme.colors.text.muted, fontSize: theme.fontSize.sm }}>
                            {stock.company_name}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Number of Shares</label>
                <input
                  type="number"
                  placeholder="e.g., 100"
                  value={newHolding.shares}
                  onChange={(e) => setNewHolding({ ...newHolding, shares: e.target.value })}
                  style={styles.formInput}
                  min="0"
                  step="any"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Average Price per Share</label>
                <input
                  type="number"
                  placeholder="e.g., 150.00"
                  value={newHolding.avgPrice}
                  onChange={(e) => setNewHolding({ ...newHolding, avgPrice: e.target.value })}
                  style={styles.formInput}
                  min="0"
                  step="0.01"
                />
              </div>

              <div style={styles.formActions}>
                <button style={styles.cancelBtn} onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button 
                  style={{
                    ...styles.submitBtn,
                    opacity: (!newHolding.stock || !newHolding.shares || !newHolding.avgPrice) ? 0.5 : 1
                  }}
                  onClick={addHolding}
                  disabled={!newHolding.stock || !newHolding.shares || !newHolding.avgPrice}
                >
                  Add Position
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Portfolio;
