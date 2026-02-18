import React, { useState, useEffect } from 'react';
import { performanceAPI } from '../services/api';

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
    summaryGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        gap: '12px',
        marginBottom: '20px',
        padding: '16px',
        backgroundColor: '#16213e',
        borderRadius: '8px'
    },
    summaryItem: {
        textAlign: 'center'
    },
    summaryLabel: {
        fontSize: '11px',
        color: '#888',
        textTransform: 'uppercase',
        marginBottom: '4px'
    },
    summaryValue: {
        fontSize: '20px',
        fontWeight: 'bold',
        color: '#00d9ff'
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        marginBottom: '20px'
    },
    statCard: {
        backgroundColor: '#16213e',
        borderRadius: '8px',
        padding: '16px'
    },
    queryName: {
        fontSize: '13px',
        color: '#00d9ff',
        marginBottom: '12px',
        fontWeight: 'bold',
        wordBreak: 'break-all'
    },
    statRow: {
        display: 'flex',
        justifyContent: 'space-between',
        padding: '6px 0',
        fontSize: '13px',
        borderBottom: '1px solid #0f3460'
    },
    statLabel: {
        color: '#888'
    },
    statValue: {
        color: '#e0e0e0',
        fontWeight: 'bold'
    },
    fast: {
        color: '#00ff88'
    },
    medium: {
        color: '#ffaa00'
    },
    slow: {
        color: '#ff4444'
    },
    comparisonTable: {
        width: '100%',
        borderCollapse: 'collapse',
        marginTop: '16px'
    },
    th: {
        textAlign: 'left',
        padding: '12px',
        borderBottom: '1px solid #0f3460',
        color: '#888',
        fontSize: '12px',
        textTransform: 'uppercase'
    },
    td: {
        padding: '12px',
        borderBottom: '1px solid #0f3460',
        fontSize: '14px',
        color: '#e0e0e0'
    },
    indexBadge: {
        display: 'inline-block',
        padding: '2px 8px',
        borderRadius: '4px',
        fontSize: '11px',
        fontWeight: 'bold'
    },
    hasIndex: {
        backgroundColor: 'rgba(0, 255, 136, 0.2)',
        color: '#00ff88'
    },
    noIndex: {
        backgroundColor: 'rgba(255, 68, 68, 0.2)',
        color: '#ff4444'
    },
    loading: {
        textAlign: 'center',
        padding: '40px',
        color: '#666'
    },
    noData: {
        textAlign: 'center',
        padding: '40px',
        color: '#666'
    }
};

