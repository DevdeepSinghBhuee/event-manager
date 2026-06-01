import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { initiatePayment, makePartialPayment, requestRefund, getPaymentByBooking } from '../api/paymentApi';
import { getBookingById } from '../api/bookingApi';

const statusStyles = {
  pending: { background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)' },
  partial: { background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.2)' },
  completed: { background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' },
  refunded: { background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' },
};

const statusLabels = { pending: 'Pending', partial: 'Partially Paid', completed: 'Fully Paid', refunded: 'Refunded' };

const PaymentPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('bookingId');

  const [booking, setBooking] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [paying, setPaying] = useState(false);
  const [refunding, setRefunding] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const init = async () => {
      try {
        const bookingData = await getBookingById(bookingId);
        setBooking(bookingData.booking);

        try {
          const paymentData = await getPaymentByBooking(bookingId);
          setPayment(paymentData.payment);
        } catch {
          // No payment yet — that's fine
        }
      } catch {
        setError('Failed to load booking details');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handlePay = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payAmount = parseFloat(amount);
    if (!payAmount || payAmount <= 0) {
      return setError('Please enter a valid amount');
    }

    setPaying(true);
    try {
      if (payment) {
        const data = await makePartialPayment(payment.id, payAmount);
        setPayment(data.payment);
        setSuccess(data.message);
      } else {
        const data = await initiatePayment({ booking_id: bookingId, amount: payAmount });
        setPayment(data.payment);
        setSuccess(data.message);
      }
      setAmount('');
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed');
    } finally {
      setPaying(false);
    }
  };

  const handleRefund = async () => {
    if (!window.confirm('Are you sure you want to request a refund? This will cancel your booking.')) return;
    setRefunding(true);
    setError('');
    setSuccess('');
    try {
      const data = await requestRefund(payment.id);
      setPayment(data.payment);
      setSuccess('Refund processed successfully. Your booking has been cancelled.');
    } catch (err) {
      setError(err.response?.data?.message || 'Refund failed');
    } finally {
      setRefunding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0f' }}>
        <div className="animate-pulse text-slate-500">Loading payment details...</div>
      </div>
    );
  }

  const servicePrice = booking ? Number(booking.service_price) : 0;
  const amountPaid = payment ? Number(payment.amount) : 0;
  const remaining = servicePrice - amountPaid;
  const paymentStatusStyle = payment ? statusStyles[payment.status] : null;
  const paymentStatusLabel = payment ? statusLabels[payment.status] : null;
  const isFullyPaid = payment?.status === 'completed';
  const isRefunded = payment?.status === 'refunded';

  return (
    <div className="min-h-screen py-12 px-4" style={{ background: '#0a0a0f' }}>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(`/bookings/${bookingId}`)}
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-400 text-sm font-medium transition mb-4"
          >
            ← Back to Booking
          </button>
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>Payment</h1>
          <p className="text-slate-500 mt-1.5">Complete your payment for the booked service</p>
        </div>

        {/* Booking Summary */}
        {booking && (
          <div className="rounded-2xl p-6 mb-6 text-white"
            style={{ background: 'linear-gradient(135deg, #312e81 0%, #1e1b4b 100%)', border: '1px solid rgba(99,102,241,0.3)' }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-indigo-300 text-sm mb-1">Service</p>
                <h2 className="text-xl font-bold">{booking.service_title}</h2>
                <p className="text-indigo-300 text-sm mt-1">
                  Vendor: {booking.vendor_name} · {new Date(booking.booked_date).toLocaleDateString('en-IN')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-indigo-300 text-sm">Total Price</p>
                <p className="text-2xl font-bold">₹{servicePrice.toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}

        {/* Payment Status Card */}
        {payment && (
          <div className="card-dark p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>Payment Status</h2>
              <span className="text-xs font-semibold px-3 py-1.5 rounded-full" style={paymentStatusStyle}>
                {paymentStatusLabel}
              </span>
            </div>

            <div className="space-y-3">
              {/* Progress Bar */}
              <div>
                <div className="flex justify-between text-sm text-slate-400 mb-1.5">
                  <span>Amount Paid</span>
                  <span className="font-semibold text-slate-300">₹{amountPaid.toLocaleString()} / ₹{servicePrice.toLocaleString()}</span>
                </div>
                <div className="w-full rounded-full h-2.5" style={{ background: '#1a1a24' }}>
                  <div
                    className="h-2.5 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min((amountPaid / servicePrice) * 100, 100)}%`,
                      background: 'linear-gradient(90deg, #6366f1, #06b6d4)'
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl p-3 text-center" style={{ background: '#1a1a24' }}>
                  <div className="text-lg font-bold" style={{ color: '#6366f1' }}>₹{amountPaid.toLocaleString()}</div>
                  <div className="text-xs text-slate-500">Paid</div>
                </div>
                <div className="rounded-xl p-3 text-center" style={{ background: '#1a1a24' }}>
                  <div className="text-lg font-bold" style={{ color: '#fbbf24' }}>₹{Math.max(remaining, 0).toLocaleString()}</div>
                  <div className="text-xs text-slate-500">Remaining</div>
                </div>
                <div className="rounded-xl p-3 text-center" style={{ background: '#1a1a24' }}>
                  <div className="text-lg font-bold text-white">{Math.round((amountPaid / servicePrice) * 100)}%</div>
                  <div className="text-xs text-slate-500">Complete</div>
                </div>
              </div>

              {payment.transaction_ref && (
                <div className="text-xs text-slate-500 pt-1">
                  Transaction: <span className="font-mono text-slate-400">{payment.transaction_ref}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Payment Form */}
        {!isFullyPaid && !isRefunded && (
          <div className="card-dark p-8 mb-6">
            <h2 className="text-lg font-bold text-white mb-5" style={{ fontFamily: 'Hanken Grotesk' }}>
              {payment ? 'Add More Payment' : 'Make Payment'}
            </h2>

            {success && (
              <div className="flex items-center gap-2 rounded-xl px-4 py-3 mb-5 text-sm"
                style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#34d399' }}
              >
                ✅ {success}
              </div>
            )}
            {error && (
              <div className="flex items-center gap-2 rounded-xl px-4 py-3 mb-5 text-sm"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}
              >
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handlePay} className="space-y-5">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-300">
                  Amount to Pay (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">₹</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    min="1"
                    max={remaining}
                    placeholder={`Max: ₹${Math.max(remaining, 0).toLocaleString()}`}
                    className="input-dark pl-8"
                  />
                </div>
                <div className="flex gap-2 mt-2">
                  {[25, 50, 100].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setAmount(Math.floor((remaining * pct) / 100))}
                      className="text-xs px-3 py-1.5 rounded-lg font-medium transition"
                      style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}
                    >
                      {pct}%
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAmount(remaining)}
                    className="text-xs px-3 py-1.5 rounded-lg font-medium transition"
                    style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}
                  >
                    Pay Full
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={paying}
                className="btn-primary w-full py-3 disabled:opacity-60"
              >
                {paying ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Processing...
                  </span>
                ) : `💳 Pay ₹${amount ? Number(amount).toLocaleString() : '0'}`}
              </button>
            </form>
          </div>
        )}

        {/* Fully Paid State */}
        {isFullyPaid && (
          <div className="rounded-2xl p-8 text-center mb-6"
            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}
          >
            <div className="text-5xl mb-3">✅</div>
            <h3 className="text-xl font-bold" style={{ color: '#34d399' }}>Payment Complete!</h3>
            <p className="text-sm mt-2" style={{ color: '#6ee7b7' }}>You have fully paid for this service.</p>
          </div>
        )}

        {/* Refunded State */}
        {isRefunded && (
          <div className="rounded-2xl p-8 text-center mb-6"
            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
          >
            <div className="text-5xl mb-3">↩️</div>
            <h3 className="text-xl font-bold" style={{ color: '#f87171' }}>Payment Refunded</h3>
            <p className="text-sm mt-2" style={{ color: '#fca5a5' }}>This payment has been refunded.</p>
          </div>
        )}

        {/* Refund Button */}
        {payment && !isRefunded && (
          <div className="card-dark p-6">
            <h2 className="text-lg font-bold text-white mb-2" style={{ fontFamily: 'Hanken Grotesk' }}>Request Refund</h2>
            <p className="text-slate-500 text-sm mb-4">
              Requesting a refund will cancel your booking and return all payments.
            </p>
            <button
              onClick={handleRefund}
              disabled={refunding}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-60"
              style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              {refunding ? 'Processing...' : '↩️ Request Refund'}
            </button>
          </div>
        )}

        {/* View History */}
        <div className="mt-4 text-center">
          <button
            onClick={() => navigate('/payments/history')}
            className="text-indigo-400 text-sm font-medium hover:text-indigo-300 transition"
          >
            View Payment History →
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
