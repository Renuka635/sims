import React, { useState, useEffect } from 'react';
import { X, ArrowUpRight, ArrowDownRight, AlertTriangle } from 'lucide-react';

const StockModal = ({ isOpen, onClose, onSave, product = null }) => {
  const [formData, setFormData] = useState({
    type: 'Stock In',
    quantity: '',
    reference: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        type: 'Stock In',
        quantity: '',
        reference: '',
      });
      setError(null);
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const qty = Number(formData.quantity);
    if (isNaN(qty) || qty <= 0) {
      setError('Please enter a valid positive quantity.');
      setLoading(false);
      return;
    }

    if (formData.type === 'Stock Out' && product && product.quantity < qty) {
      setError(`Insufficient stock. You are trying to stock out ${qty} items, but only ${product.quantity} are in stock.`);
      setLoading(false);
      return;
    }

    try {
      await onSave({
        productId: product._id,
        type: formData.type,
        quantity: qty,
        reference: formData.reference,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to complete transaction.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden ring-1 ring-black/5 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between bg-slate-50 border-b border-slate-100 px-6 py-4.5">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Adjust Stock Level</h3>
            <p className="text-[10px] text-slate-400 font-medium">Product: {product.name} ({product.productId})</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-100 p-3 text-xs text-red-600 font-medium">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Current Stock info card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current Stock</p>
              <h4 className="text-2xl font-bold text-slate-800">{product.quantity} units</h4>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Threshold Limit</p>
              <h4 className="text-sm font-semibold text-slate-600">{product.minStockThreshold} units</h4>
            </div>
          </div>

          {/* Transaction Type selection buttons */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">
              Adjustment Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, type: 'Stock In' }))}
                className={`flex items-center justify-center space-x-2 rounded-xl py-2.5 text-xs font-bold transition border ${
                  formData.type === 'Stock In'
                    ? 'bg-green-50 text-green-700 border-green-600 ring-1 ring-green-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <ArrowUpRight size={16} />
                <span>Stock In (+)</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, type: 'Stock Out' }))}
                className={`flex items-center justify-center space-x-2 rounded-xl py-2.5 text-xs font-bold transition border ${
                  formData.type === 'Stock Out'
                    ? 'bg-red-50 text-red-700 border-red-600 ring-1 ring-red-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <ArrowDownRight size={16} />
                <span>Stock Out (-)</span>
              </button>
            </div>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">
              Quantity to Adjust *
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              placeholder="e.g. 15"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              required
            />
          </div>

          {/* Reference / Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">
              Reference / Notes
            </label>
            <input
              type="text"
              name="reference"
              value={formData.reference}
              onChange={handleChange}
              placeholder="e.g. PO-10022, Damage write-off, Invoice #88"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4.5 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4.5 py-2 text-xs font-bold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex items-center justify-center space-x-1.5 rounded-lg px-4.5 py-2 text-xs font-bold text-white transition disabled:opacity-50 ${
                formData.type === 'Stock In' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              <span>{loading ? 'Processing...' : 'Confirm Adjustment'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StockModal;
