import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBookingById, cancelBooking, updateBookingStatus } from '../api/bookingApi';
import { useAuth } from '../context/AuthContext';
import ReviewForm from '../components/ReviewForm';

const statusStyles = {
  pending: { background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)' },
  confirmed: { background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.2)' },
  completed: { background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' },
  cancelled: { background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' },
};

const statusLabels = { pending: 'Pending', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled' };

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
    const init = async () => {
      try {
        const data = await getBookingById(id);
        setBooking(data.booking);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id]);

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
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0f' }}>
        <div className="animate-pulse text-slate-500">Loading booking...</div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0f' }}>
        <div className="text-center">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-xl font-semibold text-white">Booking not found</h2>
          <button onClick={() => navigate(-1)} className="mt-4 text-indigo-400 font-medium hover:text-indigo-300 transition">Go Back</button>
        </div>
      </div>
    );
  }

  const statusStyle = statusStyles[booking.status] || statusStyles.pending;
  const statusLabel = statusLabels[booking.status] || 'Pending';
  const currentStep = getTimelineStep(booking.status);
  const isCustomer = user?.id === booking.customer_id;
  const isVendor = user?.id === booking.vendor_id;

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: '#0a0a0f' }}>
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Back */}
        <button
          onClick={() => navigate(isCustomer ? '/bookings' : '/vendor/bookings')}
          className="flex items-center gap-2 text-slate-500 hover:text-indigo-400 text-sm font-medium transition"
        >
          ← Back to Bookings
        </button>

        {/* Header Card */}
        <div className="card-dark overflow-hidden">
          <div className="h-1" style={{ background: 'linear-gradient(90deg, #6366f1, #06b6d4)' }} />
          <div className="p-8">
            <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
              <div>
                <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>{booking.service_title}</h1>
                <p className="text-slate-500 text-sm mt-1">{booking.service_category}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold px-3 py-1.5 rounded-full" style={statusStyle}>
                  {statusLabel}
                </span>
                <div className="text-2xl font-bold" style={{ color: '#6366f1' }}>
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
                <div key={label} className="rounded-xl p-4" style={{ background: '#1a1a24' }}>
                  <div className="text-xs text-slate-500 font-medium mb-1">{label}</div>
                  <div className="text-white font-semibold text-sm">{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Status Timeline */}
        {booking.status !== 'cancelled' && (
          <div className="card-dark p-8">
            <h2 className="text-lg font-bold text-white mb-6" style={{ fontFamily: 'Hanken Grotesk' }}>Booking Timeline</h2>
            <div className="space-y-0">
              {timeline.map((step, index) => {
                const isDone = currentStep >= index;
                const isCurrent = currentStep === index;
                return (
                  <div key={step.key} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
                        style={isDone
                          ? { background: '#6366f1', boxShadow: '0 0 12px rgba(99,102,241,0.4)' }
                          : { background: '#1a1a24', border: '1px solid rgba(255,255,255,0.08)' }
                        }
                      >
                        {isDone ? (
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          <span className="text-xs font-bold text-slate-500">{index + 1}</span>
                        )}
                      </div>
                      {index < timeline.length - 1 && (
                        <div className="w-0.5 h-10 mt-1"
                          style={{ background: isDone && currentStep > index ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.06)' }}
                        />
                      )}
                    </div>
                    <div className="pb-8">
                      <div className="font-semibold text-sm flex items-center gap-2"
                        style={{ color: isCurrent ? '#a5b4fc' : isDone ? '#f1f5f9' : '#475569' }}
                      >
                        {step.label}
                        {isCurrent && (
                          <span className="text-xs px-2 py-0.5 rounded-full"
                            style={{ background: 'rgba(99,102,241,0.15)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}
                          >
                            Current
                          </span>
                        )}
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
          <div className="rounded-2xl p-6 text-center"
            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
          >
            <div className="text-4xl mb-2">❌</div>
            <h3 className="font-bold" style={{ color: '#f87171' }}>This booking has been cancelled</h3>
          </div>
        )}

        {/* Action Buttons */}
        <div className="card-dark p-6">
          <h2 className="text-lg font-bold text-white mb-4" style={{ fontFamily: 'Hanken Grotesk' }}>Actions</h2>
          <div className="flex flex-wrap gap-3">
            {/* Customer actions */}
            {isCustomer && ['pending', 'confirmed'].includes(booking.status) && (
              <button
                onClick={handleCancel}
                disabled={updating}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-60"
                style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}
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
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-60"
                  style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}
                >
                  ✕ Decline
                </button>
                <button
                  onClick={() => handleStatus('confirmed')}
                  disabled={updating}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-60"
                  style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)' }}
                >
                  {updating ? '...' : '✓ Confirm Booking'}
                </button>
              </>
            )}
            {isVendor && booking.status === 'confirmed' && (
              <button
                onClick={() => handleStatus('completed')}
                disabled={updating}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-60"
                style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)' }}
              >
                {updating ? '...' : '✓ Mark as Completed'}
              </button>
            )}

            {/* Payment button for confirmed bookings */}
            {isCustomer && booking.status === 'confirmed' && (
              <button
                onClick={() => navigate(`/payments/new?bookingId=${booking.id}`)}
                className="btn-primary px-5 py-2.5 text-sm"
              >
                💳 Make Payment
              </button>
            )}

            {booking.status === 'cancelled' || (!isCustomer && !isVendor) ? (
              <p className="text-slate-500 text-sm">No actions available</p>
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
          <div className="rounded-2xl p-6 text-center"
            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}
          >
            <div className="text-4xl mb-2">🎉</div>
            <h3 className="font-bold" style={{ color: '#34d399' }}>Review Submitted!</h3>
            <p className="text-sm mt-1" style={{ color: '#6ee7b7' }}>Thank you for your feedback</p>
            <button
              onClick={() => navigate('/reviews/my')}
              className="mt-3 text-indigo-400 text-sm font-medium hover:text-indigo-300 transition"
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
