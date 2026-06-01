import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createBooking } from '../api/bookingApi';
import { getMyEvents } from '../api/eventApi';
import { getServiceById } from '../api/vendorApi';

const BookingForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const serviceId = searchParams.get('serviceId');
  const vendorId = searchParams.get('vendorId');

  const [service, setService] = useState(null);
  const [events, setEvents] = useState([]);
  const [formData, setFormData] = useState({
    event_id: '',
    booked_date: '',
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [serviceData, eventsData] = await Promise.all([
        getServiceById(serviceId),
        getMyEvents(),
      ]);
      setService(serviceData.service || serviceData);
      setEvents(eventsData.events || []);
    } catch (err) {
      setError('Failed to load booking details');
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.event_id || !formData.booked_date) {
      return setError('Please select an event and booking date');
    }

    setLoading(true);
    try {
      await createBooking({
        event_id: formData.event_id,
        service_id: serviceId,
        vendor_id: vendorId,
        booked_date: formData.booked_date,
      });
      navigate('/bookings');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0f' }}>
        <div className="animate-pulse text-slate-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4" style={{ background: '#0a0a0f' }}>
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-400 text-sm font-medium transition mb-4"
          >
            ← Go Back
          </button>
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>Book Service</h1>
          <p className="text-slate-500 mt-1.5">Complete your booking details below</p>
        </div>

        {/* Service Summary Card */}
        {service && (
          <div className="rounded-2xl p-6 mb-6 text-white"
            style={{ background: 'linear-gradient(135deg, #312e81 0%, #1e1b4b 100%)', border: '1px solid rgba(99,102,241,0.3)' }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-indigo-300 text-sm font-medium mb-1">Booking for</p>
                <h2 className="text-xl font-bold">{service.title}</h2>
                {service.category && (
                  <span className="inline-block mt-2 text-xs font-semibold px-2.5 py-1 rounded-full capitalize"
                    style={{ background: 'rgba(255,255,255,0.15)', color: 'white' }}
                  >
                    {service.category}
                  </span>
                )}
              </div>
              <div className="text-right">
                <p className="text-indigo-300 text-sm">Price</p>
                <p className="text-2xl font-bold">₹{Number(service.price).toLocaleString()}</p>
              </div>
            </div>
            {service.description && (
              <p className="text-indigo-300 text-sm mt-3 leading-relaxed">{service.description}</p>
            )}
          </div>
        )}

        {/* Form */}
        <div className="card-dark p-8">
          {error && (
            <div className="flex items-center gap-2 rounded-xl px-4 py-3 mb-6 text-sm"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}
            >
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Event Selection */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-300">
                Select Event
              </label>
              {events.length === 0 ? (
                <div className="rounded-xl px-4 py-3 text-sm"
                  style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#fbbf24' }}
                >
                  ⚠️ You have no events yet.{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/events/new')}
                    className="font-semibold underline"
                  >
                    Create one first
                  </button>
                </div>
              ) : (
                <select
                  value={formData.event_id}
                  onChange={(e) => setFormData({ ...formData, event_id: e.target.value })}
                  required
                  className="input-dark"
                >
                  <option value="">Choose an event...</option>
                  {events.map((event) => (
                    <option key={event.id} value={event.id}>
                      {event.title} — {new Date(event.date).toLocaleDateString('en-IN')}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Booking Date */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-300">
                Booking Date
              </label>
              <input
                type="date"
                value={formData.booked_date}
                onChange={(e) => setFormData({ ...formData, booked_date: e.target.value })}
                required
                min={new Date().toISOString().split('T')[0]}
                className="input-dark"
              />
              <p className="text-xs text-slate-600">
                The date you want this vendor to provide the service
              </p>
            </div>

            {/* Price Summary */}
            {service && (
              <div className="rounded-xl p-4 space-y-2" style={{ background: '#1a1a24' }}>
                <div className="flex justify-between text-sm text-slate-400">
                  <span>Service Price</span>
                  <span>₹{Number(service.price).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm font-bold pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <span className="text-slate-300">Total Amount</span>
                  <span style={{ color: '#6366f1' }}>₹{Number(service.price).toLocaleString()}</span>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={loading || events.length === 0}
                className="btn-primary flex-1 py-3 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Booking...' : 'Confirm Booking'}
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-6 py-3 rounded-xl font-semibold transition text-sm"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#94a3b8' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookingForm;
