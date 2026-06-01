import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEventById, inviteVendor } from '../api/eventApi';
import { getAllVendors } from '../api/vendorApi';

const statusStyles = {
  planned: { background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.2)' },
  ongoing: { background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' },
  completed: { background: 'rgba(100,116,139,0.15)', color: '#94a3b8', border: '1px solid rgba(100,116,139,0.2)' },
};

const inviteStatusStyles = {
  pending: { background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)' },
  accepted: { background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' },
  rejected: { background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' },
};

const inviteStatusLabels = { pending: 'Pending', accepted: 'Accepted', rejected: 'Rejected' };

// ─── Invite Vendor Modal ───
const InviteModal = ({ eventId, onClose, onSuccess }) => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(null);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const init = async () => {
      try {
        const data = await getAllVendors();
        setVendors(Array.isArray(data) ? data : data.vendors || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleInvite = async (vendorId) => {
    setInviting(vendorId);
    setMessage('');
    try {
      await inviteVendor(eventId, vendorId);
      setMessage('✅ Vendor invited successfully!');
      onSuccess();
    } catch (err) {
      setMessage(`⚠️ ${err.response?.data?.message || 'Failed to invite vendor'}`);
    } finally {
      setInviting(null);
    }
  };

  const filtered = vendors.filter(
    (v) =>
      v.name?.toLowerCase().includes(search.toLowerCase()) ||
      v.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="rounded-2xl w-full max-w-lg max-h-[80vh] flex flex-col shadow-2xl"
        style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div>
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>Invite a Vendor</h2>
            <p className="text-slate-500 text-sm mt-0.5">Select a vendor to invite to your event</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition"
            style={{ background: 'rgba(255,255,255,0.05)', color: '#94a3b8' }}
          >
            ✕
          </button>
        </div>

        {/* Search */}
        <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <input
            type="text"
            placeholder="Search vendors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-dark text-sm"
          />
        </div>

        {/* Message */}
        {message && (
          <div className="mx-4 mt-3 px-4 py-2.5 rounded-xl text-sm font-medium"
            style={message.startsWith('✅')
              ? { background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#34d399' }
              : { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }
            }
          >
            {message}
          </div>
        )}

        {/* Vendor List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="text-center py-8 text-slate-500 animate-pulse">Loading vendors...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-slate-500">No vendors found</div>
          ) : (
            filtered.map((vendor) => (
              <div key={vendor.id} className="flex items-center justify-between gap-3 p-4 rounded-xl transition"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
                  >
                    {vendor.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold text-white text-sm">{vendor.name}</div>
                    {vendor.category && (
                      <div className="text-xs text-slate-500 capitalize">{vendor.category} · {vendor.location}</div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleInvite(vendor.user_id || vendor.id)}
                  disabled={inviting === (vendor.user_id || vendor.id)}
                  className="btn-primary px-4 py-1.5 text-xs disabled:opacity-60 flex-shrink-0"
                >
                  {inviting === (vendor.user_id || vendor.id) ? 'Inviting...' : 'Invite'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ───
const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);

  const fetchEvent = async () => {
    try {
      const data = await getEventById(id);
      setEvent(data.event);
      setInvitations(data.invitations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const data = await getEventById(id);
        setEvent(data.event);
        setInvitations(data.invitations || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0f' }}>
        <div className="animate-pulse text-slate-500">Loading event...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0f' }}>
        <div className="text-center">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-xl font-semibold text-white">Event not found</h2>
          <button onClick={() => navigate('/events')} className="mt-4 text-indigo-400 font-medium hover:text-indigo-300 transition">
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  const statusStyle = statusStyles[event.status] || statusStyles.planned;

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: '#0a0a0f' }}>
      {showInviteModal && (
        <InviteModal
          eventId={id}
          onClose={() => setShowInviteModal(false)}
          onSuccess={() => { fetchEvent(); }}
        />
      )}

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back */}
        <button
          onClick={() => navigate('/events')}
          className="flex items-center gap-2 text-slate-500 hover:text-indigo-400 text-sm font-medium transition"
        >
          ← Back to Events
        </button>

        {/* Event Header Card */}
        <div className="card-dark overflow-hidden">
          <div className="h-1" style={{ background: 'linear-gradient(90deg, #6366f1, #06b6d4)' }} />
          <div className="p-8">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3 flex-wrap">
                  <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>{event.title}</h1>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={statusStyle}>
                    {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                  </span>
                </div>
                {event.description && (
                  <p className="text-slate-400 leading-relaxed mb-4">{event.description}</p>
                )}
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2 text-slate-400 text-sm">
                    <span className="text-lg">📅</span>
                    {new Date(event.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                  <div className="flex items-center gap-2 text-slate-400 text-sm">
                    <span className="text-lg">📍</span>
                    {event.location}
                  </div>
                  {event.budget && (
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                      <span className="text-lg">💰</span>
                      ₹{Number(event.budget).toLocaleString()}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => navigate(`/events/${id}/edit`)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold transition"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: '#94a3b8' }}
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="btn-primary px-4 py-2 text-sm"
                >
                  + Invite Vendor
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Invitations */}
        <div className="card-dark p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>Vendor Invitations</h2>
              <p className="text-slate-500 text-sm mt-0.5">{invitations.length} invitation{invitations.length !== 1 ? 's' : ''} sent</p>
            </div>
            <button
              onClick={() => setShowInviteModal(true)}
              className="flex items-center gap-2 text-indigo-400 text-sm font-semibold hover:text-indigo-300 transition"
            >
              + Invite More
            </button>
          </div>

          {invitations.length === 0 ? (
            <div className="text-center py-12 rounded-xl" style={{ background: '#1a1a24' }}>
              <div className="text-4xl mb-3">💌</div>
              <h3 className="font-semibold text-white">No invitations yet</h3>
              <p className="text-slate-500 text-sm mt-1 mb-4">Invite vendors to make your event happen</p>
              <button
                onClick={() => setShowInviteModal(true)}
                className="btn-primary px-5 py-2 text-sm"
              >
                Invite First Vendor
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {invitations.map((inv) => {
                const invStyle = inviteStatusStyles[inv.status] || inviteStatusStyles.pending;
                const invLabel = inviteStatusLabels[inv.status] || 'Pending';
                return (
                  <div key={inv.id} className="flex items-center justify-between gap-4 p-4 rounded-xl"
                    style={{ background: '#1a1a24', border: '1px solid rgba(255,255,255,0.04)' }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                        style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
                      >
                        {inv.vendor_name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-white">{inv.vendor_name}</div>
                        <div className="text-xs text-slate-500">{inv.vendor_email}</div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold px-3 py-1.5 rounded-full" style={invStyle}>
                      {invLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetail;
