import React, { useEffect, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement,
} from 'chart.js';
import api from '../api';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
);

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [forecast, setForecast] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const statsRes = await api.get('/dashboard/stats');
                setStats(statsRes.data);
                const forecastRes = await api.get('/dashboard/forecast');
                setForecast(forecastRes.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, []);

    if (!stats) return <div>Loading...</div>;

    const categoryData = {
        labels: Object.keys(stats.itemsByCategory),
        datasets: [
            {
                label: '# of Items',
                data: Object.values(stats.itemsByCategory),
                backgroundColor: [
                    'rgba(255, 99, 132, 0.5)',
                    'rgba(54, 162, 235, 0.5)',
                    'rgba(255, 206, 86, 0.5)',
                    'rgba(75, 192, 192, 0.5)',
                    'rgba(153, 102, 255, 0.5)',
                    'rgba(255, 159, 64, 0.5)',
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                    'rgba(255, 159, 64, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    const forecastData = {
        labels: forecast.map(f => f.date),
        datasets: [
            {
                label: 'Predicted Waste (Quantity)',
                data: forecast.map(f => f.predictedWasteValue),
                borderColor: 'rgb(255, 99, 132)',
                backgroundColor: 'rgba(255, 99, 132, 0.5)',
            },
        ],
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl text-gradient">Dashboard</h2>
                <button
                    onClick={async () => {
                        try {
                            const response = await api.get('/reports/inventory.pdf', {
                                responseType: 'blob'
                            });
                            const url = window.URL.createObjectURL(new Blob([response.data]));
                            const link = document.createElement('a');
                            link.href = url;
                            link.setAttribute('download', `inventory_report_${new Date().toISOString().split('T')[0]}.pdf`);
                            document.body.appendChild(link);
                            link.click();
                            link.remove();
                        } catch (err) {
                            console.error('Error downloading PDF:', err);
                        }
                    }}
                    className="btn btn-primary"
                >
                    📄 Download PDF Report
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                <div className="glass-card text-center">
                    <h3 className="text-xl">Total Items</h3>
                    <p className="text-2xl">{stats.totalItems}</p>
                </div>
                <div className="glass-card text-center">
                    <h3 className="text-xl">Expiring Soon (7 Days)</h3>
                    <p className="text-2xl text-danger">{stats.expiringSoonItems}</p>
                </div>
                <div className="glass-card text-center">
                    <h3 className="text-xl">Total Quantity</h3>
                    <p className="text-2xl">{stats.totalInventoryQuantity}</p>
                </div>
                <div className="glass-card text-center">
                    <h3 className="text-xl">Inventory Value</h3>
                    <p className="text-2xl text-green-400">
                        ${stats.totalInventoryValue ? stats.totalInventoryValue.toFixed(2) : '0.00'}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem' }}>
                <div className="glass-panel">
                    <h3 className="text-center mb-4">Inventory by Category</h3>
                    <Doughnut data={categoryData} />
                </div>
                <div className="glass-panel">
                    <h3 className="text-center mb-4">Waste Forecast (Next 30 Days)</h3>
                    <Line data={forecastData} />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
