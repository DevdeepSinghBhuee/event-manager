import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPaymentHistory } from '../api/paymentApi';

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700' },
  partial: { label: 'Partial', color: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Paid', color: 'bg-emerald-100 text-emerald-700' },
  refunded: { label: 'Refunded', color: 'bg-red-100 text-red-600' },
};

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const data = await getPaymentHistory();
      setPayments(data.payments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'all' ? payments : payments.filter((p) => p.status === filter);

  const totalPaid = payments
    .filter((p) => ['completed', 'partial'].includes(p.status))
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const totalRefunded = payments
    .filter((p) => p.status === 'refunded')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Payment History</h1>
            <p className="text-slate-500 mt-1">All your transactions in one place</p>
          </div>
          <button
            onClick={() => navigate('/bookings')}
            className="text-indigo-600 text-sm font-medium hover:underline"
          >
            ← My Bookings
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="text-3xl font-bold text-indigo-600">₹{totalPaid.toLocaleString()}</div>
            <div className="text-slate-500 text-sm mt-1">Total Paid</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="text-3xl font-bold text-slate-800">{payments.length}</div>
            <div className="text-slate-500 text-sm mt-1">Transactions</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="text-3xl font-bold text-red-500">₹{totalRefunded.toLocaleString()}</div>
            <div className="text-slate-500 text-sm mt-1">Total Refunded</div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-slate-100 p-1 w-fit shadow-sm mb-6">
          {['all', 'pending', 'partial', 'completed', 'refunded'].map((f) => (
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
            <div className="text-5xl mb-4">💳</div>
            <h3 className="text-xl font-semibold text-slate-700">
              {filter === 'all' ? 'No payments yet' : `No ${filter} payments`}
            </h3>
            <p className="text-slate-500 mt-2">
              {filter === 'all' ? 'Your payment history will appear here' : 'Try a different filter'}
            </p>
          </div>
        )}

        {/* Payments List */}
        {!loading && filtered.length > 0 && (
          <div className="space-y-4">
            {filtered.map((payment) => {
              const status = statusConfig[payment.status] || statusConfig.pending;
              return (
                <div
                  key={payment.id}
                  onClick={() => navigate(`/payments/new?bookingId=${payment.booking_id}`)}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-lg font-bold text-slate-800">{payment.service_title}</h3>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${status.color}`}>
                          {status.label}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span>🎉</span> Event: <span className="font-medium text-slate-700">{payment.event_title}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span>🏪</span> Vendor: <span className="font-medium text-slate-700">{payment.vendor_name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span>📅</span>
                          {new Date(payment.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                        {payment.transaction_ref && (
                          <div className="text-xs text-slate-400 font-mono">{payment.transaction_ref}</div>
                        )}
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="text-2xl font-bold text-indigo-600">
                        ₹{Number(payment.amount).toLocaleString()}
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        of ₹{Number(payment.service_price).toLocaleString()}
                      </div>
                      {/* Progress */}
                      <div className="w-24 bg-slate-100 rounded-full h-1.5 mt-2 ml-auto">
                        <div
                          className="bg-indigo-500 h-1.5 rounded-full"
                          style={{ width: `${Math.min((Number(payment.amount) / Number(payment.service_price)) * 100, 100)}%` }}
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