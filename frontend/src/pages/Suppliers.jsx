import React, { useState, useEffect } from 'react';
import { supplierService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, Phone, Mail, MapPin, User, AlertTriangle } from 'lucide-react';
import SupplierModal from '../components/modals/SupplierModal';

const Suppliers = () => {
  const { isAdmin } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  const fetchSuppliers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await supplierService.getSuppliers();
      setSuppliers(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch supplier directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleSaveSupplier = async (supplierData) => {
    try {
      if (selectedSupplier) {
        // Edit Mode
        await supplierService.updateSupplier(selectedSupplier._id, supplierData);
      } else {
        // Add Mode
        await supplierService.createSupplier(supplierData);
      }
      fetchSuppliers();
    } catch (err) {
      throw err;
    }
  };

  const handleDeleteSupplier = async (id) => {
    if (window.confirm('Are you sure you want to remove this supplier from the directory?')) {
      try {
        await supplierService.deleteSupplier(id);
        fetchSuppliers();
      } catch (err) {
        alert(err.message || 'Failed to delete supplier. Make sure no active products are associated with it.');
      }
    }
  };

  const openAddModal = () => {
    setSelectedSupplier(null);
    setIsModalOpen(true);
  };

  const openEditModal = (supplier) => {
    setSelectedSupplier(supplier);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Supplier registry</h1>
          <p className="text-xs text-slate-500 font-medium">Manage corporate distributors, vendor details, and contact points.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700 shadow-md shadow-blue-500/15"
        >
          <Plus size={16} />
          <span>Register Supplier</span>
        </button>
      </div>

      {/* Main Grid / Table Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          <p className="text-xs font-medium text-slate-400">Loading suppliers...</p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <AlertTriangle size={32} className="text-amber-500 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-800">Connection Error</p>
          <p className="text-xs text-slate-400 mt-1">{error}</p>
        </div>
      ) : suppliers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <p className="text-sm font-bold text-slate-800">Supplier registry is empty</p>
          <p className="text-xs text-slate-400 mt-1">Click the "Register Supplier" button to setup your first supplier.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {suppliers.map((sup) => (
            <div
              key={sup._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between"
            >
              {/* Supplier Header */}
              <div className="flex items-start justify-between gap-2.5 pb-3 border-b border-slate-100">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-800 truncate">{sup.name}</h3>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-450 mt-1 font-semibold">
                    <User size={12} className="text-slate-400" />
                    <span className="truncate">Contact: {sup.contactPerson}</span>
                  </div>
                </div>
                {/* Actions */}
                <div className="flex items-center gap-0.5">
                  <button
                    onClick={() => openEditModal(sup)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    onClick={() => handleDeleteSupplier(sup._id)}
                    disabled={!isAdmin}
                    className={`rounded-lg p-1.5 transition ${
                      isAdmin
                        ? 'text-slate-400 hover:bg-red-50 hover:text-red-650'
                        : 'text-slate-200 cursor-not-allowed'
                    }`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* Details Body */}
              <div className="py-4.5 space-y-2.5 text-xs text-slate-600 font-medium">
                {/* Phone */}
                <div className="flex items-center gap-2.5">
                  <Phone size={14} className="text-slate-400 shrink-0" />
                  <a href={`tel:${sup.phone}`} className="hover:text-blue-600 hover:underline">
                    {sup.phone}
                  </a>
                </div>
                {/* Email */}
                <div className="flex items-center gap-2.5">
                  <Mail size={14} className="text-slate-400 shrink-0" />
                  <a href={`mailto:${sup.email}`} className="hover:text-blue-600 hover:underline truncate">
                    {sup.email}
                  </a>
                </div>
                {/* Address */}
                <div className="flex items-start gap-2.5">
                  <MapPin size={14} className="text-slate-400 shrink-0 mt-0.5" />
                  <span className="leading-normal line-clamp-2">{sup.address}</span>
                </div>
              </div>

              {/* Registration Footer */}
              <div className="pt-3 border-t border-slate-50 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                Joined: {new Date(sup.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Supplier Modal Component */}
      <SupplierModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveSupplier}
        supplier={selectedSupplier}
      />
    </div>
  );
};

export default Suppliers;
