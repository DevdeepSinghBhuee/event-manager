import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createService, updateService, getServiceById } from '../api/vendorApi';

const CATEGORIES = ['photography', 'catering', 'music', 'decoration', 'venue', 'videography', 'other'];

const ServiceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditing);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) return;
    const load = async () => {
      try {
        const data = await getServiceById(id);
        const s = data.service;
        setFormData({
          title: s.title || '',
          description: s.description || '',
          price: s.price || '',
          category: s.category || '',
        });
      } catch {
        setError('Failed to load service');
      } finally {
        setFetchLoading(false);
      }
    };
    load();
  }, [id, isEditing]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.title || !formData.price || !formData.category) {
      return setError('Title, price and category are required');
    }
    setLoading(true);
    try {
      if (isEditing) {
        await updateService(id, formData);
      } else {
        await createService(formData);
      }
      navigate('/vendor/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save service');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0f' }}>
        <div className="animate-pulse text-slate-500">Loading service...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4" style={{ background: '#0a0a0f' }}>
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/vendor/dashboard')}
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-400 text-sm font-medium transition mb-4"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>
            {isEditing ? 'Edit Service' : 'Add New Service'}
          </h1>
          <p className="text-slate-500 mt-1.5">
            {isEditing ? 'Update your service details' : 'Create a new service listing for customers to book'}
          </p>
        </div>

        <div className="card-dark p-8">
          {error && (
            <div className="flex items-center gap-2 rounded-xl px-4 py-3 mb-6 text-sm"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}
            >
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-300">Service Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="e.g. Wedding Photography Package"
                className="input-dark"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-300">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="input-dark capitalize"
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="capitalize">{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-300">Price (₹)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₹</span>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  placeholder="0"
                  className="input-dark pl-8"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-300">
                Description <span className="text-slate-600 font-normal">(optional)</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe what's included in this service..."
                className="input-dark resize-none"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 py-3 disabled:opacity-60"
              >
                {loading ? 'Saving...' : isEditing ? 'Update Service' : 'Create Service'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/vendor/dashboard')}
                className="px-6 py-3 rounded-xl font-semibold transition text-sm"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#94a3b8' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ServiceForm;
