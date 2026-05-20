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

  useEffect(() => {
    fetchData();
  }, []);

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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 text-sm font-medium transition mb-4"
          >
            ← Go Back
          </button>
          <h1 className="text-3xl font-bold text-slate-800">Book Service</h1>
          <p className="text-slate-500 mt-1.5">Complete your booking details below</p>
        </div>

        {/* Service Summary Card */}
        {service && (
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 mb-6 text-white">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-indigo-200 text-sm font-medium mb-1">Booking for</p>
                <h2 className="text-xl font-bold">{service.title}</h2>
                {service.category && (
                  <span className="inline-block mt-2 bg-white/20 text-white text-xs font-semibold px-2.5 py-1 rounded-full capitalize">
                    {service.category}
                  </span>
                )}
              </div>
              <div className="text-right">
                <p className="text-indigo-200 text-sm">Price</p>
                <p className="text-2xl font-bold">₹{Number(service.price).toLocaleString()}</p>
              </div>
            </div>
            {service.description && (
              <p className="text-indigo-200 text-sm mt-3 leading-relaxed">{service.description}</p>
            )}
          </div>
        )}

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 text-sm">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Event Selection */}
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                Select Event
              </label>
              {events.length === 0 ? (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700">
                  ⚠️ You have no events yet.{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/events/new')}
                    className="font-semibold underline hover:text-amber-800"
                  >
                    Create one first
                  </button>
                </div>
              ) : (
                <select
                  value={formData.event_id}
                  onChange={(e) => setFormData({ ...formData, event_id: e.target.value })}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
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
              <label className="block text-sm font-semibold text-slate-700">
                Booking Date
              </label>
              <input
                type="date"
                value={formData.booked_date}
                onChange={(e) => setFormData({ ...formData, booked_date: e.target.value })}
                required
                min={new Date().toISOString().split('T')[0]}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
              <p className="text-xs text-slate-400">
                The date you want this vendor to provide the service
              </p>
            </div>

            {/* Price Summary */}
            {service && (
              <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Service Price</span>
                  <span>₹{Number(service.price).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-800 pt-2 border-t border-slate-200">
                  <span>Total Amount</span>
                  <span className="text-indigo-600">₹{Number(service.price).toLocaleString()}</span>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={loading || events.length === 0}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-3 rounded-xl font-semibold hover:from-indigo-700 hover:to-violet-700 transition shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Booking...' : 'Confirm Booking'}
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="bg-slate-100 text-slate-700 px-6 py-3 rounded-xl font-semibold hover:bg-slate-200 transition"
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