const PerformancePanel = () => {
    const [stats, setStats] = useState([]);
    const [comparison, setComparison] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, compRes] = await Promise.all([
                    performanceAPI.getStats(),
                    performanceAPI.getIndexComparison()
                ]);
                setStats(statsRes.data?.data || []);
                setComparison(compRes.data?.data || []);
                setError(null);
            } catch (err) {
                console.error('Failed to fetch performance data:', err);
                setError('Failed to load performance data');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
        
        // Refresh every 30 seconds
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    const getSpeedStyle = (ms) => {
        const time = parseFloat(ms);
        if (time < 50) return styles.fast;
        if (time < 200) return styles.medium;
        return styles.slow;
    };

    const formatQueryName = (name) => {
        return name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    };

    // Calculate summary statistics
    const totalExecutions = stats.reduce((sum, s) => sum + parseInt(s.execution_count || 0), 0);
    const avgQueryTime = stats.length > 0 
        ? (stats.reduce((sum, s) => sum + parseFloat(s.avg_time_ms || 0), 0) / stats.length).toFixed(1)
        : 0;
    const fastestQuery = stats.length > 0 
        ? Math.min(...stats.map(s => parseFloat(s.min_time_ms || 0)))
        : 0;
    const slowestQuery = stats.length > 0 
        ? Math.max(...stats.map(s => parseFloat(s.max_time_ms || 0)))
        : 0;

    if (loading) {
        return (
            <div style={styles.container}>
                <div style={styles.title}>Query Performance</div>
                <div style={styles.loading}>Loading performance data...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={styles.container}>
                <div style={styles.title}>Query Performance</div>
                <div style={styles.noData}>{error}</div>
            </div>
        );
    }

    if (stats.length === 0) {
        return (
            <div style={styles.container}>
                <div style={styles.title}>Query Performance</div>
                <div style={styles.noData}>No performance data yet. Query some stocks to see metrics.</div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.title}>Query Performance</div>
            
            {/* Summary Stats */}
            <div style={styles.summaryGrid}>
                <div style={styles.summaryItem}>
                    <div style={styles.summaryLabel}>Total Queries</div>
                    <div style={styles.summaryValue}>{totalExecutions.toLocaleString()}</div>
                </div>
                <div style={styles.summaryItem}>
                    <div style={styles.summaryLabel}>Query Types</div>
                    <div style={styles.summaryValue}>{stats.length}</div>
                </div>
                <div style={styles.summaryItem}>
                    <div style={styles.summaryLabel}>Avg Time</div>
                    <div style={{ ...styles.summaryValue, ...getSpeedStyle(avgQueryTime) }}>{avgQueryTime}ms</div>
                </div>
                <div style={styles.summaryItem}>
                    <div style={styles.summaryLabel}>Fastest</div>
                    <div style={{ ...styles.summaryValue, ...styles.fast }}>{fastestQuery}ms</div>
                </div>
                <div style={styles.summaryItem}>
                    <div style={styles.summaryLabel}>Slowest</div>
                    <div style={{ ...styles.summaryValue, ...getSpeedStyle(slowestQuery) }}>{slowestQuery}ms</div>
                </div>
            </div>
            
            {/* Stats Grid */}
            <div style={styles.statsGrid}>
                {stats.map((stat, index) => (
                    <div key={index} style={styles.statCard}>
                        <div style={styles.queryName}>{formatQueryName(stat.query_name)}</div>
                        <div style={styles.statRow}>
                            <span style={styles.statLabel}>Avg Time:</span>
                            <span style={{ ...styles.statValue, ...getSpeedStyle(stat.avg_time_ms) }}>
                                {parseFloat(stat.avg_time_ms).toFixed(1)}ms
                            </span>
                        </div>
                        <div style={styles.statRow}>
                            <span style={styles.statLabel}>Min Time:</span>
                            <span style={{ ...styles.statValue, ...styles.fast }}>
                                {stat.min_time_ms}ms
                            </span>
                        </div>
                        <div style={styles.statRow}>
                            <span style={styles.statLabel}>Max Time:</span>
                            <span style={{ ...styles.statValue, ...getSpeedStyle(stat.max_time_ms) }}>
                                {stat.max_time_ms}ms
                            </span>
                        </div>
                        <div style={styles.statRow}>
                            <span style={styles.statLabel}>Executions:</span>
                            <span style={styles.statValue}>{parseInt(stat.execution_count).toLocaleString()}</span>
                        </div>
                        <div style={{ ...styles.statRow, borderBottom: 'none' }}>
                            <span style={styles.statLabel}>Avg Rows:</span>
                            <span style={styles.statValue}>
                                {parseFloat(stat.avg_rows_scanned).toFixed(0)}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Index Comparison Table */}
            {comparison.length > 0 && (
                <>
                    <div style={{ ...styles.title, marginTop: '20px', fontSize: '14px' }}>
                        Index Usage Analysis
                    </div>
                    <table style={styles.comparisonTable}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Query</th>
                                <th style={styles.th}>Index Used</th>
                                <th style={styles.th}>Avg Time</th>
                                <th style={styles.th}>Avg Rows</th>
                                <th style={styles.th}>Executions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {comparison.map((row, index) => (
                                <tr key={index}>
                                    <td style={styles.td}>{formatQueryName(row.query_name)}</td>
                                    <td style={styles.td}>
                                        <span style={{
                                            ...styles.indexBadge,
                                            ...(row.has_index ? styles.hasIndex : styles.noIndex)
                                        }}>
                                            {row.has_index ? 'YES' : 'NO'}
                                        </span>
                                    </td>
                                    <td style={{ ...styles.td, ...getSpeedStyle(row.avg_time_ms) }}>
                                        {parseFloat(row.avg_time_ms).toFixed(1)}ms
                                    </td>
                                    <td style={styles.td}>
                                        {parseFloat(row.avg_rows_scanned).toFixed(0)}
                                    </td>
                                    <td style={styles.td}>{parseInt(row.execution_count).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </>
            )}
        </div>
    );
};

export default PerformancePanel;
