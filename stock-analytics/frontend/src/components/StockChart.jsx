import React from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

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
    noData: {
        textAlign: 'center',
        padding: '40px',
        color: '#666'
    }
};

const StockChart = ({ priceHistory, stockSymbol }) => {
    if (!priceHistory || priceHistory.length === 0) {
        return (
            <div style={styles.container}>
                <div style={styles.title}>Price Chart</div>
                <div style={styles.noData}>Select a stock to view price history</div>
            </div>
        );
    }

    const chartData = {
        labels: priceHistory.map(p => {
            const date = new Date(p.event_time);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }),
        datasets: [
            {
                label: `${stockSymbol} Price`,
                data: priceHistory.map(p => parseFloat(p.price)),
                borderColor: '#00d9ff',
                backgroundColor: 'rgba(0, 217, 255, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 6,
                pointBackgroundColor: '#00d9ff',
                pointBorderColor: '#1a1a2e',
                pointBorderWidth: 2
            }
        ]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true,
                position: 'top',
                labels: {
                    color: '#e0e0e0',
                    font: { size: 12 }
                }
            },
            tooltip: {
                mode: 'index',
                intersect: false,
                backgroundColor: '#16213e',
                titleColor: '#00d9ff',
                bodyColor: '#e0e0e0',
                borderColor: '#0f3460',
                borderWidth: 1,
                padding: 12,
                callbacks: {
                    label: (context) => `$${context.parsed.y.toFixed(2)}`
                }
            }
        },
        scales: {
            x: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.05)'
                },
                ticks: {
                    color: '#888'
                }
            },
            y: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.05)'
                },
                ticks: {
                    color: '#888',
                    callback: (value) => `$${value}`
                }
            }
        },
        interaction: {
            mode: 'nearest',
            axis: 'x',
            intersect: false
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.title}>Price Chart - {stockSymbol}</div>
            <div style={{ height: '300px' }}>
                <Line data={chartData} options={options} />
            </div>
        </div>
    );
};

export default StockChart;
