import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBookingById, cancelBooking, updateBookingStatus } from '../api/bookingApi';
import { useAuth } from '../context/AuthContext';
import ReviewForm from '../components/ReviewForm';
import StarRating from '../components/StarRating';

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700' },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-600' },
};

const timeline = [
  { key: 'pending', label: 'Booking Requested', desc: 'Customer submitted a booking request' },
  { key: 'confirmed', label: 'Booking Confirmed', desc: 'Vendor confirmed the booking' },
  { key: 'completed', label: 'Service Completed', desc: 'Service was delivered successfully' },
];

const BookingDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const fetchBooking = async () => {
    try {
      setLoading(true);
      const data = await getBookingById(id);
      setBooking(data.booking);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setUpdating(true);
    try {
      await cancelBooking(id);
      setBooking({ ...booking, status: 'cancelled' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setUpdating(false);
    }
  };

  const handleStatus = async (status) => {
    setUpdating(true);
    try {
      await updateBookingStatus(id, status);
      setBooking({ ...booking, status });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const getTimelineStep = (status) => {
    if (status === 'cancelled') return -1;
    return ['pending', 'confirmed', 'completed'].indexOf(status);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading booking...</div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-xl font-semibold text-slate-700">Booking not found</h2>
          <button onClick={() => navigate(-1)} className="mt-4 text-indigo-600 font-medium hover:underline">Go Back</button>
        </div>
      </div>
    );
  }

  const status = statusConfig[booking.status] || statusConfig.pending;
  const currentStep = getTimelineStep(booking.status);
  const isCustomer = user?.id === booking.customer_id;
  const isVendor = user?.id === booking.vendor_id;

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Back */}
        <button
          onClick={() => navigate(isCustomer ? '/bookings' : '/vendor/bookings')}
          className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 text-sm font-medium transition"
        >
          ← Back to Bookings
        </button>

        {/* Header Card */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-indigo-500 to-violet-600" />
          <div className="p-8">
            <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-800">{booking.service_title}</h1>
                <p className="text-slate-500 text-sm mt-1">{booking.service_category}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-sm font-semibold px-3 py-1.5 rounded-full ${status.color}`}>
                  {status.label}
                </span>
                <div className="text-2xl font-bold text-indigo-600">
                  ₹{Number(booking.service_price).toLocaleString()}
                </div>
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                ['🎉 Event', booking.event_title],
                ['📅 Event Date', new Date(booking.event_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })],
                ['📍 Location', booking.event_location],
                ['🗓️ Service Date', new Date(booking.booked_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })],
                ['👤 Customer', booking.customer_name],
                ['🏪 Vendor', booking.vendor_name],
              ].map(([label, value]) => (
                <div key={label} className="bg-slate-50 rounded-xl p-4">
                  <div className="text-xs text-slate-400 font-medium mb-1">{label}</div>
                  <div className="text-slate-800 font-semibold text-sm">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Status Timeline */}
        {booking.status !== 'cancelled' && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
            <h2 className="text-lg font-bold text-slate-800 mb-6">Booking Timeline</h2>
            <div className="space-y-0">
              {timeline.map((step, index) => {
                const isDone = currentStep >= index;
                const isCurrent = currentStep === index;
                return (
                  <div key={step.key} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                        isDone
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                          : 'bg-slate-100 text-slate-400'
                      }`}>
                        {isDone ? (
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          <span className="text-xs font-bold">{index + 1}</span>
                        )}
                      </div>
                      {index < timeline.length - 1 && (
                        <div className={`w-0.5 h-10 mt-1 ${isDone && currentStep > index ? 'bg-indigo-300' : 'bg-slate-200'}`} />
                      )}
                    </div>
                    <div className="pb-8">
                      <div className={`font-semibold text-sm ${isCurrent ? 'text-indigo-600' : isDone ? 'text-slate-800' : 'text-slate-400'}`}>
                        {step.label}
                        {isCurrent && <span className="ml-2 text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">Current</span>}
                      </div>
                      <div className="text-slate-500 text-xs mt-0.5">{step.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Cancelled State */}
        {booking.status === 'cancelled' && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
            <div className="text-4xl mb-2">❌</div>
            <h3 className="font-bold text-red-700">This booking has been cancelled</h3>
          </div>
        )}

        {/* Action Buttons */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Actions</h2>
          <div className="flex flex-wrap gap-3">
            {/* Customer actions */}
            {isCustomer && ['pending', 'confirmed'].includes(booking.status) && (
              <button
                onClick={handleCancel}
                disabled={updating}
                className="bg-red-50 text-red-600 border border-red-200 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-100 transition disabled:opacity-60"
              >
                {updating ? 'Cancelling...' : '✕ Cancel Booking'}
              </button>
            )}

            {/* Vendor actions */}
            {isVendor && booking.status === 'pending' && (
              <>
                <button
                  onClick={() => handleStatus('cancelled')}
                  disabled={updating}
                  className="bg-red-50 text-red-600 border border-red-200 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-100 transition disabled:opacity-60"
                >
                  ✕ Decline
                </button>
                <button
                  onClick={() => handleStatus('confirmed')}
                  disabled={updating}
                  className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition disabled:opacity-60"
                >
                  {updating ? '...' : '✓ Confirm Booking'}
                </button>
              </>
            )}
            {isVendor && booking.status === 'confirmed' && (
              <button
                onClick={() => handleStatus('completed')}
                disabled={updating}
                className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition disabled:opacity-60"
              >
                {updating ? '...' : '✓ Mark as Completed'}
              </button>
            )}

            {/* Payment button for confirmed bookings */}
            {isCustomer && booking.status === 'confirmed' && (
              <button
                onClick={() => navigate(`/payments/new?bookingId=${booking.id}`)}
                className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:from-indigo-700 hover:to-violet-700 transition shadow-sm"
              >
                💳 Make Payment
              </button>
            )}

            {booking.status === 'cancelled' || (!isCustomer && !isVendor) ? (
              <p className="text-slate-400 text-sm">No actions available</p>
            ) : null}
          </div>
        </div>

        {/* Review Form — only for customer on completed bookings */}
        {isCustomer && booking.status === 'completed' && !hasReviewed && (
          <ReviewForm
            bookingId={id}
            vendorName={booking.vendor_name}
            onSuccess={() => setHasReviewed(true)}
          />
        )}

        {/* Review submitted confirmation */}
        {isCustomer && hasReviewed && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center">
            <div className="text-4xl mb-2">🎉</div>
            <h3 className="font-bold text-emerald-700">Review Submitted!</h3>
            <p className="text-emerald-600 text-sm mt-1">Thank you for your feedback</p>
            <button
              onClick={() => navigate('/reviews/my')}
              className="mt-3 text-indigo-600 text-sm font-medium hover:underline"
            >
              View My Reviews →
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default BookingDetail;