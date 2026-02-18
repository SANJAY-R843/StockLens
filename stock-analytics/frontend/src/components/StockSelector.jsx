import React, { useState, useMemo } from 'react';

// Company domain mappings for logo fetching
const COMPANY_DOMAINS = {
    // Technology
    'AAPL': 'apple.com', 'MSFT': 'microsoft.com', 'GOOGL': 'google.com', 'GOOG': 'google.com',
    'META': 'meta.com', 'AMZN': 'amazon.com', 'NVDA': 'nvidia.com', 'TSLA': 'tesla.com',
    'AMD': 'amd.com', 'INTC': 'intel.com', 'CRM': 'salesforce.com', 'ORCL': 'oracle.com',
    'CSCO': 'cisco.com', 'IBM': 'ibm.com', 'ADBE': 'adobe.com', 'NFLX': 'netflix.com',
    'PYPL': 'paypal.com', 'QCOM': 'qualcomm.com', 'TXN': 'ti.com', 'AVGO': 'broadcom.com',
    'NOW': 'servicenow.com', 'INTU': 'intuit.com', 'AMAT': 'appliedmaterials.com',
    'MU': 'micron.com', 'LRCX': 'lamresearch.com', 'ADI': 'analog.com', 'KLAC': 'kla.com',
    'SNPS': 'synopsys.com', 'CDNS': 'cadence.com', 'MRVL': 'marvell.com', 'FTNT': 'fortinet.com',
    'PANW': 'paloaltonetworks.com', 'WDAY': 'workday.com', 'TEAM': 'atlassian.com',
    'ZS': 'zscaler.com', 'CRWD': 'crowdstrike.com', 'DDOG': 'datadoghq.com', 'NET': 'cloudflare.com',
    'SNOW': 'snowflake.com', 'MDB': 'mongodb.com', 'PLTR': 'palantir.com', 'U': 'unity.com',
    'RBLX': 'roblox.com', 'COIN': 'coinbase.com', 'SQ': 'squareup.com', 'SHOP': 'shopify.com',
    'SPOT': 'spotify.com', 'UBER': 'uber.com', 'LYFT': 'lyft.com', 'ABNB': 'airbnb.com',
    'DOCU': 'docusign.com', 'ZM': 'zoom.us', 'TWLO': 'twilio.com', 'OKTA': 'okta.com',
    'SPLK': 'splunk.com', 'VEEV': 'veeva.com', 'ANSS': 'ansys.com', 'CPRT': 'copart.com',
    'MCHP': 'microchip.com', 'ON': 'onsemi.com', 'SWKS': 'skyworksinc.com', 'MPWR': 'monolithicpower.com',
    'NXPI': 'nxp.com', 'XLNX': 'xilinx.com', 'KEYS': 'keysight.com', 'TER': 'teradyne.com',
    'CTSH': 'cognizant.com', 'HPQ': 'hp.com', 'HPE': 'hpe.com', 'DELL': 'dell.com',
    'WDC': 'westerndigital.com', 'STX': 'seagate.com', 'NTAP': 'netapp.com', 'VMW': 'vmware.com',
    // Financial Services
    'JPM': 'jpmorganchase.com', 'BAC': 'bankofamerica.com', 'WFC': 'wellsfargo.com',
    'GS': 'goldmansachs.com', 'MS': 'morganstanley.com', 'C': 'citigroup.com',
    'BLK': 'blackrock.com', 'SCHW': 'schwab.com', 'AXP': 'americanexpress.com',
    'V': 'visa.com', 'MA': 'mastercard.com', 'COF': 'capitalone.com', 'USB': 'usbank.com',
    'PNC': 'pnc.com', 'TFC': 'truist.com', 'BK': 'bnymellon.com', 'STT': 'statestreet.com',
    'SPGI': 'spglobal.com', 'MCO': 'moodys.com', 'ICE': 'ice.com', 'CME': 'cmegroup.com',
    'CB': 'chubb.com', 'MMC': 'mmc.com', 'AON': 'aon.com', 'MET': 'metlife.com',
    'PRU': 'prudential.com', 'AFL': 'aflac.com', 'ALL': 'allstate.com', 'TRV': 'travelers.com',
    'AIG': 'aig.com', 'CINF': 'cinfin.com', 'HIG': 'thehartford.com', 'PGR': 'progressive.com',
    // Healthcare
    'JNJ': 'jnj.com', 'UNH': 'unitedhealthgroup.com', 'PFE': 'pfizer.com', 'ABBV': 'abbvie.com',
    'MRK': 'merck.com', 'LLY': 'lilly.com', 'TMO': 'thermofisher.com', 'ABT': 'abbott.com',
    'DHR': 'danaher.com', 'BMY': 'bms.com', 'AMGN': 'amgen.com', 'MDT': 'medtronic.com',
    'GILD': 'gilead.com', 'CVS': 'cvs.com', 'ISRG': 'intuitive.com', 'SYK': 'stryker.com',
    'REGN': 'regeneron.com', 'VRTX': 'vrtx.com', 'ZTS': 'zoetis.com', 'BDX': 'bd.com',
    'BSX': 'bostonscientific.com', 'EW': 'edwards.com', 'MRNA': 'modernatx.com', 'BIIB': 'biogen.com',
    'HUM': 'humana.com', 'CNC': 'centene.com', 'CI': 'cigna.com', 'ELV': 'elevancehealth.com',
    'HCA': 'hcahealthcare.com', 'DXCM': 'dexcom.com', 'IDXX': 'idexx.com', 'IQV': 'iqvia.com',
    'MTD': 'mt.com', 'A': 'agilent.com', 'WAT': 'waters.com', 'PKI': 'perkinelmer.com',
    // Consumer & Retail
    'WMT': 'walmart.com', 'HD': 'homedepot.com', 'COST': 'costco.com', 'TGT': 'target.com',
    'LOW': 'lowes.com', 'MCD': 'mcdonalds.com', 'SBUX': 'starbucks.com', 'NKE': 'nike.com',
    'DIS': 'disney.com', 'KO': 'coca-cola.com', 'PEP': 'pepsico.com', 'PG': 'pg.com',
    'PM': 'pmi.com', 'MO': 'altria.com', 'MDLZ': 'mondelezinternational.com', 'KHC': 'kraftheinzcompany.com',
    'GIS': 'generalmills.com', 'K': 'kelloggs.com', 'CAG': 'conagrabrands.com', 'CPB': 'campbells.com',
    'SJM': 'jmsmucker.com', 'HSY': 'thehersheycompany.com', 'CL': 'colgatepalmolive.com',
    'EL': 'esteelauder.com', 'KMB': 'kimberly-clark.com', 'CLX': 'clorox.com',
    // Energy
    'XOM': 'exxonmobil.com', 'CVX': 'chevron.com', 'COP': 'conocophillips.com', 'SLB': 'slb.com',
    'EOG': 'eogresources.com', 'PXD': 'pxd.com', 'MPC': 'marathonpetroleum.com', 'PSX': 'phillips66.com',
    'VLO': 'valero.com', 'OXY': 'oxy.com', 'HAL': 'halliburton.com', 'BKR': 'bakerhughes.com',
    // Communication
    'T': 'att.com', 'VZ': 'verizon.com', 'TMUS': 't-mobile.com', 'CMCSA': 'comcast.com',
    'CHTR': 'charter.com', 'ATVI': 'activision.com', 'EA': 'ea.com', 'TTWO': 'take2games.com',
    // Industrials
    'BA': 'boeing.com', 'CAT': 'caterpillar.com', 'GE': 'ge.com', 'HON': 'honeywell.com',
    'UPS': 'ups.com', 'RTX': 'rtx.com', 'LMT': 'lockheedmartin.com', 'DE': 'deere.com',
    'MMM': '3m.com', 'UNP': 'up.com', 'FDX': 'fedex.com', 'EMR': 'emerson.com',
    // Real Estate
    'AMT': 'americantower.com', 'PLD': 'prologis.com', 'CCI': 'crowncastle.com',
    'EQIX': 'equinix.com', 'SPG': 'simon.com', 'O': 'realtyincome.com',
    // Utilities
    'NEE': 'nexteraenergy.com', 'DUK': 'duke-energy.com', 'SO': 'southerncompany.com',
    'D': 'dominionenergy.com', 'AEP': 'aep.com'
};

