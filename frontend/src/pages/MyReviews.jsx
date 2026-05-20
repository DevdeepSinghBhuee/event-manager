import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyReviews, deleteReview } from '../api/reviewApi';
import StarRating from '../components/StarRating';

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const data = await getMyReviews();
      setReviews(data.reviews || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    setDeleting(id);
    try {
      await deleteReview(id);
      setReviews(reviews.filter((r) => r.id !== id));
    } catch (err) {
      alert('Failed to delete review');
    } finally {
      setDeleting(null);
    }
  };

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">My Reviews</h1>
            <p className="text-slate-500 mt-1">Reviews you've left for vendors</p>
          </div>
          <button
            onClick={() => navigate('/bookings')}
            className="text-indigo-600 text-sm font-medium hover:underline"
          >
            ← My Bookings
          </button>
        </div>

        {/* Summary */}
        {reviews.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center">
              <div className="text-3xl font-bold text-slate-800">{reviews.length}</div>
              <div className="text-slate-500 text-sm mt-1">Reviews Written</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center">
              <div className="text-3xl font-bold text-amber-500">{avgRating}</div>
              <div className="text-slate-500 text-sm mt-1">Average Rating Given</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center col-span-2 sm:col-span-1">
              <div className="flex justify-center mt-1">
                <StarRating rating={Math.round(avgRating)} size="md" />
              </div>
              <div className="text-slate-500 text-sm mt-1">Your Average</div>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 animate-pulse">
                <div className="h-5 bg-slate-200 rounded w-1/2 mb-3" />
                <div className="h-4 bg-slate-200 rounded w-full mb-2" />
                <div className="h-4 bg-slate-200 rounded w-2/3" />
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && reviews.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
            <div className="text-5xl mb-4">⭐</div>
            <h3 className="text-xl font-semibold text-slate-700">No reviews yet</h3>
            <p className="text-slate-500 mt-2 mb-6">
              Complete a booking to leave your first review
            </p>
            <button
              onClick={() => navigate('/bookings')}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition"
            >
              View My Bookings
            </button>
          </div>
        )}

        {/* Reviews List */}
        {!loading && reviews.length > 0 && (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    {/* Vendor + Service */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {review.vendor_name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-800">{review.vendor_name}</div>
                        <div className="text-xs text-slate-500">{review.service_title} · {review.event_title}</div>
                      </div>
                    </div>

                    {/* Stars */}
                    <div className="flex items-center gap-2 mb-3">
                      <StarRating rating={review.rating} size="sm" />
                      <span className="text-sm font-semibold text-amber-600">{review.rating}/5</span>
                    </div>

                    {/* Comment */}
                    {review.comment && (
                      <p className="text-slate-600 text-sm leading-relaxed bg-slate-50 rounded-xl px-4 py-3">
                        "{review.comment}"
                      </p>
                    )}

                    <div className="text-xs text-slate-400 mt-3">
                      {new Date(review.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                  </div>

                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(review.id)}
                    disabled={deleting === review.id}
                    className="text-slate-400 hover:text-red-500 transition text-sm flex-shrink-0"
                  >
                    {deleting === review.id ? '...' : '🗑️'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyReviews;