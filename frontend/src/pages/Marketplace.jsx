import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllVendors } from '../api/vendorApi';

const CATEGORIES = ['All', 'photography', 'catering', 'music', 'decoration', 'venue', 'videography', 'other'];

const avatarGradients = [
  'linear-gradient(135deg, #6366f1, #8b5cf6)',
  'linear-gradient(135deg, #06b6d4, #0891b2)',
  'linear-gradient(135deg, #f59e0b, #d97706)',
  'linear-gradient(135deg, #10b981, #059669)',
  'linear-gradient(135deg, #ef4444, #dc2626)',
  'linear-gradient(135deg, #ec4899, #db2777)',
  'linear-gradient(135deg, #8b5cf6, #7c3aed)',
  'linear-gradient(135deg, #14b8a6, #0d9488)',
];

const getAvatarGradient = (name = '') => {
  const index = name.charCodeAt(0) % avatarGradients.length;
  return avatarGradients[index];
};

const StarRating = ({ rating }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <svg key={star} className={`w-3 h-3 ${star <= Math.round(rating) ? 'text-amber-400' : 'text-slate-700'}`} fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
  </div>
);

const VendorCard = ({ vendor }) => {
  const gradient = getAvatarGradient(vendor.name);
  return (
    <Link
      to={`/vendors/${vendor.user_id || vendor.id}`}
      className="block rounded-2xl overflow-hidden group transition-all duration-300 hover:-translate-y-1"
      style={{
        background: '#111118',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
      }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 32px rgba(99,102,241,0.15)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.3)'}
    >
      {/* Card top with avatar */}
      <div className="p-5 pb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="w-14 h-14 rounded-xl flex items-center justify-center text-white text-2xl font-bold shadow-lg flex-shrink-0"
            style={{ background: gradient }}
          >
            {vendor.name?.charAt(0).toUpperCase()}
          </div>
          {vendor.category && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full capitalize"
              style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.2)' }}
            >
              {vendor.category}
            </span>
          )}
        </div>

        <h3 className="font-bold text-white text-lg mb-1 group-hover:text-indigo-300 transition-colors"
          style={{ fontFamily: 'Hanken Grotesk' }}
        >
          {vendor.name}
        </h3>

        {vendor.bio && (
          <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed mb-3">
            {vendor.bio}
          </p>
        )}

        <div className="flex items-center justify-between">
          {vendor.location && (
            <span className="text-slate-600 text-xs flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              {vendor.location}
            </span>
          )}
          {vendor.average_rating && (
            <div className="flex items-center gap-1.5">
              <StarRating rating={vendor.average_rating} />
              <span className="text-amber-400 text-xs font-semibold">{vendor.average_rating}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card footer */}
      <div className="px-5 py-3 flex items-center justify-between"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}
      >
        <span className="text-slate-600 text-xs">
          {vendor.total_reviews || 0} review{vendor.total_reviews !== 1 ? 's' : ''}
        </span>
        <span className="text-indigo-400 text-xs font-semibold group-hover:text-indigo-300 transition-colors">
          View Profile →
        </span>
      </div>
    </Link>
  );
};

const Marketplace = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    const init = async () => {
      try {
        const data = await getAllVendors();
        setVendors(data.vendors || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const filtered = vendors.filter((v) => {
    const matchSearch =
      v.name?.toLowerCase().includes(search.toLowerCase()) ||
      v.bio?.toLowerCase().includes(search.toLowerCase()) ||
      v.location?.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === 'All' || v.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
      {/* Hero */}
      <div className="relative overflow-hidden py-20 px-6"
        style={{ background: 'linear-gradient(180deg, #0f0f1a 0%, #0a0a0f 100%)' }}
      >
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'linear-gradient(rgba(99,102,241,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.15) 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />
        {/* Glow orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-10"
          style={{ background: '#6366f1' }} />
        <div className="absolute top-0 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-10"
          style={{ background: '#06b6d4' }} />

        <div className="relative max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6"
            style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', color: '#818cf8' }}
          >
            ✨ 500+ Verified Professionals
          </div>
          <h1 className="text-5xl font-bold mb-4 leading-tight" style={{ fontFamily: 'Hanken Grotesk' }}>
            Find the{' '}
            <span style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Perfect Vendor
            </span>
          </h1>
          <p className="text-slate-400 text-lg mb-8">
            Discover and book elite event professionals vetted for performance and reliability.
          </p>

          {/* Search */}
          <div className="relative max-w-xl mx-auto">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search vendors by name, location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-xl text-sm text-white transition-all outline-none"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px)',
              }}
              onFocus={e => e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.2)'}
              onBlur={e => e.target.style.boxShadow = 'none'}
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Category Pills */}
        <div className="flex items-center gap-2 flex-wrap mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className="px-4 py-2 rounded-full text-sm font-medium transition-all capitalize"
              style={selectedCategory === cat
                ? { background: '#6366f1', color: 'white', boxShadow: '0 0 12px rgba(99,102,241,0.4)' }
                : { background: '#111118', color: '#64748b', border: '1px solid rgba(255,255,255,0.06)' }
              }
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results count */}
        {!loading && (
          <p className="text-slate-600 text-sm mb-6">
            Showing <span className="text-slate-300 font-semibold">{filtered.length}</span> vendor{filtered.length !== 1 ? 's' : ''}
            {selectedCategory !== 'All' && (
              <span> in <span className="text-indigo-400 capitalize font-semibold">{selectedCategory}</span></span>
            )}
          </p>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card-dark overflow-hidden animate-pulse">
                <div className="p-5 space-y-3">
                  <div className="w-14 h-14 rounded-xl" style={{ background: '#1a1a24' }} />
                  <div className="h-4 rounded" style={{ background: '#1a1a24', width: '70%' }} />
                  <div className="h-3 rounded" style={{ background: '#1a1a24', width: '90%' }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="card-dark text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-white mb-2">No vendors found</h3>
            <p className="text-slate-500">Try adjusting your search or filters</p>
          </div>
        )}

        {/* Vendor Grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((vendor) => (
              <VendorCard key={vendor.id} vendor={vendor} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;