import { useState } from 'react';
import { submitReview } from '../api/reviewApi';
import StarRating from './StarRating';

const ratingLabels = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

const ReviewForm = ({ bookingId, vendorName, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (rating === 0) return setError('Please select a rating');

    setLoading(true);
    try {
      await submitReview({ booking_id: bookingId, rating, comment });
      onSuccess?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl">⭐</span>
        <div>
          <h3 className="font-bold text-slate-800">Leave a Review</h3>
          <p className="text-slate-500 text-sm">Share your experience with {vendorName}</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-4 text-sm">
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Star Rating */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Your Rating
          </label>
          <div className="flex items-center gap-3">
            <StarRating rating={rating} onRate={setRating} size="lg" />
            {rating > 0 && (
              <span className="text-amber-600 font-semibold text-sm">
                {ratingLabels[rating]}
              </span>
            )}
          </div>
        </div>

        {/* Comment */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Comment <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="Tell others about your experience..."
            className="w-full bg-white border border-amber-200 rounded-xl px-4 py-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 transition resize-none text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading || rating === 0}
          className="w-full bg-amber-500 text-white py-2.5 rounded-xl font-semibold hover:bg-amber-600 transition disabled:opacity-60 disabled:cursor-not-allowed text-sm"
        >
          {loading ? 'Submitting...' : '⭐ Submit Review'}
        </button>
      </form>
    </div>
  );
};

export default ReviewForm;