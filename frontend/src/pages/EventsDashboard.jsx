import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyEvents, deleteEvent } from '../api/eventApi';

const statusConfig = {
  planned: { label: 'Planned', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500', bar: 'bg-indigo-500' },
  ongoing: { label: 'Ongoing', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500', bar: 'bg-emerald-500' },
  completed: { label: 'Completed', color: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400', bar: 'bg-slate-300' },
};

const EventCard = ({ event, onDelete }) => {
  const status = statusConfig[event.status] || statusConfig.planned;
  const navigate = useNavigate();

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    await onDelete(event.id);
  };

  return (
    <div
      onClick={() => navigate(`/events/${event.id}`)}
      className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group overflow-hidden"
    >
      <div className={`h-1.5 w-full ${status.bar}`} />
      <div className="p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <h3 className="font-bold text-slate-800 text-lg group-hover:text-indigo-600 transition-colors line-clamp-1">
            {event.title}
          </h3>
          <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${status.color}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
            {status.label}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {new Date(event.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            {event.location}
          </div>
          {event.budget && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Budget: ₹{Number(event.budget).toLocaleString()}
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-5 pt-4 border-t border-slate-100">
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/events/${event.id}/edit`); }}
            className="flex-1 bg-slate-50 text-slate-600 py-2 rounded-lg text-sm font-medium hover:bg-indigo-50 hover:text-indigo-600 transition"
          >
            ✏️ Edit
          </button>
          <button
            onClick={handleDelete}
            className="flex-1 bg-slate-50 text-slate-600 py-2 rounded-lg text-sm font-medium hover:bg-red-50 hover:text-red-600 transition"
          >
            🗑️ Delete
          </button>
        </div>
      </div>
    </div>
  );
};

const EventsDashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const data = await getMyEvents();
      setEvents(data.events || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteEvent(id);
      setEvents(events.filter((e) => e.id !== id));
    } catch (err) {
      alert('Failed to delete event');
    }
  };

  const filtered = filter === 'all' ? events : events.filter((e) => e.status === filter);

  const counts = {
    all: events.length,
    planned: events.filter((e) => e.status === 'planned').length,
    ongoing: events.filter((e) => e.status === 'ongoing').length,
    completed: events.filter((e) => e.status === 'completed').length,
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">My Events</h1>
            <p className="text-slate-500 mt-1">Plan and manage all your events</p>
          </div>
          <button
            onClick={() => navigate('/events/new')}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:from-indigo-700 hover:to-violet-700 transition shadow-sm"
          >
            + Create Event
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { key: 'all', label: 'Total Events', color: 'text-slate-800' },
            { key: 'planned', label: 'Planned', color: 'text-blue-600' },
            { key: 'ongoing', label: 'Ongoing', color: 'text-emerald-600' },
            { key: 'completed', label: 'Completed', color: 'text-slate-500' },
          ].map(({ key, label, color }) => (
            <div key={key} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center">
              <div className={`text-3xl font-bold ${color}`}>{counts[key]}</div>
              <div className="text-slate-500 text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-slate-100 p-1 w-fit shadow-sm mb-6">
          {['all', 'planned', 'ongoing', 'completed'].map((f) => (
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

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 animate-pulse space-y-3">
                <div className="h-5 bg-slate-200 rounded w-3/4" />
                <div className="h-4 bg-slate-200 rounded w-1/2" />
                <div className="h-4 bg-slate-200 rounded w-2/3" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
            <div className="text-5xl mb-4">📅</div>
            <h3 className="text-xl font-semibold text-slate-700">
              {filter === 'all' ? 'No events yet' : `No ${filter} events`}
            </h3>
            <p className="text-slate-500 mt-2 mb-6">
              {filter === 'all' ? 'Create your first event to get started' : 'Try a different filter'}
            </p>
            {filter === 'all' && (
              <button
                onClick={() => navigate('/events/new')}
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition"
              >
                + Create First Event
              </button>
            )}
          </div>
        )}

        {/* Events Grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((event) => (
              <EventCard key={event.id} event={event} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsDashboard;