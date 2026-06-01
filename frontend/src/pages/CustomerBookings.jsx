import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyBookings, cancelBooking } from '../api/bookingApi';

const statusStyles = {
  pending: { badge: { background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)' }, dot: '#fbbf24' },
  confirmed: { badge: { background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.2)' }, dot: '#60a5fa' },
  completed: { badge: { background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }, dot: '#34d399' },
  cancelled: { badge: { background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }, dot: '#f87171' },
};

const statusLabels = { pending: 'Pending', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled' };

const statColors = { all: '#f1f5f9', pending: '#fbbf24', confirmed: '#60a5fa', completed: '#34d399', cancelled: '#f87171' };

const CustomerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [cancelling, setCancelling] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      try {
        const data = await getMyBookings();
        setBookings(data.bookings || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancelling(id);
    try {
      await cancelBooking(id);
      setBookings(bookings.map((b) => b.id === id ? { ...b, status: 'cancelled' } : b));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancelling(null);
    }
  };

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  const counts = {
    all: bookings.length,
    pending: bookings.filter((b) => b.status === 'pending').length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
    cancelled: bookings.filter((b) => b.status === 'cancelled').length,
  };

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: '#0a0a0f' }}>
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>My Bookings</h1>
            <p className="text-slate-500 mt-1">Track all your service bookings</p>
          </div>
          <button
            onClick={() => navigate('/marketplace')}
            className="btn-primary text-sm"
          >
            + Book a Service
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
          {[
            { key: 'all', label: 'Total' },
            { key: 'pending', label: 'Pending' },
            { key: 'confirmed', label: 'Confirmed' },
            { key: 'completed', label: 'Completed' },
            { key: 'cancelled', label: 'Cancelled' },
          ].map(({ key, label }) => (
            <div key={key} className="card-dark p-4 text-center">
              <div className="text-2xl font-bold mb-1" style={{ color: statColors[key], fontFamily: 'Hanken Grotesk' }}>{counts[key]}</div>
              <div className="text-slate-500 text-xs">{label}</div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 p-1 rounded-xl w-fit mb-6 flex-wrap"
          style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all"
              style={filter === f
                ? { background: '#6366f1', color: 'white' }
                : { color: '#64748b' }
              }
            >
              {f}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card-dark p-6 animate-pulse">
                <div className="h-5 rounded mb-3" style={{ background: '#1a1a24', width: '50%' }} />
                <div className="h-4 rounded" style={{ background: '#1a1a24', width: '33%' }} />
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-20 card-dark">
            <div className="text-5xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: 'Hanken Grotesk' }}>
              {filter === 'all' ? 'No bookings yet' : `No ${filter} bookings`}
            </h3>
            <p className="text-slate-500 mb-6">
              {filter === 'all' ? 'Browse the marketplace to book a service' : 'Try a different filter'}
            </p>
            {filter === 'all' && (
              <button
                onClick={() => navigate('/marketplace')}
                className="btn-primary"
              >
                Browse Marketplace
              </button>
            )}
          </div>
        )}

        {/* Bookings List */}
        {!loading && filtered.length > 0 && (
          <div className="space-y-4">
            {filtered.map((booking) => {
              const s = statusStyles[booking.status] || statusStyles.pending;
              const label = statusLabels[booking.status] || 'Pending';
              return (
                <div
                  key={booking.id}
                  className="card-dark p-6 cursor-pointer"
                  onClick={() => navigate(`/bookings/${booking.id}`)}
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3 flex-wrap">
                        <h3 className="text-lg font-bold text-white">{booking.service_title}</h3>
                        <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full" style={s.badge}>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
                          {label}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <span>🎉</span> Event: <span className="font-medium text-slate-300">{booking.event_title}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <span>🏪</span> Vendor: <span className="font-medium text-slate-300">{booking.vendor_name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <span>📅</span> Date: <span className="font-medium text-slate-300">
                            {new Date(booking.booked_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <div className="text-xl font-bold" style={{ color: '#6366f1' }}>
                        ₹{Number(booking.service_price).toLocaleString()}
                      </div>
                      {['pending', 'confirmed'].includes(booking.status) && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleCancel(booking.id); }}
                          disabled={cancelling === booking.id}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-60"
                          style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}
                        >
                          {cancelling === booking.id ? 'Cancelling...' : 'Cancel'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerBookings;
