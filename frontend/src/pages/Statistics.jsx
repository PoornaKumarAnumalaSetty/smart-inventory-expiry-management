import { useState, useEffect } from 'react';
import { TrendingUp, Package, DollarSign, AlertTriangle, PieChart } from 'lucide-react';
import { Doughnut, Line, Bar } from 'react-chartjs-2';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Statistics() {
    const [stats, setStats] = useState(null);
    const [forecast, setForecast] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, forecastRes] = await Promise.all([
                api.get('/dashboard/stats'),
                api.get('/dashboard/forecast')
            ]);
            setStats(statsRes.data);
            setForecast(forecastRes.data);
        } catch (error) {
            console.error('Error fetching statistics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner text="Loading statistics..." />;
    if (!stats) return <div>No data available</div>;

    const categoryData = {
        labels: Object.keys(stats.itemsByCategory || {}),
        datasets: [{
            data: Object.values(stats.itemsByCategory || {}),
            backgroundColor: [
                '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b',
                '#10b981', '#3b82f6', '#ef4444', '#14b8a6'
            ],
            borderWidth: 0
        }]
    };

    const valueByCategory = {
        labels: Object.keys(stats.valueByCategory || {}),
        datasets: [{
            label: 'Value ($)',
            data: Object.values(stats.valueByCategory || {}),
            backgroundColor: 'rgba(99, 102, 241, 0.5)',
            borderColor: '#6366f1',
            borderWidth: 2
        }]
    };

    const forecastData = {
        labels: forecast.map(f => new Date(f.date).toLocaleDateString()),
        datasets: [{
            label: 'Predicted Waste Value ($)',
            data: forecast.map(f => f.predictedWasteValue),
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            fill: true,
            tension: 0.4
        }]
    };

    return (
        <div>
            <h2 className="text-2xl text-gradient mb-6">Statistics & Analytics</h2>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="glass-card text-center">
                    <Package size={32} className="mx-auto mb-2 text-blue-400" />
                    <h3 className="text-sm text-gray-400">Total Items</h3>
                    <p className="text-3xl font-bold">{stats.totalItems}</p>
                </div>

                <div className="glass-card text-center">
                    <DollarSign size={32} className="mx-auto mb-2 text-green-400" />
                    <h3 className="text-sm text-gray-400">Total Value</h3>
                    <p className="text-3xl font-bold text-green-400">
                        ${stats.totalInventoryValue?.toFixed(2) || '0.00'}
                    </p>
                </div>

                <div className="glass-card text-center">
                    <AlertTriangle size={32} className="mx-auto mb-2 text-yellow-400" />
                    <h3 className="text-sm text-gray-400">Expiring Soon</h3>
                    <p className="text-3xl font-bold text-yellow-400">
                        {stats.expiringSoonItems}
                    </p>
                </div>

                <div className="glass-card text-center">
                    <TrendingUp size={32} className="mx-auto mb-2 text-red-400" />
                    <h3 className="text-sm text-gray-400">Expiring Value</h3>
                    <p className="text-3xl font-bold text-red-400">
                        ${stats.expiringItemsValue?.toFixed(2) || '0.00'}
                    </p>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Items by Category */}
                <div className="glass-panel">
                    <h3 className="text-xl mb-4 flex items-center gap-2">
                        <PieChart size={24} />
                        Items by Category
                    </h3>
                    <div style={{ maxHeight: '300px' }}>
                        <Doughnut
                            data={categoryData}
                            options={{
                                maintainAspectRatio: true,
                                plugins: {
                                    legend: {
                                        position: 'bottom',
                                        labels: { color: 'rgba(255, 255, 255, 0.8)' }
                                    }
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Value by Category */}
                <div className="glass-panel">
                    <h3 className="text-xl mb-4 flex items-center gap-2">
                        <DollarSign size={24} />
                        Value by Category
                    </h3>
                    <div style={{ maxHeight: '300px' }}>
                        <Bar
                            data={valueByCategory}
                            options={{
                                maintainAspectRatio: true,
                                scales: {
                                    y: {
                                        beginAtZero: true,
                                        ticks: { color: 'rgba(255, 255, 255, 0.8)' },
                                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                                    },
                                    x: {
                                        ticks: { color: 'rgba(255, 255, 255, 0.8)' },
                                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                                    }
                                },
                                plugins: {
                                    legend: {
                                        labels: { color: 'rgba(255, 255, 255, 0.8)' }
                                    }
                                }
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Waste Forecast */}
            <div className="glass-panel">
                <h3 className="text-xl mb-4 flex items-center gap-2">
                    <TrendingUp size={24} />
                    Waste Forecast (Next 30 Days)
                </h3>
                <div style={{ maxHeight: '400px' }}>
                    <Line
                        data={forecastData}
                        options={{
                            maintainAspectRatio: true,
                            scales: {
                                y: {
                                    beginAtZero: true,
                                    ticks: {
                                        color: 'rgba(255, 255, 255, 0.8)',
                                        callback: (value) => '$' + value.toFixed(2)
                                    },
                                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                                },
                                x: {
                                    ticks: { color: 'rgba(255, 255, 255, 0.8)' },
                                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                                }
                            },
                            plugins: {
                                legend: {
                                    labels: { color: 'rgba(255, 255, 255, 0.8)' }
                                }
                            }
                        }}
                    />
                </div>
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="glass-card">
                    <h4 className="text-sm text-gray-400 mb-2">Low Stock Items</h4>
                    <p className="text-2xl font-bold">{stats.lowStockItems || 0}</p>
                </div>

                <div className="glass-card">
                    <h4 className="text-sm text-gray-400 mb-2">Items Without Price</h4>
                    <p className="text-2xl font-bold">{stats.itemsWithoutPrice || 0}</p>
                </div>

                <div className="glass-card">
                    <h4 className="text-sm text-gray-400 mb-2">Categories</h4>
                    <p className="text-2xl font-bold">
                        {Object.keys(stats.itemsByCategory || {}).length}
                    </p>
                </div>
            </div>
        </div>
    );
}
