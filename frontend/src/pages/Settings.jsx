import { useState, useEffect } from 'react';
import { Save, Download, Trash2, Shield, Bell, User } from 'lucide-react';
import api from '../services/api';

export default function Settings() {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [settings, setSettings] = useState({
        emailNotifications: true,
        pushNotifications: true,
        expiryAlertDays: 7,
        lowStockThreshold: 5,
        dataRetentionDays: 30
    });

    const handleSave = async () => {
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            await api.put('/settings', settings);
            setMessage({ type: 'success', text: 'Settings saved successfully!' });
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to save settings' });
        } finally {
            setLoading(false);
        }
    };

    const handleExportData = async () => {
        try {
            const response = await api.get('/gdpr/export', {
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `my_data_${new Date().toISOString().split('T')[0]}.json`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            setMessage({ type: 'success', text: 'Data exported successfully!' });
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to export data' });
        }
    };

    const handleDeleteAccount = async () => {
        if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            return;
        }

        const retentionDays = parseInt(prompt('Enter data retention days (default: 30):', '30') || '30');

        try {
            await api.post(`/gdpr/delete-request?retentionDays=${retentionDays}`);
            setMessage({
                type: 'success',
                text: `Account deletion scheduled. Data will be deleted in ${retentionDays} days.`
            });
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to schedule account deletion' });
        }
    };

    return (
        <div>
            <h2 className="text-2xl text-gradient mb-6">Settings</h2>

            {message.text && (
                <div className={`mb-6 p-4 rounded-lg ${message.type === 'success'
                        ? 'bg-green-100 text-green-800 border border-green-200'
                        : 'bg-red-100 text-red-800 border border-red-200'
                    }`}>
                    {message.text}
                </div>
            )}

            {/* Notification Settings */}
            <div className="glass-panel mb-6">
                <h3 className="text-xl mb-4 flex items-center gap-2">
                    <Bell size={24} />
                    Notification Preferences
                </h3>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <label className="font-medium">Email Notifications</label>
                            <p className="text-sm text-gray-400">Receive expiry alerts via email</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={settings.emailNotifications}
                            onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                            className="w-5 h-5"
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <div>
                            <label className="font-medium">Push Notifications</label>
                            <p className="text-sm text-gray-400">Receive real-time browser notifications</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={settings.pushNotifications}
                            onChange={(e) => setSettings({ ...settings, pushNotifications: e.target.checked })}
                            className="w-5 h-5"
                        />
                    </div>

                    <div>
                        <label className="label">Expiry Alert Days</label>
                        <input
                            type="number"
                            value={settings.expiryAlertDays}
                            onChange={(e) => setSettings({ ...settings, expiryAlertDays: parseInt(e.target.value) })}
                            className="input-field"
                            min="1"
                            max="30"
                        />
                        <p className="text-sm text-gray-400 mt-1">
                            Get notified when items expire within this many days
                        </p>
                    </div>

                    <div>
                        <label className="label">Low Stock Threshold</label>
                        <input
                            type="number"
                            value={settings.lowStockThreshold}
                            onChange={(e) => setSettings({ ...settings, lowStockThreshold: parseInt(e.target.value) })}
                            className="input-field"
                            min="1"
                            max="100"
                        />
                        <p className="text-sm text-gray-400 mt-1">
                            Get notified when quantity falls below this value
                        </p>
                    </div>
                </div>
            </div>

            {/* Privacy & Data */}
            <div className="glass-panel mb-6">
                <h3 className="text-xl mb-4 flex items-center gap-2">
                    <Shield size={24} />
                    Privacy & Data
                </h3>

                <div className="space-y-4">
                    <div>
                        <label className="label">Data Retention Period (days)</label>
                        <input
                            type="number"
                            value={settings.dataRetentionDays}
                            onChange={(e) => setSettings({ ...settings, dataRetentionDays: parseInt(e.target.value) })}
                            className="input-field"
                            min="7"
                            max="365"
                        />
                        <p className="text-sm text-gray-400 mt-1">
                            How long to keep your data after account deletion
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={handleExportData}
                            className="btn btn-secondary"
                        >
                            <Download size={16} />
                            Export My Data
                        </button>

                        <button
                            onClick={handleDeleteAccount}
                            className="btn"
                            style={{
                                background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                color: '#fca5a5'
                            }}
                        >
                            <Trash2 size={16} />
                            Delete Account
                        </button>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <button
                onClick={handleSave}
                disabled={loading}
                className="btn btn-primary"
            >
                <Save size={16} />
                {loading ? 'Saving...' : 'Save Settings'}
            </button>
        </div>
    );
}
