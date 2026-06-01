import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPaymentHistory } from '../api/paymentApi';

const statusStyles = {
  pending: { background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)' },
  partial: { background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.2)' },
  completed: { background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' },
  refunded: { background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' },
};

const statusLabels = { pending: 'Pending', partial: 'Partial', completed: 'Paid', refunded: 'Refunded' };

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      try {
        const data = await getPaymentHistory();
        setPayments(data.payments || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const filtered = filter === 'all' ? payments : payments.filter((p) => p.status === filter);

  const totalPaid = payments
    .filter((p) => ['completed', 'partial'].includes(p.status))
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const totalRefunded = payments
    .filter((p) => p.status === 'refunded')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: '#0a0a0f' }}>
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>Payment History</h1>
            <p className="text-slate-500 mt-1">All your transactions in one place</p>
          </div>
          <button
            onClick={() => navigate('/bookings')}
            className="text-indigo-400 text-sm font-medium hover:text-indigo-300 transition"
          >
            ← My Bookings
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="card-dark p-6">
            <div className="text-3xl font-bold mb-1" style={{ color: '#6366f1', fontFamily: 'Hanken Grotesk' }}>
              ₹{totalPaid.toLocaleString()}
            </div>
            <div className="text-slate-500 text-sm">Total Paid</div>
          </div>
          <div className="card-dark p-6">
            <div className="text-3xl font-bold text-white mb-1" style={{ fontFamily: 'Hanken Grotesk' }}>
              {payments.length}
            </div>
            <div className="text-slate-500 text-sm">Transactions</div>
          </div>
          <div className="card-dark p-6">
            <div className="text-3xl font-bold mb-1" style={{ color: '#f87171', fontFamily: 'Hanken Grotesk' }}>
              ₹{totalRefunded.toLocaleString()}
            </div>
            <div className="text-slate-500 text-sm">Total Refunded</div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 p-1 rounded-xl w-fit mb-6"
          style={{ background: '#111118', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {['all', 'pending', 'partial', 'completed', 'refunded'].map((f) => (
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
            <div className="text-5xl mb-4">💳</div>
            <h3 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: 'Hanken Grotesk' }}>
              {filter === 'all' ? 'No payments yet' : `No ${filter} payments`}
            </h3>
            <p className="text-slate-500">
              {filter === 'all' ? 'Your payment history will appear here' : 'Try a different filter'}
            </p>
          </div>
        )}

        {/* Payments List */}
        {!loading && filtered.length > 0 && (
          <div className="space-y-4">
            {filtered.map((payment) => {
              const s = statusStyles[payment.status] || statusStyles.pending;
              const label = statusLabels[payment.status] || 'Pending';
              return (
                <div
                  key={payment.id}
                  onClick={() => navigate(`/payments/new?bookingId=${payment.booking_id}`)}
                  className="card-dark p-6 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3 flex-wrap">
                        <h3 className="text-lg font-bold text-white">{payment.service_title}</h3>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={s}>
                          {label}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <span>🎉</span> Event: <span className="font-medium text-slate-300">{payment.event_title}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <span>🏪</span> Vendor: <span className="font-medium text-slate-300">{payment.vendor_name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <span>📅</span>
                          {new Date(payment.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                        {payment.transaction_ref && (
                          <div className="text-xs text-slate-600 font-mono">{payment.transaction_ref}</div>
                        )}
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="text-2xl font-bold" style={{ color: '#6366f1' }}>
                        ₹{Number(payment.amount).toLocaleString()}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        of ₹{Number(payment.service_price).toLocaleString()}
                      </div>
                      {/* Progress */}
                      <div className="w-24 rounded-full h-1.5 mt-2 ml-auto" style={{ background: '#1a1a24' }}>
                        <div
                          className="h-1.5 rounded-full"
                          style={{
                            width: `${Math.min((Number(payment.amount) / Number(payment.service_price)) * 100, 100)}%`,
                            background: '#6366f1'
                          }}
                        />
                      </div>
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

export default PaymentHistory;
