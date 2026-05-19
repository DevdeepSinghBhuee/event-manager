import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllVendors } from '../api/vendorApi';

const CATEGORIES = ['All', 'photography', 'catering', 'music', 'decoration', 'venue', 'videography', 'other'];

const StarRating = ({ rating }) => {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-3.5 h-3.5 ${star <= Math.round(rating) ? 'text-amber-400' : 'text-slate-200'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
};

const VendorCard = ({ vendor }) => (
  <Link
    to={`/vendors/${vendor.user_id}`}
    className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group"
  >
    {/* Card Header */}
    <div className="h-24 bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 relative">
      <div className="absolute inset-0 bg-black/10" />
      {vendor.category && (
        <span className="absolute top-3 right-3 bg-white/20 backdrop-blur text-white text-xs font-semibold px-2.5 py-1 rounded-full capitalize">
          {vendor.category}
        </span>
      )}
    </div>

    {/* Avatar */}
    <div className="px-5 pb-5">
      <div className="-mt-7 mb-3 flex items-end justify-between">
        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-xl font-bold shadow-md border-3 border-white">
          {vendor.name?.charAt(0).toUpperCase()}
        </div>
        {vendor.average_rating && (
          <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-full">
            <StarRating rating={vendor.average_rating} />
            <span className="text-amber-700 text-xs font-semibold">{vendor.average_rating}</span>
          </div>
        )}
      </div>

      <h3 className="font-bold text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">
        {vendor.name}
      </h3>

      {vendor.bio && (
        <p className="text-slate-500 text-sm mt-1 line-clamp-2 leading-relaxed">
          {vendor.bio}
        </p>
      )}

      {vendor.location && (
        <div className="flex items-center gap-1.5 mt-3 text-slate-400 text-xs">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {vendor.location}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-400">
          {vendor.total_reviews || 0} review{vendor.total_reviews !== 1 ? 's' : ''}
        </span>
        <span className="text-indigo-600 text-xs font-semibold group-hover:underline">
          View Profile →
        </span>
      </div>
    </div>
  </Link>
);

const Marketplace = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const data = await getAllVendors();
      setVendors(data.vendors || []);
    } catch (err) {
      setError('Failed to load vendors');
    } finally {
      setLoading(false);
    }
  };

  const filtered = vendors.filter((v) => {
    const matchSearch =
      v.name?.toLowerCase().includes(search.toLowerCase()) ||
      v.bio?.toLowerCase().includes(search.toLowerCase()) ||
      v.location?.toLowerCase().includes(search.toLowerCase());
    const matchCategory =
      selectedCategory === 'All' || v.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-white/5 blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-white mb-3">Find the Perfect Vendor</h1>
          <p className="text-indigo-200 text-lg mb-8">
            Browse hundreds of verified professionals for your event
          </p>

          {/* Search Bar */}
          <div className="relative max-w-xl mx-auto">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search vendors by name, location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white rounded-2xl pl-12 pr-4 py-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-white/50 shadow-lg text-sm"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Category Filters */}
        <div className="flex items-center gap-2 flex-wrap mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all capitalize ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results count */}
        {!loading && (
          <p className="text-slate-500 text-sm mb-6">
            Showing <span className="font-semibold text-slate-800">{filtered.length}</span> vendor{filtered.length !== 1 ? 's' : ''}
            {selectedCategory !== 'All' && <span> in <span className="font-semibold text-indigo-600 capitalize">{selectedCategory}</span></span>}
          </p>
        )}

        {/* States */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
                <div className="h-24 bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 rounded w-full" />
                  <div className="h-3 bg-slate-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="text-center py-20">
            <p className="text-red-500 text-lg">{error}</p>
            <button onClick={fetchVendors} className="mt-4 text-indigo-600 font-medium hover:underline">
              Try again
            </button>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-slate-700">No vendors found</h3>
            <p className="text-slate-500 mt-2">Try adjusting your search or filters</p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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