import { useState, useEffect } from 'react';
import { Bell, Check, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from '../components/ToastContainer';

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, unread, read

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const response = await api.get('/notifications');
            setNotifications(response.data);
        } catch (error) {
            console.error('Error fetching notifications:', error);
            toast.error('Failed to load notifications');
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(prev =>
                prev.map(n => n.id === id ? { ...n, readFlag: true } : n)
            );
            toast.success('Marked as read');
        } catch (error) {
            toast.error('Failed to mark as read');
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.put('/notifications/read-all');
            setNotifications(prev => prev.map(n => ({ ...n, readFlag: true })));
            toast.success('All notifications marked as read');
        } catch (error) {
            toast.error('Failed to mark all as read');
        }
    };

    const deleteNotification = async (id) => {
        try {
            await api.delete(`/notifications/${id}`);
            setNotifications(prev => prev.filter(n => n.id !== id));
            toast.success('Notification deleted');
        } catch (error) {
            toast.error('Failed to delete notification');
        }
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'EXPIRY_WARNING':
                return '⚠️';
            case 'EXPIRY_ALERT':
                return '🔴';
            case 'LOW_STOCK':
                return '📦';
            case 'SYSTEM':
                return 'ℹ️';
            default:
                return '🔔';
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    };

    const filteredNotifications = notifications.filter(n => {
        if (filter === 'unread') return !n.readFlag;
        if (filter === 'read') return n.readFlag;
        return true;
    });

    const unreadCount = notifications.filter(n => !n.readFlag).length;

    if (loading) return <LoadingSpinner text="Loading notifications..." />;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl text-gradient">Notifications</h2>
                {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="btn btn-secondary">
                        <CheckCircle size={16} />
                        Mark All Read ({unreadCount})
                    </button>
                )}
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6">
                <button
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 rounded-lg transition ${filter === 'all'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                >
                    All ({notifications.length})
                </button>
                <button
                    onClick={() => setFilter('unread')}
                    className={`px-4 py-2 rounded-lg transition ${filter === 'unread'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                >
                    Unread ({unreadCount})
                </button>
                <button
                    onClick={() => setFilter('read')}
                    className={`px-4 py-2 rounded-lg transition ${filter === 'read'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                >
                    Read ({notifications.length - unreadCount})
                </button>
            </div>

            {/* Notifications List */}
            {filteredNotifications.length === 0 ? (
                <div className="glass-panel text-center py-12">
                    <Bell size={64} className="mx-auto mb-4 opacity-30" />
                    <p className="text-gray-400">No notifications</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredNotifications.map((notification) => (
                        <div
                            key={notification.id}
                            className={`glass-card p-4 ${!notification.readFlag ? 'border-l-4 border-blue-500' : ''
                                }`}
                        >
                            <div className="flex items-start gap-4">
                                <div className="text-3xl flex-shrink-0">
                                    {getNotificationIcon(notification.type)}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className={`${!notification.readFlag ? 'font-semibold' : ''}`}>
                                        {notification.message}
                                    </p>
                                    <p className="text-sm text-gray-400 mt-1">
                                        {formatTime(notification.sentAt)}
                                    </p>
                                </div>

                                <div className="flex gap-2 flex-shrink-0">
                                    {!notification.readFlag && (
                                        <button
                                            onClick={() => markAsRead(notification.id)}
                                            className="btn btn-ghost p-2"
                                            title="Mark as read"
                                        >
                                            <Check size={18} />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => deleteNotification(notification.id)}
                                        className="btn btn-ghost p-2 text-red-400 hover:bg-red-900/20"
                                        title="Delete"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
