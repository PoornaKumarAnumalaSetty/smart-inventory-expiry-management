import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import { LayoutDashboard, Package, Upload, Settings, LogOut, Bell } from 'lucide-react';

const Layout = () => {
    const { logout } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
        { path: '/inventory', icon: <Package size={20} />, label: 'Inventory' },
        { path: '/import', icon: <Upload size={20} />, label: 'Import/Export' },
        { path: '/notifications', icon: <Bell size={20} />, label: 'Notifications' },
        // { path: '/settings', icon: <Settings size={20} />, label: 'Settings' },
    ];

    return (
        <div className="flex min-h-screen bg-transparent">
            {/* Mobile Sidebar Toggle - Hidden on Desktop */}
            <div className="md:hidden fixed top-4 left-4 z-50">
                {/* Add toggle button here if needed */}
            </div>

            <aside className="glass-sidebar hidden md:flex">
                <div className="mb-8 text-center p-4">
                    <h1 className="text-2xl font-bold text-gradient tracking-tight">SmartInventory</h1>
                </div>
                <nav className="flex-1 px-4 space-y-2">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                        >
                            {item.icon}
                            <span className="ml-3">{item.label}</span>
                        </Link>
                    ))}
                </nav>
                <div className="p-4 mt-auto">
                    <button onClick={handleLogout} className="nav-item w-full text-danger hover:bg-red-50 hover:text-red-600">
                        <LogOut size={20} />
                        <span className="ml-3">Logout</span>
                    </button>
                </div>
            </aside>

            <main className="main-content flex-1 animate-fade-in md:ml-[260px] p-8">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
