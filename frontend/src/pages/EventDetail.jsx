import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEventById, inviteVendor } from '../api/eventApi';
import { getAllVendors } from '../api/vendorApi';

const statusConfig = {
  planned: { label: 'Planned', color: 'bg-blue-100 text-blue-700' },
  ongoing: { label: 'Ongoing', color: 'bg-emerald-100 text-emerald-700' },
  completed: { label: 'Completed', color: 'bg-slate-100 text-slate-600' },
};

const inviteStatusConfig = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700' },
  accepted: { label: 'Accepted', color: 'bg-emerald-100 text-emerald-700' },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700' },
};

// ─── Invite Vendor Modal ───
const InviteModal = ({ eventId, onClose, onSuccess }) => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(null);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const data = await getAllVendors();
      const vendorList = Array.isArray(data) ? data : data.vendors || [];
      setVendors(vendorList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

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
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Invite a Vendor</h2>
            <p className="text-slate-500 text-sm mt-0.5">Select a vendor to invite to your event</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition"
          >
            ✕
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-slate-100">
          <input
            type="text"
            placeholder="Search vendors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          />
        </div>

        {/* Message */}
        {message && (
          <div className={`mx-4 mt-3 px-4 py-2.5 rounded-xl text-sm font-medium ${message.startsWith('✅') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            {message}
          </div>
        )}

        {/* Vendor List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="text-center py-8 text-slate-400 animate-pulse">Loading vendors...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-slate-400">No vendors found</div>
          ) : (
            filtered.map((vendor) => (
              <div key={vendor.id} className="flex items-center justify-between gap-3 p-4 bg-slate-50 rounded-xl hover:bg-indigo-50 transition">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {vendor.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 text-sm">{vendor.name}</div>
                    {vendor.category && (
                      <div className="text-xs text-slate-500 capitalize">{vendor.category} · {vendor.location}</div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleInvite(vendor.user_id || vendor.id)}
                  disabled={inviting === (vendor.user_id || vendor.id)}
                  className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-xs font-semibold hover:bg-indigo-700 transition disabled:opacity-60 flex-shrink-0"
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

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      setLoading(true);
      const data = await getEventById(id);
      setEvent(data.event);
      setInvitations(data.invitations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading event...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-xl font-semibold text-slate-700">Event not found</h2>
          <button onClick={() => navigate('/events')} className="mt-4 text-indigo-600 font-medium hover:underline">
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  const status = statusConfig[event.status] || statusConfig.planned;

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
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
          className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 text-sm font-medium transition"
        >
          ← Back to Events
        </button>

        {/* Event Header Card */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-indigo-500 to-violet-600" />
          <div className="p-8">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h1 className="text-3xl font-bold text-slate-800">{event.title}</h1>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${status.color}`}>
                    {status.label}
                  </span>
                </div>
                {event.description && (
                  <p className="text-slate-600 leading-relaxed mb-4">{event.description}</p>
                )}
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2 text-slate-600 text-sm">
                    <span className="text-lg">📅</span>
                    {new Date(event.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 text-sm">
                    <span className="text-lg">📍</span>
                    {event.location}
                  </div>
                  {event.budget && (
                    <div className="flex items-center gap-2 text-slate-600 text-sm">
                      <span className="text-lg">💰</span>
                      ₹{Number(event.budget).toLocaleString()}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => navigate(`/events/${id}/edit`)}
                  className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:from-indigo-700 hover:to-violet-700 transition shadow-sm"
                >
                  + Invite Vendor
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Invitations */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-800">Vendor Invitations</h2>
              <p className="text-slate-500 text-sm mt-0.5">{invitations.length} invitation{invitations.length !== 1 ? 's' : ''} sent</p>
            </div>
            <button
              onClick={() => setShowInviteModal(true)}
              className="flex items-center gap-2 text-indigo-600 text-sm font-semibold hover:underline"
            >
              + Invite More
            </button>
          </div>

          {invitations.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-xl">
              <div className="text-4xl mb-3">💌</div>
              <h3 className="font-semibold text-slate-700">No invitations yet</h3>
              <p className="text-slate-500 text-sm mt-1 mb-4">Invite vendors to make your event happen</p>
              <button
                onClick={() => setShowInviteModal(true)}
                className="bg-indigo-600 text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
              >
                Invite First Vendor
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {invitations.map((inv) => {
                const invStatus = inviteStatusConfig[inv.status] || inviteStatusConfig.pending;
                return (
                  <div key={inv.id} className="flex items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white font-bold text-sm">
                        {inv.vendor_name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800">{inv.vendor_name}</div>
                        <div className="text-xs text-slate-500">{inv.vendor_email}</div>
                      </div>
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${invStatus.color}`}>
                      {invStatus.label}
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