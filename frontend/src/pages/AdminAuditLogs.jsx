import { useState, useEffect } from 'react';
import { Search, Filter, Download, Eye } from 'lucide-react';
import api from '../services/api';

export default function AdminAuditLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [filters, setFilters] = useState({
        entityName: '',
        action: '',
        userId: '',
        startDate: '',
        endDate: ''
    });

    useEffect(() => {
        fetchLogs();
    }, [page, filters]);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const params = {
                page,
                size: 20,
                ...filters
            };

            const response = await api.get('/admin/audit', { params });
            setLogs(response.data.content);
            setTotalPages(response.data.totalPages);
        } catch (error) {
            console.error('Error fetching audit logs:', error);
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

    const getActionBadgeColor = (action) => {
        switch (action) {
            case 'CREATE': return 'bg-green-100 text-green-800 border-green-200';
            case 'UPDATE': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'DELETE': return 'bg-red-100 text-red-800 border-red-200';
            case 'LOGIN': return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'REGISTER': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl text-gradient">Audit Logs</h2>
                <button className="btn btn-secondary">
                    <Download size={16} />
                    Export CSV
                </button>
            </div>

            {/* Filters */}
            <div className="glass-panel mb-6">
                <h3 className="text-lg mb-4">Filters</h3>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div>
                        <label className="label">Entity</label>
                        <select
                            value={filters.entityName}
                            onChange={(e) => handleFilterChange('entityName', e.target.value)}
                            className="input-field"
                        >
                            <option value="">All Entities</option>
                            <option value="Item">Item</option>
                            <option value="User">User</option>
                            <option value="Notification">Notification</option>
                        </select>
                    </div>

                    <div>
                        <label className="label">Action</label>
                        <select
                            value={filters.action}
                            onChange={(e) => handleFilterChange('action', e.target.value)}
                            className="input-field"
                        >
                            <option value="">All Actions</option>
                            <option value="CREATE">Create</option>
                            <option value="UPDATE">Update</option>
                            <option value="DELETE">Delete</option>
                            <option value="LOGIN">Login</option>
                            <option value="REGISTER">Register</option>
                        </select>
                    </div>

                    <div>
                        <label className="label">User ID</label>
                        <input
                            type="number"
                            value={filters.userId}
                            onChange={(e) => handleFilterChange('userId', e.target.value)}
                            className="input-field"
                            placeholder="User ID"
                        />
                    </div>

                    <div>
                        <label className="label">Start Date</label>
                        <input
                            type="datetime-local"
                            value={filters.startDate}
                            onChange={(e) => handleFilterChange('startDate', e.target.value)}
                            className="input-field"
                        />
                    </div>

                    <div>
                        <label className="label">End Date</label>
                        <input
                            type="datetime-local"
                            value={filters.endDate}
                            onChange={(e) => handleFilterChange('endDate', e.target.value)}
                            className="input-field"
                        />
                    </div>
                </div>
            </div>

            {/* Logs Table */}
            <div className="glass-panel">
                {loading ? (
                    <div className="text-center py-8">
                        <div className="spinner mx-auto mb-4"></div>
                        <p>Loading audit logs...</p>
                    </div>
                ) : (
                    <>
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Timestamp</th>
                                        <th>User</th>
                                        <th>Entity</th>
                                        <th>Action</th>
                                        <th>Entity ID</th>
                                        <th>IP Address</th>
                                        <th>Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.map((log) => (
                                        <tr key={log.id}>
                                            <td>{log.id}</td>
                                            <td className="text-sm">{formatDate(log.createdAt)}</td>
                                            <td>
                                                <div>
                                                    <div className="font-medium">{log.userId}</div>
                                                    {log.userEmail && (
                                                        <div className="text-xs text-gray-500">{log.userEmail}</div>
                                                    )}
                                                </div>
                                            </td>
                                            <td>
                                                <span className="font-medium">{log.entityName}</span>
                                            </td>
                                            <td>
                                                <span className={`px-2 py-1 rounded text-xs font-medium border ${getActionBadgeColor(log.action)}`}>
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td>{log.entityId}</td>
                                            <td className="text-sm">{log.ipAddress || '-'}</td>
                                            <td>
                                                {log.changedData && (
                                                    <button
                                                        onClick={() => {
                                                            alert(JSON.stringify(log.changedData, null, 2));
                                                        }}
                                                        className="btn btn-ghost p-1"
                                                        title="View changes"
                                                    >
                                                        <Eye size={16} />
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
      `}</style>
        </div>
    );
}