// Get logo URL for a stock
const getLogoUrl = (symbol) => {
    const domain = COMPANY_DOMAINS[symbol];
    if (domain) {
        return `https://logo.clearbit.com/${domain}`;
    }
    return null;
};

// Stock Logo component with fallback
const StockLogo = ({ symbol, size = 32 }) => {
    const [hasError, setHasError] = React.useState(false);
    const logoUrl = getLogoUrl(symbol);
    
    const placeholderStyle = {
        width: size,
        height: size,
        borderRadius: '6px',
        backgroundColor: '#0f3460',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.45,
        fontWeight: 'bold',
        color: '#00d9ff',
        flexShrink: 0
    };
    
    const imgStyle = {
        width: size,
        height: size,
        borderRadius: '6px',
        objectFit: 'contain',
        backgroundColor: '#fff',
        flexShrink: 0
    };
    
    if (!logoUrl || hasError) {
        return (
            <div style={placeholderStyle}>
                {symbol.charAt(0)}
            </div>
        );
    }
    
    return (
        <img 
            src={logoUrl} 
            alt={symbol}
            style={imgStyle}
            onError={() => setHasError(true)}
        />
    );
};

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
    sectorGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
        gap: '8px',
        marginBottom: '16px'
    },
    sectorButton: {
        padding: '10px 8px',
        fontSize: '11px',
        fontWeight: 'bold',
        backgroundColor: '#16213e',
        color: '#888',
        border: '1px solid transparent',
        borderRadius: '8px',
        cursor: 'pointer',
        textAlign: 'center',
        transition: 'all 0.2s'
    },
    sectorButtonActive: {
        backgroundColor: '#0f3460',
        color: '#00d9ff',
        border: '1px solid #00d9ff'
    },
    sectorCount: {
        display: 'block',
        fontSize: '16px',
        fontWeight: 'bold',
        marginBottom: '2px',
        color: '#00d9ff'
    },
    sectorName: {
        fontSize: '10px',
        textTransform: 'uppercase'
    },
    stocksList: {
        maxHeight: '300px',
        overflowY: 'auto',
        backgroundColor: '#16213e',
        borderRadius: '8px',
        padding: '8px'
    },
    stockItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 12px',
        marginBottom: '4px',
        backgroundColor: '#1a1a2e',
        borderRadius: '6px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        border: '1px solid transparent'
    },
    stockItemSelected: {
        border: '1px solid #00d9ff',
        backgroundColor: '#0f3460'
    },
    stockSymbol: {
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#00d9ff'
    },
    stockName: {
        fontSize: '11px',
        color: '#888',
        marginTop: '2px'
    },
    stockNameInline: {
        fontSize: '12px',
        fontWeight: 'normal',
        color: '#888'
    },
    stockSector: {
        fontSize: '10px',
        color: '#666',
        backgroundColor: '#24272b',
        padding: '3px 8px',
        borderRadius: '10px'
    },
    searchInput: {
        width: '100%',
        padding: '10px 14px',
        fontSize: '14px',
        backgroundColor: '#16213e',
        color: '#e0e0e0',
        border: '1px solid #0f3460',
        borderRadius: '8px',
        marginBottom: '12px',
        outline: 'none'
    },
    selectedInfo: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '16px',
        padding: '16px',
        backgroundColor: '#0f3460',
        borderRadius: '8px',
        border: '1px solid #00d9ff'
    },
    selectedSymbol: {
        fontSize: '28px',
        fontWeight: 'bold',
        color: '#00d9ff'
    },
    selectedName: {
        fontSize: '14px',
        color: '#888',
        marginTop: '4px'
    },
    selectedNameInline: {
        fontSize: '16px',
        fontWeight: 'normal',
        color: '#888'
    },
    selectedSector: {
        fontSize: '12px',
        color: '#00d9ff',
        backgroundColor: 'rgba(0, 217, 255, 0.1)',
        padding: '6px 14px',
        borderRadius: '20px',
        border: '1px solid #00d9ff'
    },
    noStocks: {
        textAlign: 'center',
        padding: '20px',
        color: '#666'
    },
    allButton: {
        backgroundColor: '#0f3460',
        color: '#00d9ff'
    }
};

