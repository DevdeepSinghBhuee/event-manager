import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getVendorBookings, updateBookingStatus } from '../api/bookingApi';

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-600', dot: 'bg-red-400' },
};

const VendorBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await getVendorBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatus = async (id, status) => {
    setUpdating(id);
    try {
      await updateBookingStatus(id, status);
      setBookings(bookings.map((b) => b.id === id ? { ...b, status } : b));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update booking');
    } finally {
      setUpdating(null);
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
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Manage Bookings</h1>
          <p className="text-slate-500 mt-1">Review and manage incoming booking requests</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
          {[
            { key: 'all', label: 'Total', color: 'text-slate-800' },
            { key: 'pending', label: 'Pending', color: 'text-amber-600' },
            { key: 'confirmed', label: 'Confirmed', color: 'text-blue-600' },
            { key: 'completed', label: 'Completed', color: 'text-emerald-600' },
            { key: 'cancelled', label: 'Cancelled', color: 'text-red-500' },
          ].map(({ key, label, color }) => (
            <div key={key} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
              <div className={`text-2xl font-bold ${color}`}>{counts[key]}</div>
              <div className="text-slate-500 text-xs mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-slate-100 p-1 w-fit shadow-sm mb-6 flex-wrap">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
                filter === f
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 animate-pulse">
                <div className="h-5 bg-slate-200 rounded w-1/2 mb-3" />
                <div className="h-4 bg-slate-200 rounded w-1/3" />
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
            <div className="text-5xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-slate-700">
              {filter === 'all' ? 'No bookings yet' : `No ${filter} bookings`}
            </h3>
            <p className="text-slate-500 mt-2">
              {filter === 'all' ? 'Bookings from customers will appear here' : 'Try a different filter'}
            </p>
          </div>
        )}

        {/* Bookings List */}
        {!loading && filtered.length > 0 && (
          <div className="space-y-4">
            {filtered.map((booking) => {
              const status = statusConfig[booking.status] || statusConfig.pending;
              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div
                      className="flex-1 cursor-pointer"
                      onClick={() => navigate(`/bookings/${booking.id}`)}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-lg font-bold text-slate-800">{booking.service_title}</h3>
                        <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${status.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                          {status.label}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span>👤</span> Customer: <span className="font-medium text-slate-700">{booking.customer_name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span>🎉</span> Event: <span className="font-medium text-slate-700">{booking.event_title}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span>📅</span> Date: <span className="font-medium text-slate-700">
                            {new Date(booking.booked_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <div className="text-xl font-bold text-indigo-600">
                        ₹{Number(booking.service_price).toLocaleString()}
                      </div>

                      {/* Action Buttons */}
                      {booking.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStatus(booking.id, 'cancelled')}
                            disabled={updating === booking.id}
                            className="bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-100 transition disabled:opacity-60"
                          >
                            ✕ Decline
                          </button>
                          <button
                            onClick={() => handleStatus(booking.id, 'confirmed')}
                            disabled={updating === booking.id}
                            className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-emerald-700 transition disabled:opacity-60"
                          >
                            {updating === booking.id ? '...' : '✓ Confirm'}
                          </button>
                        </div>
                      )}
                      {booking.status === 'confirmed' && (
                        <button
                          onClick={() => handleStatus(booking.id, 'completed')}
                          disabled={updating === booking.id}
                          className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-blue-700 transition disabled:opacity-60"
                        >
                          {updating === booking.id ? '...' : '✓ Mark Completed'}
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

export default VendorBookings;