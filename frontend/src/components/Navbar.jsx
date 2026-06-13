import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { reportService } from '../services/api';
import { Bell, AlertTriangle, User, Calendar, CheckCircle } from 'lucide-react';

const Navbar = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [lowStockCount, setLowStockCount] = useState(0);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Derive page title from URL path
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard':
        return 'Dashboard Analytics';
      case '/products':
        return 'Inventory Stock Ledger';
      case '/suppliers':
        return 'Supplier Registry';
      case '/reports':
        return 'Reports & Data Export';
      case '/settings':
        return 'Account & Profile Settings';
      default:
        return 'Smart Inventory Manager';
    }
  };

  const fetchLowStockInfo = async () => {
    try {
      if (!user) return;
      const data = await reportService.getLowStock();
      setLowStockCount(data.length);
      setLowStockItems(data.slice(0, 5)); // show top 5 items
    } catch (err) {
      console.error('Error fetching low stock notification:', err);
    }
  };

  useEffect(() => {
    fetchLowStockInfo();
    // Poll notifications every 30 seconds
    const interval = setInterval(fetchLowStockInfo, 30000);
    return () => clearInterval(interval);
  }, [user, location]);

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  // Get current date string
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 px-8 backdrop-blur-md">
      {/* Title */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 tracking-tight">{getPageTitle()}</h2>
        <p className="hidden md:flex items-center text-xs text-slate-400 gap-1 mt-0.5">
          <Calendar size={12} />
          <span>{formattedDate}</span>
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-4">
        {/* Notifications Icon & Dropdown */}
        <div className="relative">
          <button
            onClick={toggleNotifications}
            className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <Bell size={18} />
            {lowStockCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white animate-pulse">
                {lowStockCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2.5 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-xl ring-1 ring-black/5 z-30">
              <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
                <span className="text-xs font-bold text-slate-700">Inventory Alerts</span>
                <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-red-600">
                  {lowStockCount} low stock
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto py-1.5">
                {lowStockCount === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 text-center">
                    <CheckCircle size={28} className="text-green-500 mb-1.5" />
                    <p className="text-xs font-medium text-slate-600">All products are healthy</p>
                    <p className="text-[10px] text-slate-400">All stock levels exceed thresholds</p>
                  </div>
                ) : (
                  lowStockItems.map((prod) => (
                    <Link
                      to="/products"
                      key={prod._id}
                      onClick={() => setShowNotifications(false)}
                      className="flex items-start gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-50 transition duration-150"
                    >
                      <div className="mt-0.5 rounded-full bg-amber-500/10 p-1 text-amber-500">
                        <AlertTriangle size={14} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-slate-800">{prod.name}</p>
                        <p className="text-[10px] text-slate-500">
                          Qty: <span className="font-semibold text-red-600">{prod.quantity}</span> / Min: {prod.minStockThreshold}
                        </p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
              {lowStockCount > 0 && (
                <div className="border-t border-slate-100 p-1">
                  <Link
                    to="/reports"
                    onClick={() => setShowNotifications(false)}
                    className="flex w-full items-center justify-center rounded-lg py-1.5 text-center text-xs font-semibold text-blue-600 hover:bg-blue-50 transition"
                  >
                    View Alert Report
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Badge (Simple Profile Link) */}
        <Link
          to="/settings"
          className="flex items-center space-x-2.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 transition hover:bg-slate-50"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <User size={14} />
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-slate-700 leading-none">{user?.name}</p>
            <span className="text-[9px] font-semibold text-slate-400 tracking-wider uppercase">{user?.role}</span>
          </div>
        </Link>
      </div>
    </header>
  );
};

export default Navbar;
