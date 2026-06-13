import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Package, Mail, Lock, ArrowRight, AlertCircle, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Determine redirect page (from location state if protected route redirected, or dashboard)
  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please verify credentials.');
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
            Industrial Stock Intelligence. Simplified.
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Real-time tracking, automatic transaction registers, supplier mapping, and automated alert engines designed to maximize resource utilization and maintain stock continuity.
          </p>
          <div className="flex items-center gap-3.5 pt-4">
            <div className="flex -space-x-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold ring-2 ring-slate-900">A</div>
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold ring-2 ring-slate-900">M</div>
            </div>
            <p className="text-[11px] font-medium text-slate-400">
              Trusted by operators & administrators alike.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex justify-between text-xs text-slate-500 border-t border-slate-800 pt-6">
          <p>© 2026 Smart Inventory Management System</p>
          <p>Production Ready</p>
        </div>
      </div>

      {/* Right Column: Login Form */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8 sm:p-12 md:p-20">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2.5 text-center lg:text-left">
            <div className="inline-flex lg:hidden h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 mb-2">
              <Package size={24} />
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-950">
              Welcome back
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Please authenticate to access your inventory workspace.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-100 p-4 text-xs text-red-600 font-medium animate-in fade-in slide-in-from-top-1 duration-200">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10.5 pr-4 py-3 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10.5 pr-10.5 py-3 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center space-x-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-700 hover:shadow-blue-500/35 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              {!loading && <ArrowRight size={14} />}
            </button>
          </form>

          {/* Register Link */}
          <p className="text-center text-xs text-slate-500 font-medium">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-blue-600 hover:underline">
              Create an account
            </Link>
          </p>

          {/* Quick Login credentials display */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-[10px] text-slate-500 space-y-1">
            <p className="font-bold text-slate-700 uppercase tracking-wider mb-1.5">Demo Accounts Credentials</p>
            <div className="flex justify-between">
              <span>Admin: <strong className="text-slate-700">admin@sims.com</strong></span>
              <span>PW: <strong className="text-slate-700">password123</strong></span>
            </div>
            <div className="flex justify-between">
              <span>Manager: <strong className="text-slate-700">manager@sims.com</strong></span>
              <span>PW: <strong className="text-slate-700">password123</strong></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
