import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Package, Mail, Lock, User, ArrowRight, AlertCircle, Eye, EyeOff, ShieldAlert, ShieldCheck } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Inventory Manager',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      setError('Please fill out all fields.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await register(formData.name, formData.email, formData.password, formData.role);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left Column: Branding (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between bg-slate-900 p-12 text-white relative overflow-hidden">
        {/* Decorative Grid Gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-30"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900 to-transparent"></div>

        <div className="relative z-10 flex items-center space-x-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
            <Package size={22} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">Smart Inventory</h1>
            <span className="text-[10px] font-semibold text-blue-400 tracking-wider uppercase">Management System</span>
          </div>
        </div>

        <div className="relative z-10 my-auto max-w-md space-y-6">
          <h2 className="text-3xl font-extrabold tracking-tight leading-tight text-white">
            Register and Establish Control.
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Create an administrator profile to deploy full-stack CRUD capabilities, or register as a manager to monitor ledger movements and execute stock adjustments.
          </p>
          <div className="flex items-center gap-3.5 pt-4">
            <div className="flex -space-x-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold ring-2 ring-slate-900">A</div>
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold ring-2 ring-slate-900">M</div>
            </div>
            <p className="text-[11px] font-medium text-slate-400">
              Setting up stock registries is completed in minutes.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex justify-between text-xs text-slate-500 border-t border-slate-800 pt-6">
          <p>© 2026 Smart Inventory Management System</p>
          <p>Production Ready</p>
        </div>
      </div>

      {/* Right Column: Register Form */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8 sm:p-12 md:p-16">
        <div className="w-full max-w-md space-y-7">
          <div className="space-y-2 text-center lg:text-left">
            <div className="inline-flex lg:hidden h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 mb-2">
              <Package size={24} />
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-950">
              Create operator profile
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Join the platform to regulate and track warehouse inventory.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-100 p-4 text-xs text-red-600 font-medium animate-in fade-in slide-in-from-top-1 duration-200">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                  <User size={16} />
                </div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. John Doe"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10.5 pr-4 py-2.5 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  required
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10.5 pr-4 py-2.5 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10.5 pr-10.5 py-2.5 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Role Select */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                System Role Mapping
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, role: 'Inventory Manager' }))}
                  className={`flex flex-col items-center justify-center rounded-xl p-3 border text-center transition ${
                    formData.role === 'Inventory Manager'
                      ? 'bg-blue-50 text-blue-700 border-blue-600 ring-1 ring-blue-600'
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <ShieldCheck size={20} className="mb-1 text-blue-500" />
                  <span className="text-xs font-bold">Manager</span>
                  <span className="text-[9px] text-slate-400">Stock & adjustments</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, role: 'Admin' }))}
                  className={`flex flex-col items-center justify-center rounded-xl p-3 border text-center transition ${
                    formData.role === 'Admin'
                      ? 'bg-amber-50 text-amber-700 border-amber-500 ring-1 ring-amber-500'
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <ShieldAlert size={20} className="mb-1 text-amber-500" />
                  <span className="text-xs font-bold">Admin</span>
                  <span className="text-[9px] text-slate-400">Full control & delete</span>
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center space-x-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-700 hover:shadow-blue-500/35 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
            >
              <span>{loading ? 'Registering...' : 'Register Account'}</span>
              {!loading && <ArrowRight size={14} />}
            </button>
          </form>

          {/* Login Link */}
          <p className="text-center text-xs text-slate-500 font-medium">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-blue-600 hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
