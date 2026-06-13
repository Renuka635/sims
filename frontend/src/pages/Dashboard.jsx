import React, { useState, useEffect } from 'react';
import { reportService } from '../services/api';
import {
  Package,
  Truck,
  DollarSign,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  TrendingUp,
  ClipboardList,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const Dashboard = () => {
  const [summary, setSummary] = useState({
    totalProducts: 0,
    totalSuppliers: 0,
    lowStockProducts: 0,
    totalStockValue: 0,
    recentActivity: [],
  });
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboardData = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    setError(null);

    try {
      // Fetch data in parallel
      const [summaryRes, categoryRes, monthlyRes, lowStockRes] = await Promise.all([
        reportService.getSummary(),
        reportService.getCategoryDistribution(),
        reportService.getMonthlyActivity(),
        reportService.getLowStock(),
      ]);

      setSummary(summaryRes);
      setCategoryData(categoryRes);
      setMonthlyData(monthlyRes);
      setLowStockItems(lowStockRes);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Unable to load server analytics. Please verify your backend server and database are running.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6'];

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Skeleton Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-slate-200 p-6"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-80 rounded-2xl bg-white border border-slate-200 p-6 lg:col-span-2"></div>
          <div className="h-80 rounded-2xl bg-white border border-slate-200 p-6"></div>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-80 rounded-2xl bg-white border border-slate-200 p-6"></div>
          <div className="h-80 rounded-2xl bg-white border border-slate-200 p-6"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title & Refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">System Overview</h1>
          <p className="text-xs text-slate-500 font-medium">Real-time status of your logistics and inventory operations.</p>
        </div>
        <button
          onClick={() => fetchDashboardData(true)}
          disabled={refreshing}
          className="flex items-center space-x-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 shadow-sm"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs font-medium text-amber-800 shadow-sm">
          <AlertTriangle size={18} className="shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-bold">Database Connectivity Alert</p>
            <p className="mt-0.5 opacity-90">{error}</p>
            <p className="mt-1 font-semibold text-blue-600">Please make sure to run: npm run seed (first time) & npm run dev inside backend.</p>
          </div>
        </div>
      )}

      {/* Summary KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Products Card */}
        <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Products</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{summary.totalProducts}</h3>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Package size={20} />
            </div>
          </div>
          <div className="flex items-center mt-4 text-[10px] font-bold text-slate-400 gap-1.5">
            <TrendingUp size={12} className="text-blue-500" />
            <span className="text-blue-600">Active Stock Catalog</span>
          </div>
        </div>

        {/* Total Suppliers Card */}
        <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Suppliers</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{summary.totalSuppliers}</h3>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Truck size={20} />
            </div>
          </div>
          <div className="flex items-center mt-4 text-[10px] font-bold text-slate-400 gap-1.5">
            <ClipboardList size={12} className="text-indigo-500" />
            <span className="text-indigo-600">Verified Vendors</span>
          </div>
        </div>

        {/* Total Stock Value Card */}
        <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stock Valuation</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                ${summary.totalStockValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <DollarSign size={20} />
            </div>
          </div>
          <div className="flex items-center mt-4 text-[10px] font-bold text-slate-400 gap-1.5">
            <TrendingUp size={12} className="text-green-500" />
            <span className="text-green-600">Asset Value Assets</span>
          </div>
        </div>

        {/* Low Stock Products Card */}
        <div className={`relative rounded-2xl border p-5 shadow-sm transition hover:shadow-md ${
          summary.lowStockProducts > 0
            ? 'bg-red-50/20 border-red-200'
            : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Low Stock items</p>
              <h3 className={`text-2xl font-bold mt-1 ${
                summary.lowStockProducts > 0 ? 'text-red-600' : 'text-slate-900'
              }`}>{summary.lowStockProducts}</h3>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${
              summary.lowStockProducts > 0
                ? 'bg-red-100 text-red-600 animate-pulse'
                : 'bg-slate-50 text-slate-500'
            }`}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <div className="flex items-center mt-4 text-[10px] font-bold gap-1.5">
            {summary.lowStockProducts > 0 ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-red-600"></span>
                <span className="text-red-600">Requires Replenishment</span>
              </>
            ) : (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
                <span className="text-slate-400">All levels healthy</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Monthly Stock Flow Chart (Bar Chart) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Inventory Movement Logs</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Quantity flow of Stock In vs. Stock Out operations over the last 6 months.</p>
          </div>
          <div className="h-64">
            {monthlyData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">No movement history recorded</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                  />
                  <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                  <Bar dataKey="Stock In" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={14} />
                  <Bar dataKey="Stock Out" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Category Share (Pie Chart) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Category Distribution</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Total stock quantity breakdown relative to product categories.</p>
          </div>
          <div className="h-64 flex flex-col justify-between">
            {categoryData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">No category mappings found</div>
            ) : (
              <>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                        nameKey="category"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Legend details */}
                <div className="grid grid-cols-2 gap-2 max-h-20 overflow-y-auto px-2 pb-1 text-[10px] text-slate-500">
                  {categoryData.map((item, idx) => (
                    <div key={item.category} className="flex items-center space-x-1.5 truncate">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                      ></span>
                      <span className="truncate font-semibold text-slate-700">{item.category} ({item.value})</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Grid: Bottom Row (Recent Activities & Low Stock Products) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Transactions List (2/3 width) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Recent Activity Ledger</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Audit log of the latest 5 inventory transactions processed.</p>
          </div>
          <div className="overflow-x-auto">
            {summary.recentActivity.length === 0 ? (
              <div className="flex py-10 items-center justify-center text-xs text-slate-400">No transaction records found</div>
            ) : (
              <table className="w-full text-left text-xs font-medium">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="pb-3">Product Info</th>
                    <th className="pb-3">Adjustment Type</th>
                    <th className="pb-3 text-right">Qty</th>
                    <th className="pb-3">Processed By</th>
                    <th className="pb-3 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-700">
                  {summary.recentActivity.map((act) => (
                    <tr key={act._id} className="hover:bg-slate-50/50">
                      <td className="py-3 pr-2 max-w-[150px] truncate">
                        <p className="font-bold text-slate-800 truncate">{act.product?.name || 'Deleted Product'}</p>
                        <p className="text-[10px] text-slate-400 font-semibold">{act.product?.productId || 'N/A'}</p>
                      </td>
                      <td className="py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          act.type === 'Stock In'
                            ? 'bg-green-50 text-green-700'
                            : act.type === 'Stock Out'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}>
                          {act.type === 'Stock In' ? (
                            <ArrowUpRight size={10} />
                          ) : act.type === 'Stock Out' ? (
                            <ArrowDownRight size={10} />
                          ) : null}
                          {act.type}
                        </span>
                      </td>
                      <td className={`py-3 text-right font-bold ${
                        act.type === 'Stock In' ? 'text-green-600' : act.type === 'Stock Out' ? 'text-red-600' : 'text-slate-700'
                      }`}>
                        {act.type === 'Stock Out' ? '-' : '+'}{Math.abs(act.quantity)}
                      </td>
                      <td className="py-3 pl-2 truncate max-w-[100px] text-slate-500 font-semibold">{act.performedBy?.name}</td>
                      <td className="py-3 text-right text-[10px] text-slate-400 font-semibold">
                        {new Date(act.createdAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Low Stock Detail Panel (1/3 width) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider text-red-600">Critical Stock Warnings</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Item inventory falling beneath established safety thresholds.</p>
          </div>
          <div className="flex-1 overflow-y-auto max-h-64 space-y-3 pr-1">
            {lowStockItems.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400 py-12 text-center">
                All catalog items exceed safe thresholds.
              </div>
            ) : (
              lowStockItems.map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl border border-red-100 bg-red-50/10 p-3 flex flex-col gap-1.5"
                >
                  <div className="flex justify-between items-start gap-1.5">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{item.name}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">{item.category}</p>
                    </div>
                    <span className="rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold text-red-700 uppercase">
                      CRITICAL
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-slate-100/60 text-[10px] text-slate-500">
                    <span>
                      Stock Level: <strong className="text-red-600">{item.quantity}</strong> / {item.minStockThreshold}
                    </span>
                    <span className="truncate max-w-[120px] font-semibold text-slate-600">
                      Vendor: {item.supplier?.name}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
