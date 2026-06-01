import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../api/axiosInstance';

const roleMeta = {
  customer: { label: 'Customer', icon: '🎉', style: { background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.2)' } },
  vendor: { label: 'Vendor', icon: '🏪', style: { background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' } },
  admin: { label: 'Admin', icon: '🛡️', style: { background: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.2)' } },
};

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({ name: user?.name || '', email: user?.email || '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  const meta = roleMeta[user?.role] || roleMeta.customer;

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const response = await axiosInstance.put('/users/profile', formData);
      updateUser(response.data.user);
      setSuccess('Profile updated successfully!');
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4" style={{ background: '#0a0a0f' }}>
      <div className="max-w-2xl mx-auto space-y-6">

        {/* Profile Header Card */}
        <div className="card-dark overflow-hidden">
          {/* Banner */}
          <div className="h-24" style={{ background: 'linear-gradient(135deg, #312e81 0%, #1e1b4b 50%, #0c1445 100%)' }} />

          {/* Avatar + Info */}
          <div className="px-8 pb-8">
            <div className="flex items-end gap-5 -mt-10 mb-5">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)', border: '4px solid #111118' }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="pb-1">
                <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>{user?.name}</h1>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={meta.style}>
                    {meta.icon} {meta.label}
                  </span>
                  <span className="text-slate-500 text-sm">{user?.email}</span>
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 p-4 rounded-xl" style={{ background: '#1a1a24' }}>
              {[
                ['Member since', '2025'],
                ['Role', meta.label],
                ['Status', 'Active'],
              ].map(([label, value]) => (
                <div key={label} className="text-center">
                  <div className="text-lg font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>{value}</div>
                  <div className="text-xs text-slate-500">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Edit Form Card */}
        <div className="card-dark p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>Personal Information</h2>
              <p className="text-slate-500 text-sm mt-0.5">Update your name and email address</p>
            </div>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition"
                style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}
              >
                ✏️ Edit
              </button>
            )}
          </div>

          {success && (
            <div className="flex items-center gap-2 rounded-xl px-4 py-3 mb-5 text-sm"
              style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#34d399' }}
            >
              <span>✅</span> {success}
            </div>
          )}
          {error && (
            <div className="flex items-center gap-2 rounded-xl px-4 py-3 mb-5 text-sm"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}
            >
              <span>⚠️</span> {error}
            </div>
          )}

          {editing ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-300">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="input-dark"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-300">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="input-dark"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary px-6 py-2.5 disabled:opacity-60"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => { setEditing(false); setError(''); setSuccess(''); }}
                  className="px-6 py-2.5 rounded-xl font-semibold transition text-sm"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#94a3b8' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-0">
              {[['Full Name', user?.name], ['Email Address', user?.email], ['Account Role', `${meta.icon} ${meta.label}`]].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <span className="text-sm text-slate-500">{label}</span>
                  <span className="text-sm font-semibold text-white">{value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
