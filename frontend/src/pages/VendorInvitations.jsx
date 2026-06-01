import { useState, useEffect } from 'react';
import { getMyInvitations, respondToInvitation } from '../api/eventApi';

const statusStyles = {
  pending: { badge: { background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)' }, dot: '#fbbf24' },
  accepted: { badge: { background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }, dot: '#34d399' },
  rejected: { badge: { background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }, dot: '#f87171' },
};

const statusLabels = { pending: 'Pending', accepted: 'Accepted', rejected: 'Rejected' };

const statColors = {
  all: '#f1f5f9',
  pending: '#fbbf24',
  accepted: '#34d399',
  rejected: '#f87171',
};

const VendorInvitations = () => {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const init = async () => {
      try {
        const data = await getMyInvitations();
        setInvitations(data.invitations || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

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
    <div className="min-h-screen py-10 px-4" style={{ background: '#0a0a0f' }}>
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>Event Invitations</h1>
          <p className="text-slate-500 mt-1">Respond to event invitations from customers</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { key: 'all', label: 'Total' },
            { key: 'pending', label: 'Pending' },
            { key: 'accepted', label: 'Accepted' },
            { key: 'rejected', label: 'Rejected' },
          ].map(({ key, label }) => (
            <div key={key} className="card-dark p-5 text-center">
              <div className="text-3xl font-bold mb-1" style={{ color: statColors[key], fontFamily: 'Hanken Grotesk' }}>
                {counts[key]}
              </div>
              <div className="text-slate-500 text-sm">{label}</div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 p-1 rounded-xl w-fit mb-6"
          style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {['all', 'pending', 'accepted', 'rejected'].map((f) => (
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
            <div className="text-5xl mb-4">💌</div>
            <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: 'Hanken Grotesk' }}>
              {filter === 'all' ? 'No invitations yet' : `No ${filter} invitations`}
            </h3>
            <p className="text-slate-500">
              {filter === 'all' ? 'Customers will invite you to their events' : 'Try a different filter'}
            </p>
          </div>
        )}

        {/* Invitations List */}
        {!loading && filtered.length > 0 && (
          <div className="space-y-4">
            {filtered.map((inv) => {
              const s = statusStyles[inv.status] || statusStyles.pending;
              const label = statusLabels[inv.status] || 'Pending';
              return (
                <div key={inv.id} className="card-dark p-6">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                      {/* Event Info */}
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <h3 className="text-xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>{inv.event_title}</h3>
                        <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full" style={s.badge}>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
                          {label}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <span>📅</span>
                          {new Date(inv.event_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <span>📍</span>
                          {inv.event_location}
                        </div>
                        {inv.event_budget && (
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <span>💰</span>
                            Budget: ₹{Number(inv.event_budget).toLocaleString()}
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <span>👤</span>
                          Invited by: <span className="font-medium text-slate-300">{inv.customer_name}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {inv.status === 'pending' && (
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleRespond(inv.id, 'rejected')}
                          disabled={responding === inv.id}
                          className="px-4 py-2 rounded-xl text-sm font-semibold transition disabled:opacity-60"
                          style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}
                        >
                          ✕ Decline
                        </button>
                        <button
                          onClick={() => handleRespond(inv.id, 'accepted')}
                          disabled={responding === inv.id}
                          className="px-4 py-2 rounded-xl text-sm font-semibold transition disabled:opacity-60"
                          style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)' }}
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
