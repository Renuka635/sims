import React, { useState, useEffect } from 'react';
import { productService, transactionService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  Edit2,
  Trash2,
  TrendingUp,
  RefreshCw,
  AlertTriangle,
  FileSpreadsheet,
} from 'lucide-react';
import ProductModal from '../components/modals/ProductModal';
import StockModal from '../components/modals/StockModal';

const Products = () => {
  const { user, isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lowStockFilter, setLowStockFilter] = useState(false);
  const [sortParam, setSortParam] = useState('createdAt:desc');

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Categories list
  const [categories, setCategories] = useState(['All']);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productService.getProducts({
        search: searchTerm,
        category: selectedCategory,
        sort: sortParam,
        lowStock: lowStockFilter ? 'true' : 'false',
      });
      setProducts(data);

      // Extract unique categories for filter (if selectedCategory is All, sync catalog categories)
      if (selectedCategory === 'All' && !searchTerm && !lowStockFilter) {
        const uniqueCats = ['All', ...new Set(data.map((p) => p.category))];
        setCategories(uniqueCats);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load products registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search input to avoid hitting database on every keystroke
    const delayDebounceFn = setTimeout(() => {
      fetchProducts();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, selectedCategory, lowStockFilter, sortParam]);

  const handleCreateOrUpdateProduct = async (productData) => {
    try {
      if (selectedProduct) {
        // Edit Mode
        await productService.updateProduct(selectedProduct._id, productData);
      } else {
        // Add Mode
        await productService.createProduct(productData);
      }
      fetchProducts();
    } catch (err) {
      throw err;
    }
  };

  const handleAdjustStock = async (transactionData) => {
    try {
      await transactionService.createTransaction(transactionData);
      fetchProducts();
    } catch (err) {
      throw err;
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you absolutely sure you want to delete this product? This will permanently wipe out its transaction ledger history.')) {
      try {
        await productService.deleteProduct(id);
        fetchProducts();
      } catch (err) {
        alert(err.message || 'Failed to delete product.');
      }
    }
  };

  const openAddModal = () => {
    setSelectedProduct(null);
    setIsProductModalOpen(true);
  };

  const openEditModal = (product) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const openStockModal = (product) => {
    setSelectedProduct(product);
    setIsStockModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Stock Ledger Registry</h1>
          <p className="text-xs text-slate-500 font-medium">Add, update, search, and monitor physical inventory stock assets.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={openAddModal}
            className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700 shadow-md shadow-blue-500/15"
          >
            <Plus size={16} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Filters & Actions Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
          {/* Search Input */}
          <div className="relative lg:col-span-2">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
              <Search size={16} />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by ID or name..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10.5 pr-4 py-2.5 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Category Dropdown */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  Category: {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={sortParam}
              onChange={(e) => setSortParam(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="createdAt:desc">Sort: Newest First</option>
              <option value="createdAt:asc">Sort: Oldest First</option>
              <option value="name:asc">Sort: Name (A-Z)</option>
              <option value="name:desc">Sort: Name (Z-A)</option>
              <option value="quantity:desc">Sort: Quantity (High-Low)</option>
              <option value="quantity:asc">Sort: Quantity (Low-High)</option>
              <option value="unitPrice:desc">Sort: Price (High-Low)</option>
              <option value="unitPrice:asc">Sort: Price (Low-High)</option>
            </select>
          </div>

          {/* Low Stock Toggle */}
          <div className="flex items-center justify-start h-full px-1">
            <label className="flex items-center space-x-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={lowStockFilter}
                onChange={(e) => setLowStockFilter(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/20"
              />
              <span className="text-xs font-semibold text-slate-600 select-none">
                Low Stock Only
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Catalog Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
            <p className="text-xs font-medium text-slate-400">Syncing products ledger...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <AlertTriangle size={32} className="text-amber-500 mb-2" />
            <p className="text-sm font-bold text-slate-800">Error Syncing Registry</p>
            <p className="text-xs text-slate-400 max-w-sm mt-1">{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <p className="text-sm font-bold text-slate-800">No products match queries</p>
            <p className="text-xs text-slate-400 mt-1">Try resetting search filters or register a new product.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-medium">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="px-6 py-4">Product ID</th>
                  <th className="px-6 py-4">Product Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4 text-right">Unit Price</th>
                  <th className="px-6 py-4 text-center">Stock Level</th>
                  <th className="px-6 py-4">Vendor Partner</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {products.map((prod) => {
                  const isLowStock = prod.quantity <= prod.minStockThreshold;
                  return (
                    <tr key={prod._id} className="hover:bg-slate-50/50 transition duration-150">
                      <td className="px-6 py-4.5 font-mono font-bold text-slate-850">{prod.productId}</td>
                      <td className="px-6 py-4.5">
                        <div>
                          <p className="font-bold text-slate-900">{prod.name}</p>
                          {isLowStock && (
                            <span className="inline-flex items-center gap-1 rounded bg-red-50 px-1.5 py-0.5 text-[9px] font-bold text-red-600 mt-1 uppercase border border-red-100">
                              <AlertTriangle size={8} />
                              Low Stock (Min: {prod.minStockThreshold})
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4.5">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">
                          {prod.category}
                        </span>
                      </td>
                      <td className="px-6 py-4.5 text-right font-bold text-slate-900">
                        ${prod.unitPrice.toFixed(2)}
                      </td>
                      <td className="px-6 py-4.5 text-center">
                        <span className={`text-sm font-extrabold ${
                          isLowStock ? 'text-red-600' : 'text-slate-900'
                        }`}>
                          {prod.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4.5 font-semibold text-slate-650">{prod.supplier?.name || 'Unassigned'}</td>
                      <td className="px-6 py-4.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Stock Adjust button */}
                          <button
                            onClick={() => openStockModal(prod)}
                            title="Adjust Stock"
                            className="flex items-center space-x-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-slate-600 transition hover:bg-blue-50 hover:text-blue-600 hover:border-blue-100"
                          >
                            <TrendingUp size={12} />
                            <span>Adjust</span>
                          </button>

                          {/* Edit button */}
                          <button
                            onClick={() => openEditModal(prod)}
                            title="Edit Product"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                          >
                            <Edit2 size={14} />
                          </button>

                          {/* Delete button (Admin Only) */}
                          <button
                            onClick={() => handleDeleteProduct(prod._id)}
                            title="Delete Product"
                            disabled={!isAdmin}
                            className={`rounded-lg p-1.5 transition ${
                              isAdmin
                                ? 'text-slate-400 hover:bg-red-50 hover:text-red-650'
                                : 'text-slate-200 cursor-not-allowed'
                            }`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Modal Component */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSave={handleCreateOrUpdateProduct}
        product={selectedProduct}
      />

      {/* Stock Adjust Modal Component */}
      <StockModal
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        onSave={handleAdjustStock}
        product={selectedProduct}
      />
    </div>
  );
};

export default Products;
