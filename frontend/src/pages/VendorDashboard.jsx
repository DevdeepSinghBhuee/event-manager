import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getVendorById, updateVendorProfile, deleteService } from '../api/vendorApi';

const CATEGORIES = ['photography', 'catering', 'music', 'decoration', 'venue', 'videography', 'other'];

const VendorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [vendor, setVendor] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('services');
  const [profileForm, setProfileForm] = useState({ bio: '', category: '', location: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [editingProfile, setEditingProfile] = useState(false);

  const fetchData = async () => {
    try {
      const data = await getVendorById(user.id);
      setVendor(data.vendor);
      setServices(data.services || []);
      setProfileForm({
        bio: data.vendor?.bio || '',
        category: data.vendor?.category || '',
        location: data.vendor?.location || '',
      });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const data = await getVendorById(user.id);
        setVendor(data.vendor);
        setServices(data.services || []);
        setProfileForm({
          bio: data.vendor?.bio || '',
          category: data.vendor?.category || '',
          location: data.vendor?.location || '',
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [user.id]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setProfileLoading(true);
    try {
      await updateVendorProfile(profileForm);
      setProfileSuccess('Profile updated successfully!');
      setEditingProfile(false);
      fetchData();
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      await deleteService(serviceId);
      setServices(services.filter((s) => s.id !== serviceId));
    } catch (err) {
      console.error(err);
      alert('Failed to delete service');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0f' }}>
        <div className="animate-pulse text-slate-500">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: '#0a0a0f' }}>
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Welcome Banner */}
        <div className="rounded-2xl p-8 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #13131f 0%, #1a1a2e 50%, #16213e 100%)',
            border: '1px solid rgba(99,102,241,0.2)',
            boxShadow: '0 0 40px rgba(99,102,241,0.05)',
          }}
        >
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-10"
            style={{ background: '#6366f1' }} />
          <div className="absolute -top-8 -right-8 text-8xl opacity-5">✨</div>

          <div className="relative flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-slate-500 text-sm mb-0.5">Welcome back</p>
                <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>
                  {user?.name}
                </h1>
                <p className="text-slate-400 text-sm mt-0.5">
                  {vendor?.category ? (
                    <span className="capitalize">🏪 {vendor.category} · 📍 {vendor.location}</span>
                  ) : (
                    <span className="text-amber-400">⚠️ Complete your profile to get bookings</span>
                  )}
                </p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-4">
              <div className="text-center px-5 py-3 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div className="text-2xl font-bold text-indigo-400" style={{ fontFamily: 'Hanken Grotesk' }}>
                  {services.length}
                </div>
                <div className="text-slate-500 text-xs">Services</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl w-fit"
          style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {[
            { key: 'services', label: '🛠️ Services' },
            { key: 'profile', label: '👤 Profile' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className="px-5 py-2 rounded-lg text-sm font-semibold transition-all"
              style={activeTab === key
                ? { background: '#6366f1', color: 'white' }
                : { color: '#64748b' }
              }
            >
              {label}
            </button>
          ))}
        </div>

        {/* Services Tab */}
        {activeTab === 'services' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>
                My Services
              </h2>
              <button
                onClick={() => navigate('/vendor/services/new')}
                className="btn-primary flex items-center gap-2 text-sm"
              >
                + Add Service
              </button>
            </div>

            {services.length === 0 ? (
              <div className="card-dark text-center py-16">
                <div className="text-5xl mb-4">🛠️</div>
                <h3 className="text-lg font-semibold text-white mb-2">No services yet</h3>
                <p className="text-slate-500 text-sm mb-6">Add your first service to start getting bookings</p>
                <button onClick={() => navigate('/vendor/services/new')} className="btn-primary">
                  + Add First Service
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {services.map((service) => (
                  <div key={service.id} className="card-dark p-6">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-white text-lg mb-1" style={{ fontFamily: 'Hanken Grotesk' }}>
                          {service.title}
                        </h3>
                        {service.category && (
                          <span className="text-xs font-medium px-2 py-0.5 rounded-full capitalize"
                            style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.2)' }}
                          >
                            {service.category}
                          </span>
                        )}
                        {service.description && (
                          <p className="text-slate-500 text-sm mt-2 line-clamp-2">{service.description}</p>
                        )}
                      </div>
                      <div className="text-xl font-bold text-indigo-400 flex-shrink-0" style={{ fontFamily: 'Hanken Grotesk' }}>
                        ₹{Number(service.price).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex gap-2 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <button
                        onClick={() => navigate(`/vendor/services/edit/${service.id}`)}
                        className="flex-1 py-2 rounded-lg text-sm font-medium transition-all text-slate-400 hover:text-indigo-400"
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDeleteService(service.id)}
                        className="flex-1 py-2 rounded-lg text-sm font-medium transition-all text-slate-400 hover:text-red-400"
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="card-dark p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>
                  Vendor Profile
                </h2>
                <p className="text-slate-500 text-sm mt-0.5">Shown publicly on the marketplace</p>
              </div>
              {!editingProfile && (
                <button
                  onClick={() => setEditingProfile(true)}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-indigo-400 transition-all"
                  style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}
                >
                  ✏️ Edit
                </button>
              )}
            </div>

            {profileSuccess && (
              <div className="flex items-center gap-2 rounded-xl px-4 py-3 mb-5 text-sm"
                style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#34d399' }}
              >
                ✅ {profileSuccess}
              </div>
            )}
            {profileError && (
              <div className="flex items-center gap-2 rounded-xl px-4 py-3 mb-5 text-sm"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}
              >
                ⚠️ {profileError}
              </div>
            )}

            {editingProfile ? (
              <form onSubmit={handleProfileSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-300">Category</label>
                  <select
                    value={profileForm.category}
                    onChange={(e) => setProfileForm({ ...profileForm, category: e.target.value })}
                    className="input-dark capitalize"
                  >
                    <option value="">Select a category</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c} className="capitalize bg-slate-900">{c}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-300">Location</label>
                  <input
                    type="text"
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                    placeholder="e.g. Delhi, Mumbai"
                    className="input-dark"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-300">Bio</label>
                  <textarea
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    placeholder="Tell customers about your experience..."
                    rows={4}
                    className="input-dark resize-none"
                  />
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={profileLoading} className="btn-primary disabled:opacity-60">
                    {profileLoading ? 'Saving...' : 'Save Profile'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProfile(false)}
                    className="px-6 py-2.5 rounded-lg text-sm font-semibold text-slate-400 transition-all"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-0">
                {[
                  ['Category', vendor?.category || 'Not set'],
                  ['Location', vendor?.location || 'Not set'],
                  ['Bio', vendor?.bio || 'No bio added yet'],
                ].map(([label, value]) => (
                  <div key={label} className="py-4 flex items-start gap-4"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                  >
                    <span className="text-slate-600 text-sm w-24 flex-shrink-0">{label}</span>
                    <span className="text-slate-300 text-sm capitalize">{value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorDashboard;