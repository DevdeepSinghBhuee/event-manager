import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getVendorById, getVendorReviews } from '../api/vendorApi';
import { useAuth } from '../context/AuthContext';

const StarRating = ({ rating, size = 'md' }) => {
  const s = size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5';
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} className={`${s} ${star <= Math.round(rating) ? 'text-amber-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
};

const VendorPublicProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [vendor, setVendor] = useState(null);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(null);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('services');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [vendorData, reviewData] = await Promise.all([
      getVendorById(id),
      getVendorReviews(id),
     ]);
      setVendor(vendorData.vendor);
      setServices(vendorData.services || []);
      setReviews(reviewData.reviews || []);
      setAvgRating(reviewData.average_rating);
      setTotalReviews(reviewData.total_reviews || 0);
    } catch (err) {
     console.error('fetchData error:', err);
    } finally {
    setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-pulse text-slate-400 text-lg">Loading vendor profile...</div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-xl font-semibold text-slate-700">Vendor not found</h2>
          <button onClick={() => navigate('/marketplace')} className="mt-4 text-indigo-600 font-medium hover:underline">
            Back to Marketplace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Banner */}
      <div className="h-48 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-white/5 blur-3xl" />
        </div>
        <button
          onClick={() => navigate('/marketplace')}
          className="absolute top-6 left-6 flex items-center gap-2 text-white/80 hover:text-white text-sm font-medium transition"
        >
          ← Back to Marketplace
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-6 -mt-16 pb-16">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-start gap-6">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg border-4 border-white flex-shrink-0">
              {vendor.name?.charAt(0).toUpperCase()}
            </div>

            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-800">{vendor.name}</h1>
                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    {vendor.category && (
                      <span className="bg-indigo-100 text-indigo-700 text-xs font-semibold px-2.5 py-1 rounded-full capitalize">
                        {vendor.category}
                      </span>
                    )}
                    {vendor.location && (
                      <span className="text-slate-500 text-sm flex items-center gap-1">
                        📍 {vendor.location}
                      </span>
                    )}
                  </div>
                </div>

                {/* Rating */}
                {avgRating && (
                  <div className="flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                    <div>
                      <div className="text-2xl font-bold text-amber-600">{avgRating}</div>
                      <StarRating rating={avgRating} />
                    </div>
                    <div className="text-xs text-amber-700 font-medium">
                      {totalReviews} review{totalReviews !== 1 ? 's' : ''}
                    </div>
                  </div>
                )}
              </div>

              {vendor.bio && (
                <p className="text-slate-600 mt-4 leading-relaxed">{vendor.bio}</p>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-slate-100 p-1 mb-6 w-fit shadow-sm">
          {['services', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              {tab} {tab === 'services' ? `(${services.length})` : `(${totalReviews})`}
            </button>
          ))}
        </div>

        {/* Services Tab */}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {services.length === 0 ? (
              <div className="col-span-2 text-center py-16 bg-white rounded-2xl border border-slate-100">
                <div className="text-4xl mb-3">🛠️</div>
                <p className="text-slate-500">No services listed yet</p>
              </div>
            ) : (
              services.map((service) => (
                <div key={service.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="font-bold text-slate-800 text-lg">{service.title}</h3>
                      {service.category && (
                        <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full capitalize mt-1 inline-block">
                          {service.category}
                        </span>
                      )}
                      {service.description && (
                        <p className="text-slate-500 text-sm mt-2 leading-relaxed line-clamp-3">
                          {service.description}
                        </p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-2xl font-bold text-indigo-600">₹{Number(service.price).toLocaleString()}</div>
                    </div>
                  </div>

                  {user?.role === 'customer' && (
                    <button
                     onClick={() => navigate(`/bookings/new?serviceId=${service.id}&vendorId=${vendor.user_id || vendor.id}`)}
                     className="mt-4 w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:from-indigo-700 hover:to-violet-700 transition-all shadow-sm"
                    >
                     Book This Service
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                <div className="text-4xl mb-3">⭐</div>
                <p className="text-slate-500">No reviews yet</p>
              </div>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white font-bold text-sm">
                        {review.customer_name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800">{review.customer_name}</div>
                        <div className="text-xs text-slate-400">
                          {new Date(review.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                      </div>
                    </div>
                    <StarRating rating={review.rating} size="sm" />
                  </div>
                  {review.comment && (
                    <p className="text-slate-600 mt-4 leading-relaxed text-sm">{review.comment}</p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorPublicProfile;