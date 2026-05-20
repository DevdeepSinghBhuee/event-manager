import { useState, useEffect } from 'react';
import { getMyInvitations, respondToInvitation } from '../api/eventApi';

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  accepted: { label: 'Accepted', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
};

const VendorInvitations = () => {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchInvitations();
  }, []);

  const fetchInvitations = async () => {
    try {
      setLoading(true);
      const data = await getMyInvitations();
      setInvitations(data.invitations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (invitationId, status) => {
    setResponding(invitationId);
    try {
      await respondToInvitation(invitationId, status);
      setInvitations(invitations.map((inv) =>
        inv.id === invitationId ? { ...inv, status } : inv
      ));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to respond');
    } finally {
      setResponding(null);
    }
  };

  const filtered = filter === 'all' ? invitations : invitations.filter((i) => i.status === filter);

  const counts = {
    all: invitations.length,
    pending: invitations.filter((i) => i.status === 'pending').length,
    accepted: invitations.filter((i) => i.status === 'accepted').length,
    rejected: invitations.filter((i) => i.status === 'rejected').length,
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Event Invitations</h1>
          <p className="text-slate-500 mt-1">Respond to event invitations from customers</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { key: 'all', label: 'Total', color: 'text-slate-800' },
            { key: 'pending', label: 'Pending', color: 'text-amber-600' },
            { key: 'accepted', label: 'Accepted', color: 'text-emerald-600' },
            { key: 'rejected', label: 'Rejected', color: 'text-red-500' },
          ].map(({ key, label, color }) => (
            <div key={key} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center">
              <div className={`text-3xl font-bold ${color}`}>{counts[key]}</div>
              <div className="text-slate-500 text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-slate-100 p-1 w-fit shadow-sm mb-6">
          {['all', 'pending', 'accepted', 'rejected'].map((f) => (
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
            <div className="text-5xl mb-4">💌</div>
            <h3 className="text-xl font-semibold text-slate-700">
              {filter === 'all' ? 'No invitations yet' : `No ${filter} invitations`}
            </h3>
            <p className="text-slate-500 mt-2">
              {filter === 'all' ? 'Customers will invite you to their events' : 'Try a different filter'}
            </p>
          </div>
        )}

        {/* Invitations List */}
        {!loading && filtered.length > 0 && (
          <div className="space-y-4">
            {filtered.map((inv) => {
              const status = statusConfig[inv.status] || statusConfig.pending;
              return (
                <div key={inv.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                      {/* Event Info */}
                      <div className="flex items-center gap-2 mb-3">
                        <h3 className="text-xl font-bold text-slate-800">{inv.event_title}</h3>
                        <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${status.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                          {status.label}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span>📅</span>
                          {new Date(inv.event_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span>📍</span>
                          {inv.event_location}
                        </div>
                        {inv.event_budget && (
                          <div className="flex items-center gap-2 text-sm text-slate-500">
                            <span>💰</span>
                            Budget: ₹{Number(inv.event_budget).toLocaleString()}
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span>👤</span>
                          Invited by: <span className="font-medium text-slate-700">{inv.customer_name}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {inv.status === 'pending' && (
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleRespond(inv.id, 'rejected')}
                          disabled={responding === inv.id}
                          className="bg-red-50 text-red-600 border border-red-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-100 transition disabled:opacity-60"
                        >
                          ✕ Decline
                        </button>
                        <button
                          onClick={() => handleRespond(inv.id, 'accepted')}
                          disabled={responding === inv.id}
                          className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition disabled:opacity-60"
                        >
                          {responding === inv.id ? 'Saving...' : '✓ Accept'}
                        </button>
                      </div>
                    )}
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

export default VendorInvitations;