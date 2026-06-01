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
    <div className="rounded-2xl p-6"
      style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.2)' }}
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl">⭐</span>
        <div>
          <h3 className="font-bold text-white">Leave a Review</h3>
          <p className="text-slate-500 text-sm">Share your experience with {vendorName}</p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl px-4 py-3 mb-4 text-sm"
          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}
        >
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Star Rating */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-2">
            Your Rating
          </label>
          <div className="flex items-center gap-3">
            <StarRating rating={rating} onRate={setRating} size="lg" />
            {rating > 0 && (
              <span className="text-sm font-semibold" style={{ color: '#fbbf24' }}>
                {ratingLabels[rating]}
              </span>
            )}
          </div>
        </div>

        {/* Comment */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-1.5">
            Comment <span className="text-slate-600 font-normal">(optional)</span>
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="Tell others about your experience..."
            className="input-dark resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading || rating === 0}
          className="btn-primary w-full py-2.5 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Submitting...' : '⭐ Submit Review'}
        </button>
      </form>
    </div>
  );
};

export default ReviewForm;