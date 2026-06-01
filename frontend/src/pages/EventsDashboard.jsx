import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyEvents, deleteEvent } from '../api/eventApi';

const statusConfig = {
  planned: { label: 'Planned', color: 'text-blue-400', bg: 'rgba(59,130,246,0.15)', border: 'rgba(59,130,246,0.3)', dot: '#3b82f6' },
  ongoing: { label: 'Ongoing', color: 'text-emerald-400', bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.3)', dot: '#10b981' },
  completed: { label: 'Completed', color: 'text-slate-400', bg: 'rgba(100,116,139,0.15)', border: 'rgba(100,116,139,0.3)', dot: '#64748b' },
};

// Generate unique gradient per event based on title
const getEventGradient = (title = '') => {
  const gradients = [
    'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e1b4b 100%)',
    'linear-gradient(135deg, #0c1445 0%, #1e3a5f 50%, #0c1445 100%)',
    'linear-gradient(135deg, #1a0533 0%, #2d1052 50%, #1a0533 100%)',
    'linear-gradient(135deg, #0a2e1a 0%, #14532d 50%, #0a2e1a 100%)',
    'linear-gradient(135deg, #1a1a0a 0%, #3d2c00 50%, #1a1a0a 100%)',
    'linear-gradient(135deg, #1a0a0a 0%, #3d1515 50%, #1a0a0a 100%)',
  ];
  const index = title.charCodeAt(0) % gradients.length;
  return gradients[index];
};

const EventCard = ({ event, onDelete }) => {
  const status = statusConfig[event.status] || statusConfig.planned;
  const navigate = useNavigate();
  const gradient = getEventGradient(event.title, event.status);

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    await onDelete(event.id);
  };

  return (
    <div
      onClick={() => navigate(`/events/${event.id}`)}
      className="rounded-2xl overflow-hidden cursor-pointer group transition-all duration-300 hover:-translate-y-1"
      style={{
        background: '#111118',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
      }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 32px rgba(99,102,241,0.15)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.3)'}
    >
      {/* Gradient image area */}
      <div className="h-32 relative overflow-hidden" style={{ background: gradient }}>
        <div className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }}
        />
        {/* Status badge */}
        <div className="absolute top-3 left-3">
          <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ background: status.bg, color: status.color, border: `1px solid ${status.border}` }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: status.dot }} />
            {status.label}
          </span>
        </div>
        {/* Edit/Delete */}
        <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/events/${event.id}/edit`); }}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs transition-all"
            style={{ background: 'rgba(0,0,0,0.5)', color: '#cbd5e1' }}
          >✏️</button>
          <button
            onClick={handleDelete}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs transition-all"
            style={{ background: 'rgba(0,0,0,0.5)', color: '#f87171' }}
          >🗑️</button>
        </div>
        {/* Bottom gradient fade */}
        <div className="absolute bottom-0 left-0 right-0 h-12"
          style={{ background: 'linear-gradient(to top, #111118, transparent)' }} />
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-bold text-white text-lg mb-3 group-hover:text-indigo-300 transition-colors line-clamp-1"
          style={{ fontFamily: 'Hanken Grotesk' }}
        >
          {event.title}
        </h3>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <svg className="w-3.5 h-3.5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {new Date(event.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <svg className="w-3.5 h-3.5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            {event.location}
          </div>
          {event.budget && (
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <svg className="w-3.5 h-3.5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              ₹{Number(event.budget).toLocaleString()}
            </div>
          )}
        </div>
        <div className="mt-4 pt-4 flex items-center justify-between"
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
        >
          <span className="text-xs text-slate-600">Click to view details</span>
          <span className="text-xs text-indigo-400 font-medium group-hover:text-indigo-300 transition-colors">
            Open →
          </span>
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
    const init = async () => {
      try {
        const data = await getMyEvents();
        setEvents(data.events || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteEvent(id);
      setEvents(events.filter((e) => e.id !== id));
    } catch {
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
    <div className="min-h-screen py-10 px-4" style={{ background: '#0a0a0f' }}>
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1" style={{ fontFamily: 'Hanken Grotesk' }}>
              My Events
            </h1>
            <p className="text-slate-500">Plan and manage all your events</p>
          </div>
          <button
            onClick={() => navigate('/events/new')}
            className="btn-primary flex items-center gap-2"
          >
            + Create Event
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { key: 'all', label: 'Total Events', icon: '📅', color: '#6366f1' },
            { key: 'planned', label: 'Planned', icon: '🗓️', color: '#3b82f6' },
            { key: 'ongoing', label: 'Ongoing', icon: '⚡', color: '#10b981' },
            { key: 'completed', label: 'Completed', icon: '✅', color: '#64748b' },
          ].map(({ key, label, icon, color }) => (
            <div key={key} className="card-dark p-5 text-center">
              <div className="text-2xl mb-1">{icon}</div>
              <div className="text-3xl font-bold mb-1" style={{ color, fontFamily: 'Hanken Grotesk' }}>
                {counts[key]}
              </div>
              <div className="text-slate-500 text-xs">{label}</div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 p-1 rounded-xl w-fit mb-8"
          style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {['all', 'planned', 'ongoing', 'completed'].map((f) => (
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

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card-dark overflow-hidden animate-pulse">
                <div className="h-32" style={{ background: '#1a1a24' }} />
                <div className="p-5 space-y-3">
                  <div className="h-4 rounded" style={{ background: '#1a1a24', width: '70%' }} />
                  <div className="h-3 rounded" style={{ background: '#1a1a24', width: '50%' }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="card-dark text-center py-20">
            <div className="text-5xl mb-4">📅</div>
            <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: 'Hanken Grotesk' }}>
              {filter === 'all' ? 'No events yet' : `No ${filter} events`}
            </h3>
            <p className="text-slate-500 mb-6">
              {filter === 'all' ? 'Create your first event to get started' : 'Try a different filter'}
            </p>
            {filter === 'all' && (
              <button onClick={() => navigate('/events/new')} className="btn-primary">
                + Create First Event
              </button>
            )}
          </div>
        )}

        {/* Grid */}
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