import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Package,
  Truck,
  BarChart3,
  Settings,
  LogOut,
  ShieldAlert,
  User,
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const navigation = [
    { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { name: 'Products', to: '/products', icon: Package },
    { name: 'Suppliers', to: '/suppliers', icon: Truck },
    { name: 'Reports & Analytics', to: '/reports', icon: BarChart3 },
    { name: 'Profile Settings', to: '/settings', icon: Settings },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-64 flex-col border-r border-slate-800 bg-slate-900 text-slate-300">
      {/* Brand Header */}
      <div className="flex h-16 items-center px-6 border-b border-slate-800 bg-slate-950">
        <div className="flex items-center space-x-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md shadow-blue-500/20">
            <Package size={20} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight leading-none">Smart Inventory</h1>
            <span className="text-[10px] font-semibold text-blue-400 tracking-wider uppercase">Management System</span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center space-x-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  size={18}
                  className={`transition-colors duration-200 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                  }`}
                />
                <span>{item.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User profile footer info */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/60">
        <div className="flex items-center space-x-3 mb-4 p-2 rounded-lg bg-slate-900/50">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-slate-300 border border-slate-700 shadow-inner">
            {user?.role === 'Admin' ? (
              <ShieldAlert size={20} className="text-amber-500" />
            ) : (
              <User size={20} className="text-blue-400" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.name || 'User Profile'}</p>
            <p className="truncate text-xs text-slate-400 mb-1">{user?.email}</p>
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${
                user?.role === 'Admin'
                  ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20'
                  : 'bg-blue-400/10 text-blue-400 border border-blue-400/20'
              }`}
            >
              {user?.role}
            </span>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center justify-center space-x-2 rounded-lg border border-slate-800 bg-transparent px-4 py-2.5 text-xs font-semibold text-slate-400 transition-all hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20"
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
