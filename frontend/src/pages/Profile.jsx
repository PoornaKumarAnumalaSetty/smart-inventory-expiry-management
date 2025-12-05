import { useState, useEffect } from 'react';
import { User, Mail, Calendar, Shield, Save } from 'lucide-react';
import api from '../services/api';
import { toast } from '../components/ToastContainer';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Profile() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get('/auth/profile');
            setUser(response.data);
        } catch (error) {
            console.error('Error fetching profile:', error);
            toast.error('Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setSaving(true);
        try {
            await api.post('/auth/change-password', {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });

            toast.success('Password changed successfully');
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to change password');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <LoadingSpinner text="Loading profile..." />;
    if (!user) return <div>No profile data</div>;

    return (
        <div>
            <h2 className="text-2xl text-gradient mb-6">My Profile</h2>

            {/* Profile Information */}
            <div className="glass-panel mb-6">
                <h3 className="text-xl mb-4 flex items-center gap-2">
                    <User size={24} />
                    Profile Information
                </h3>

                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <Mail size={20} className="text-blue-400" />
                        <div>
                            <div className="text-sm text-gray-400">Email</div>
                            <div className="font-medium">{user.email}</div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <Calendar size={20} className="text-green-400" />
                        <div>
                            <div className="text-sm text-gray-400">Member Since</div>
                            <div className="font-medium">
                                {new Date(user.createdAt).toLocaleDateString()}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <Shield size={20} className="text-purple-400" />
                        <div>
                            <div className="text-sm text-gray-400">Role</div>
                            <div className="font-medium capitalize">{user.role || 'User'}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Change Password */}
            <div className="glass-panel">
                <h3 className="text-xl mb-4 flex items-center gap-2">
                    <Shield size={24} />
                    Change Password
                </h3>

                <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div>
                        <label className="label">Current Password</label>
                        <input
                            type="password"
                            value={passwordData.currentPassword}
                            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                            className="input-field"
                            required
                        />
                    </div>

                    <div>
                        <label className="label">New Password</label>
                        <input
                            type="password"
                            value={passwordData.newPassword}
                            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                            className="input-field"
                            required
                            minLength={6}
                        />
                        <p className="text-sm text-gray-400 mt-1">
                            Minimum 6 characters
                        </p>
                    </div>

                    <div>
                        <label className="label">Confirm New Password</label>
                        <input
                            type="password"
                            value={passwordData.confirmPassword}
                            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                            className="input-field"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="btn btn-primary"
                    >
                        <Save size={16} />
                        {saving ? 'Changing Password...' : 'Change Password'}
                    </button>
                </form>
            </div>

            {/* Account Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="glass-card text-center">
                    <h4 className="text-sm text-gray-400 mb-2">Total Items</h4>
                    <p className="text-2xl font-bold">{user.totalItems || 0}</p>
                </div>

                <div className="glass-card text-center">
                    <h4 className="text-sm text-gray-400 mb-2">Notifications</h4>
                    <p className="text-2xl font-bold">{user.notificationCount || 0}</p>
                </div>

                <div className="glass-card text-center">
                    <h4 className="text-sm text-gray-400 mb-2">Last Login</h4>
                    <p className="text-sm">
                        {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'N/A'}
                    </p>
                </div>
            </div>
        </div>
    );
}
