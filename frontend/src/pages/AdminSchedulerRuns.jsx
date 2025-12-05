import { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../services/api';

export default function AdminSchedulerRuns() {
    const [runs, setRuns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [filters, setFilters] = useState({
        jobName: '',
        status: ''
    });

    useEffect(() => {
        fetchRuns();
    }, [page, filters]);

    const fetchRuns = async () => {
        setLoading(true);
        try {
            const params = {
                page,
                size: 20,
                ...filters
            };

            const response = await api.get('/admin/scheduler/runs', { params });
            setRuns(response.data.content);
            setTotalPages(response.data.totalPages);
        } catch (error) {
            console.error('Error fetching scheduler runs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setPage(0);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString();
    };

    const calculateDuration = (start, end) => {
        if (!end) return 'Running...';
        const duration = new Date(end) - new Date(start);
        const seconds = Math.floor(duration / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);

        if (hours > 0) return `${hours}h ${minutes % 60}m`;
        if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
        return `${seconds}s`;
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'COMPLETED':
                return <CheckCircle size={20} className="text-green-400" />;
            case 'FAILED':
                return <XCircle size={20} className="text-red-400" />;
            case 'RUNNING':
                return <RefreshCw size={20} className="text-blue-400 animate-spin" />;
            default:
                return <AlertCircle size={20} className="text-yellow-400" />;
        }
    };

    const getStatusBadgeColor = (status) => {
        switch (status) {
            case 'COMPLETED': return 'bg-green-100 text-green-800 border-green-200';
            case 'FAILED': return 'bg-red-100 text-red-800 border-red-200';
            case 'RUNNING': return 'bg-blue-100 text-blue-800 border-blue-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl text-gradient">Scheduler Job Runs</h2>
                <button onClick={fetchRuns} className="btn btn-primary">
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* Filters */}
            <div className="glass-panel mb-6">
                <h3 className="text-lg mb-4">Filters</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="label">Job Name</label>
                        <select
                            value={filters.jobName}
                            onChange={(e) => handleFilterChange('jobName', e.target.value)}
                            className="input-field"
                        >
                            <option value="">All Jobs</option>
                            <option value="ExpiryNotificationJob">Expiry Notifications</option>
                            <option value="WasteForecastJob">Waste Forecast</option>
                            <option value="DataCleanupJob">Data Cleanup</option>
                        </select>
                    </div>

                    <div>
                        <label className="label">Status</label>
                        <select
                            value={filters.status}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                            className="input-field"
                        >
                            <option value="">All Statuses</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="FAILED">Failed</option>
                            <option value="RUNNING">Running</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Runs Table */}
            <div className="glass-panel">
                {loading ? (
                    <div className="text-center py-8">
                        <div className="spinner mx-auto mb-4"></div>
                        <p>Loading job runs...</p>
                    </div>
                ) : (
                    <>
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Job Name</th>
                                        <th>Status</th>
                                        <th>Started At</th>
                                        <th>Duration</th>
                                        <th>Items Processed</th>
                                        <th>Errors</th>
                                        <th>Log</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {runs.map((run) => (
                                        <tr key={run.id}>
                                            <td>{run.id}</td>
                                            <td className="font-medium">{run.jobName}</td>
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    {getStatusIcon(run.status)}
                                                    <span className={`px-2 py-1 rounded text-xs font-medium border ${getStatusBadgeColor(run.status)}`}>
                                                        {run.status}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="text-sm">{formatDate(run.startedAt)}</td>
                                            <td className="text-sm">
                                                {calculateDuration(run.startedAt, run.finishedAt)}
                                            </td>
                                            <td className="text-center">
                                                <span className="font-semibold text-blue-400">
                                                    {run.itemsProcessed || 0}
                                                </span>
                                            </td>
                                            <td className="text-center">
                                                {run.errorsCount > 0 ? (
                                                    <span className="font-semibold text-red-400">
                                                        {run.errorsCount}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-500">0</span>
                                                )}
                                            </td>
                                            <td>
                                                {run.log && (
                                                    <button
                                                        onClick={() => {
                                                            const modal = document.createElement('div');
                                                            modal.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;z-index:9999;';
                                                            modal.innerHTML = `
                                <div style="background:#1f2937;padding:24px;border-radius:12px;max-width:800px;max-height:80vh;overflow:auto;color:white;">
                                  <div style="display:flex;justify-content:space-between;margin-bottom:16px;">
                                    <h3 style="margin:0;">Job Log: ${run.jobName}</h3>
                                    <button onclick="this.closest('div').parentElement.remove()" style="background:none;border:none;color:white;cursor:pointer;font-size:24px;">×</button>
                                  </div>
                                  <pre style="background:#111827;padding:16px;border-radius:8px;overflow:auto;font-size:12px;line-height:1.5;">${run.log}</pre>
                                </div>
                              `;
                                                            document.body.appendChild(modal);
                                                            modal.onclick = (e) => {
                                                                if (e.target === modal) modal.remove();
                                                            };
                                                        }}
                                                        className="btn btn-ghost p-1"
                                                        title="View log"
                                                    >
                                                        <Clock size={16} />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex justify-between items-center mt-6">
                            <div className="text-sm text-gray-400">
                                Page {page + 1} of {totalPages}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setPage(p => Math.max(0, p - 1))}
                                    disabled={page === 0}
                                    className="btn btn-secondary"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                                    disabled={page >= totalPages - 1}
                                    className="btn btn-secondary"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            <style jsx>{`
        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid rgba(255, 255, 255, 0.1);
          border-top-color: #6366f1;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
        </div>
    );
}
