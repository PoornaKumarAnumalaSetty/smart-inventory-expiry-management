import React, { useEffect, useState } from 'react';
import api from '../api';
import { Bell, Check } from 'lucide-react';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(n =>
                n.id === id ? { ...n, readFlag: true } : n
            ));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div>
            <h2 className="text-2xl mb-6">Notifications</h2>
            <div className="flex flex-col gap-4">
                {notifications.map(notification => (
                    <div
                        key={notification.id}
                        className={`glass-card flex justify-between items-center ${notification.readFlag ? 'opacity-60' : ''}`}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`p-2 rounded-full ${notification.readFlag ? 'bg-gray-200' : 'bg-yellow-100 text-warning'}`}>
                                <Bell size={24} />
                            </div>
                            <div>
                                <p className="font-bold">{notification.type}</p>
                                <p>{notification.message}</p>
                                <p className="text-sm opacity-50">{new Date(notification.sentAt).toLocaleString()}</p>
                            </div>
                        </div>
                        {!notification.readFlag && (
                            <button
                                onClick={() => markAsRead(notification.id)}
                                className="btn btn-primary p-2"
                                title="Mark as read"
                            >
                                <Check size={16} />
                            </button>
                        )}
                    </div>
                ))}
                {notifications.length === 0 && (
                    <p className="text-center opacity-50">No notifications</p>
                )}
            </div>
        </div>
    );
};

export default Notifications;
