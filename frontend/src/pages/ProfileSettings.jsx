import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, ShieldAlert, Key, Save, CheckCircle, AlertTriangle } from 'lucide-react';

const ProfileSettings = () => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [profileMessage, setProfileMessage] = useState(null);
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setProfileMessage(null);

    // Simulate update delay
    setTimeout(() => {
      setLoading(false);
      setProfileMessage({
        type: 'success',
        text: 'Profile information updated successfully! (Demoworkspace simulation)',
      });
    }, 800);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (passwordData.newPassword.length < 6) {
      setPasswordMessage({
        type: 'error',
        text: 'New password must be at least 6 characters long.',
      });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({
        type: 'error',
        text: 'New passwords do not match.',
      });
      return;
    }

    setLoading(true);
    // Simulate password change
    setTimeout(() => {
      setLoading(false);
      setPasswordMessage({
        type: 'success',
        text: 'Password changed successfully!',
      });
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">System Profile Settings</h1>
        <p className="text-xs text-slate-500 font-medium">Manage operator settings, credentials, and authentication access.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Col: Profile info summary card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Operator Metadata</h3>
          <div className="flex flex-col items-center justify-center text-center py-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-slate-400 border-2 border-slate-200">
              <User size={38} />
            </div>
            <h4 className="text-sm font-bold text-slate-800 mt-3">{user?.name}</h4>
            <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>
            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase mt-3 ${
              user?.role === 'Admin'
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-blue-50 text-blue-700 border border-blue-200'
            }`}>
              {user?.role}
            </span>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-[10px] text-slate-500 leading-normal space-y-1">
            <p className="font-bold text-slate-650 uppercase tracking-wider">Role Permissions</p>
            {user?.role === 'Admin' ? (
              <p>As an <strong className="text-slate-700">Administrator</strong>, you have full privileges including registering products, editing logs, registering suppliers, and deleting stock entries.</p>
            ) : (
              <p>As an <strong className="text-slate-700">Inventory Manager</strong>, you can adjust stock levels, add products, add suppliers, and view analytics reports. Deletion is restricted.</p>
            )}
          </div>
        </div>

        {/* Right Col: Action Forms (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Form 1: General Info */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4">
              General Account Information
            </h3>
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              {profileMessage && (
                <div className={`flex items-start gap-2.5 rounded-xl border p-4 text-xs font-medium ${
                  profileMessage.type === 'success'
                    ? 'bg-green-50 border-green-150 text-green-700'
                    : 'bg-red-50 border-red-150 text-red-750'
                }`}>
                  {profileMessage.type === 'success' ? (
                    <CheckCircle size={16} className="shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                  )}
                  <span>{profileMessage.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => setProfileData((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-850 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData((prev) => ({ ...prev, email: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-850 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700 shadow-md shadow-blue-500/15"
                >
                  <Save size={14} />
                  <span>Update Profile</span>
                </button>
              </div>
            </form>
          </div>

          {/* Form 2: Password Change */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4">
              Security & Credentials
            </h3>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {passwordMessage && (
                <div className={`flex items-start gap-2.5 rounded-xl border p-4 text-xs font-medium ${
                  passwordMessage.type === 'success'
                    ? 'bg-green-50 border-green-150 text-green-700'
                    : 'bg-red-50 border-red-150 text-red-750'
                }`}>
                  {passwordMessage.type === 'success' ? (
                    <CheckCircle size={16} className="shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                  )}
                  <span>{passwordMessage.text}</span>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData((prev) => ({ ...prev, currentPassword: e.target.value }))}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-850 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData((prev) => ({ ...prev, newPassword: e.target.value }))}
                      placeholder="Min 6 characters"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-850 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                      placeholder="Min 6 characters"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-850 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700 shadow-md shadow-blue-500/15"
                >
                  <Key size={14} />
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