// Sector color coding
const SECTOR_COLORS = {
    'Technology': '#00d9ff',
    'Healthcare': '#00ff88',
    'Financial Services': '#ffaa00',
    'Consumer Discretionary': '#ff6b6b',
    'Consumer Staples': '#c792ea',
    'Energy': '#f78c6c',
    'Industrials': '#82aaff',
    'Communication Services': '#ff79c6',
    'Real Estate': '#8be9fd',
    'Utilities': '#50fa7b',
    'Materials': '#ffb86c',
    'Automotive': '#bd93f9',
    'Consumer Cyclical': '#ff5555'
};

// Get simulated trend for demo (replace with real data when available)
const getStockTrend = (stockId) => {
    // Simulate based on stock_id for consistent display
    return Math.sin(stockId * 0.7) > 0 ? 'up' : 'down';
};

const TrendArrow = ({ direction, size = 14 }) => {
    const isUp = direction === 'up';
    return (
        <span style={{
            color: isUp ? '#00ff88' : '#ff4444',
            fontSize: size,
            fontWeight: 'bold',
            marginLeft: '4px'
        }}>
            {isUp ? '▲' : '▼'}
        </span>
    );
};

const StockSelector = ({ stocks, selectedStock, onSelectStock, loading }) => {
    const [selectedSector, setSelectedSector] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');

    // Group stocks by sector
    const sectorGroups = useMemo(() => {
        const groups = {};
        stocks.forEach(stock => {
            const sector = stock.sector || 'Other';
            if (!groups[sector]) {
                groups[sector] = [];
            }
            groups[sector].push(stock);
        });
        
        // Sort sectors by count (descending)
        const sortedSectors = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length);
        const sortedGroups = {};
        sortedSectors.forEach(sector => {
            sortedGroups[sector] = groups[sector].sort((a, b) => a.symbol.localeCompare(b.symbol));
        });
        
        return sortedGroups;
    }, [stocks]);

    // Filter stocks based on sector and search
    const filteredStocks = useMemo(() => {
        let result = stocks;
        
        if (selectedSector !== 'All') {
            result = result.filter(s => s.sector === selectedSector);
        }
        
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(s => 
                s.symbol.toLowerCase().includes(query) ||
                s.company_name?.toLowerCase().includes(query)
            );
        }
        
        return result.sort((a, b) => a.symbol.localeCompare(b.symbol));
    }, [stocks, selectedSector, searchQuery]);

    const handleStockClick = (stock) => {
        onSelectStock(stock);
    };

    const sectors = ['All', ...Object.keys(sectorGroups)];

    return (
        <div style={styles.container}>
            <div style={styles.title}>
                Select Stock
                <span style={{ fontSize: '12px', color: '#666', marginLeft: '8px' }}>
                    ({stocks.length} total)
                </span>
            </div>

            {/* Search Input */}
            <input
                type="text"
                placeholder="🔍 Search by symbol or name..."
                style={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />

            {/* Sector Filter Buttons */}
            <div style={styles.sectorGrid}>
                {sectors.map(sector => {
                    const count = sector === 'All' ? stocks.length : (sectorGroups[sector]?.length || 0);
                    const isActive = selectedSector === sector;
                    
                    return (
                        <button
                            key={sector}
                            style={{
                                ...styles.sectorButton,
                                ...(isActive ? styles.sectorButtonActive : {}),
                                ...(sector === 'All' && !isActive ? styles.allButton : {})
                            }}
                            onClick={() => setSelectedSector(sector)}
                        >
                            <span style={{
                                ...styles.sectorCount,
                                color: isActive ? '#00d9ff' : (SECTOR_COLORS[sector] || '#888')
                            }}>
                                {count}
                            </span>
                            <span style={styles.sectorName}>
                                {sector === 'All' ? 'All Sectors' : sector.replace(' Services', '').replace('Consumer ', '')}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Stocks List */}
            <div style={styles.stocksList}>
                {loading ? (
                    <div style={styles.noStocks}>Loading stocks...</div>
                ) : filteredStocks.length === 0 ? (
                    <div style={styles.noStocks}>No stocks found</div>
                ) : (
                    filteredStocks.map(stock => (
                        <div
                            key={stock.stock_id}
                            style={{
                                ...styles.stockItem,
                                ...(selectedStock?.stock_id === stock.stock_id ? styles.stockItemSelected : {})
                            }}
                            onClick={() => handleStockClick(stock)}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <StockLogo symbol={stock.symbol} size={32} />
                                <div>
                                    <div style={styles.stockSymbol}>
                                        {stock.symbol}
                                        <TrendArrow direction={getStockTrend(stock.stock_id)} size={12} />
                                        <span style={styles.stockNameInline}> - {stock.company_name}</span>
                                    </div>
                                </div>
                            </div>
                            <div style={{
                                ...styles.stockSector,
                                backgroundColor: `${SECTOR_COLORS[stock.sector] || '#666'}20`,
                                color: SECTOR_COLORS[stock.sector] || '#666'
                            }}>
                                {stock.sector?.replace(' Services', '').replace('Consumer ', '') || 'Other'}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Selected Stock Info */}
            {selectedStock && (
                <div style={styles.selectedInfo}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <StockLogo symbol={selectedStock.symbol} size={48} />
                        <div>
                            <div style={styles.selectedSymbol}>
                                {selectedStock.symbol}
                                <TrendArrow direction={getStockTrend(selectedStock.stock_id)} size={18} />
                                <span style={styles.selectedNameInline}> - {selectedStock.company_name}</span>
                            </div>
                        </div>
                    </div>
                    <div style={{
                        ...styles.selectedSector,
                        borderColor: SECTOR_COLORS[selectedStock.sector] || '#00d9ff',
                        color: SECTOR_COLORS[selectedStock.sector] || '#00d9ff',
                        backgroundColor: `${SECTOR_COLORS[selectedStock.sector] || '#00d9ff'}15`
                    }}>
                        {selectedStock.sector}
                    </div>
                </div>
            )}
        </div>
    );
};

export default StockSelector;
