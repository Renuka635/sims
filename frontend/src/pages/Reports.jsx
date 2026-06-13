import React, { useState, useEffect } from 'react';
import { productService, transactionService, reportService } from '../services/api';
import {
  FileSpreadsheet,
  Download,
  Calendar,
  AlertTriangle,
  RefreshCw,
  Search,
  Filter,
} from 'lucide-react';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory', 'lowstock', 'transactions'
  const [products, setProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search/Filter states
  const [searchTerm, setSearchTerm] = useState('');

  const fetchReportData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'inventory') {
        const prodData = await productService.getProducts({});
        setProducts(prodData);
      } else if (activeTab === 'lowstock') {
        const lowData = await reportService.getLowStock();
        setLowStock(lowData);
      } else if (activeTab === 'transactions') {
        const txData = await transactionService.getTransactions();
        setTransactions(txData);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch reporting database logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [activeTab]);

  // Client-Side CSV Export utility
  const exportToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    let filename = "";

    if (activeTab === 'inventory') {
      filename = "inventory_valuation_report.csv";
      // Headers
      csvContent += "Product ID,Product Name,Category,Quantity,Unit Price ($),Total Stock Value ($),Threshold Limit,Status\r\n";
      // Rows
      products.forEach((p) => {
        const totalValue = p.quantity * p.unitPrice;
        const status = p.quantity <= p.minStockThreshold ? "Low Stock" : "Healthy";
        csvContent += `"${p.productId}","${p.name.replace(/"/g, '""')}","${p.category}",${p.quantity},${p.unitPrice},${totalValue},${p.minStockThreshold},"${status}"\r\n`;
      });
    } else if (activeTab === 'lowstock') {
      filename = "low_stock_report.csv";
      csvContent += "Product ID,Product Name,Category,Quantity,Threshold Limit,Supplier Name,Supplier Email\r\n";
      lowStock.forEach((p) => {
        csvContent += `"${p.productId}","${p.name.replace(/"/g, '""')}","${p.category}",${p.quantity},${p.minStockThreshold},"${p.supplier?.name || 'N/A'}","${p.supplier?.email || 'N/A'}"\r\n`;
      });
    } else if (activeTab === 'transactions') {
      filename = "inventory_transaction_history.csv";
      csvContent += "Product ID,Product Name,Transaction Type,Adjusted Quantity,Reference/Notes,Operator Name,Timestamp\r\n";
      transactions.forEach((tx) => {
        const dateStr = new Date(tx.createdAt).toLocaleString().replace(/"/g, '""');
        csvContent += `"${tx.product?.productId || 'N/A'}","${(tx.product?.name || 'Deleted Product').replace(/"/g, '""')}","${tx.type}",${tx.quantity},"${(tx.reference || '').replace(/"/g, '""')}","${tx.performedBy?.name || 'System'}",${dateStr}\r\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Local filter helper
  const getFilteredData = () => {
    if (activeTab === 'inventory') {
      return products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.productId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } else if (activeTab === 'lowstock') {
      return lowStock.filter(
        (p) =>
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.productId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } else if (activeTab === 'transactions') {
      return transactions.filter(
        (tx) =>
          (tx.product?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (tx.product?.productId || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (tx.reference || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return [];
  };

  const filteredData = getFilteredData();

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Reports & Data Analytics</h1>
          <p className="text-xs text-slate-500 font-medium">Generate, filter, audit, and export operational warehouse metrics.</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Refresh Button */}
          <button
            onClick={fetchReportData}
            title="Refresh Report Data"
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-650 hover:bg-slate-50 transition shadow-sm"
          >
            <RefreshCw size={15} />
          </button>
          {/* CSV Download Button */}
          <button
            onClick={exportToCSV}
            disabled={loading || filteredData.length === 0}
            className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700 shadow-md shadow-blue-500/15 disabled:opacity-50"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Report Switch Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => {
            setActiveTab('inventory');
            setSearchTerm('');
          }}
          className={`border-b-2 px-6 py-3 text-xs font-bold transition-all duration-200 ${
            activeTab === 'inventory'
              ? 'border-blue-600 text-blue-600 font-extrabold'
              : 'border-transparent text-slate-450 hover:text-slate-700'
          }`}
        >
          Product Inventory Report
        </button>
        <button
          onClick={() => {
            setActiveTab('lowstock');
            setSearchTerm('');
          }}
          className={`border-b-2 px-6 py-3 text-xs font-bold transition-all duration-200 ${
            activeTab === 'lowstock'
              ? 'border-blue-600 text-blue-600 font-extrabold'
              : 'border-transparent text-slate-450 hover:text-slate-700'
          }`}
        >
          Low Stock Warning Report
        </button>
        <button
          onClick={() => {
            setActiveTab('transactions');
            setSearchTerm('');
          }}
          className={`border-b-2 px-6 py-3 text-xs font-bold transition-all duration-200 ${
            activeTab === 'transactions'
              ? 'border-blue-600 text-blue-600 font-extrabold'
              : 'border-transparent text-slate-450 hover:text-slate-700'
          }`}
        >
          Stock Movement Log (Audit)
        </button>
      </div>

      {/* Filter panel inside Report Page */}
      <div className="relative w-full max-w-sm">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
          <Search size={16} />
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={`Search report logs...`}
          className="w-full rounded-xl border border-slate-200 bg-white pl-10.5 pr-4 py-2.5 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {/* Data tables container */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
            <p className="text-xs font-medium text-slate-400">Compiling dataset records...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <AlertTriangle size={32} className="text-amber-500 mb-2" />
            <p className="text-sm font-bold text-slate-800">Connection Error</p>
            <p className="text-xs text-slate-400 mt-1">{error}</p>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <p className="text-sm font-bold text-slate-800">No report entries found</p>
            <p className="text-xs text-slate-400 mt-1">No matches found for search filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* 1. Inventory Report Table */}
            {activeTab === 'inventory' && (
              <table className="w-full text-left text-xs font-medium">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-4">Product ID</th>
                    <th className="px-6 py-4">Product Name</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4 text-center">Stock Quantity</th>
                    <th className="px-6 py-4 text-right">Unit Price</th>
                    <th className="px-6 py-4 text-right">Asset Valuation</th>
                    <th className="px-6 py-4 text-center">Threshold</th>
                    <th className="px-6 py-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredData.map((p) => {
                    const isLow = p.quantity <= p.minStockThreshold;
                    return (
                      <tr key={p._id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-4 font-mono font-bold">{p.productId}</td>
                        <td className="px-6 py-4 font-bold text-slate-900">{p.name}</td>
                        <td className="px-6 py-4">
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            {p.category}
                          </span>
                        </td>
                        <td className={`px-6 py-4 text-center font-extrabold ${isLow ? 'text-red-650' : 'text-slate-900'}`}>
                          {p.quantity}
                        </td>
                        <td className="px-6 py-4 text-right">${p.unitPrice.toFixed(2)}</td>
                        <td className="px-6 py-4 text-right font-bold text-slate-900">
                          ${(p.quantity * p.unitPrice).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-center font-semibold text-slate-500">{p.minStockThreshold}</td>
                        <td className="px-6 py-4 text-right">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase ${
                            isLow
                              ? 'bg-red-50 text-red-700 border border-red-100'
                              : 'bg-green-50 text-green-700 border border-green-100'
                          }`}>
                            {isLow ? 'Critical' : 'Healthy'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {/* 2. Low Stock Report Table */}
            {activeTab === 'lowstock' && (
              <table className="w-full text-left text-xs font-medium">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-4">Product ID</th>
                    <th className="px-6 py-4">Product Name</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4 text-center">Available Stock</th>
                    <th className="px-6 py-4 text-center">Threshold Level</th>
                    <th className="px-6 py-4">Vendor Partner</th>
                    <th className="px-6 py-4 text-right">Contact Person</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredData.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 font-mono font-bold">{p.productId}</td>
                      <td className="px-6 py-4 font-bold text-slate-900">{p.name}</td>
                      <td className="px-6 py-4">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          {p.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center font-extrabold text-red-600">{p.quantity}</td>
                      <td className="px-6 py-4 text-center font-bold text-slate-500">{p.minStockThreshold}</td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-bold text-slate-900">{p.supplier?.name}</p>
                          <a href={`mailto:${p.supplier?.email}`} className="text-[10px] text-blue-600 hover:underline">
                            {p.supplier?.email}
                          </a>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-slate-600">{p.supplier?.contactPerson}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* 3. Transaction Log Table */}
            {activeTab === 'transactions' && (
              <table className="w-full text-left text-xs font-medium">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-4">Product Info</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Transaction Type</th>
                    <th className="px-6 py-4 text-right">Qty Delta</th>
                    <th className="px-6 py-4">Reference/Notes</th>
                    <th className="px-6 py-4">Performed By</th>
                    <th className="px-6 py-4 text-right">Date & Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredData.map((tx) => (
                    <tr key={tx._id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 max-w-[180px] truncate">
                        <p className="font-bold text-slate-900 truncate">{tx.product?.name || 'Deleted Product'}</p>
                        <p className="text-[10px] text-slate-400 font-mono font-bold">{tx.product?.productId || 'N/A'}</p>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-500">{tx.product?.category || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase ${
                          tx.type === 'Stock In'
                            ? 'bg-green-50 text-green-700 border border-green-100'
                            : tx.type === 'Stock Out'
                            ? 'bg-red-50 text-red-700 border border-red-100'
                            : 'bg-blue-50 text-blue-700 border border-blue-100'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className={`px-6 py-4 text-right font-extrabold ${
                        tx.type === 'Stock In' ? 'text-green-600' : tx.type === 'Stock Out' ? 'text-red-600' : 'text-slate-900'
                      }`}>
                        {tx.type === 'Stock Out' ? '-' : '+'}{Math.abs(tx.quantity)}
                      </td>
                      <td className="px-6 py-4 text-slate-550 max-w-[200px] truncate font-medium" title={tx.reference}>
                        {tx.reference || 'N/A'}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-700">{tx.performedBy?.name}</td>
                      <td className="px-6 py-4 text-right text-[10px] text-slate-400 font-bold">
                        {new Date(tx.createdAt).toLocaleString(undefined, {
                          year: 'numeric',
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
        )}
      </div>
    </div>
  );
};

export default Reports;
