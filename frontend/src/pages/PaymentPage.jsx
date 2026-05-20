import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { initiatePayment, makePartialPayment, requestRefund, getPaymentByBooking } from '../api/paymentApi';
import { getBookingById } from '../api/bookingApi';

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700' },
  partial: { label: 'Partially Paid', color: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Fully Paid', color: 'bg-emerald-100 text-emerald-700' },
  refunded: { label: 'Refunded', color: 'bg-red-100 text-red-600' },
};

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
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const bookingData = await getBookingById(bookingId);
      setBooking(bookingData.booking);

      // Try to get existing payment
      try {
        const paymentData = await getPaymentByBooking(bookingId);
        setPayment(paymentData.payment);
      } catch {
        // No payment yet — that's fine
      }
    } catch (err) {
      setError('Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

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
        // Partial payment on existing payment
        const data = await makePartialPayment(payment.id, payAmount);
        setPayment(data.payment);
        setSuccess(data.message);
      } else {
        // New payment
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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading payment details...</div>
      </div>
    );
  }

  const servicePrice = booking ? Number(booking.service_price) : 0;
  const amountPaid = payment ? Number(payment.amount) : 0;
  const remaining = servicePrice - amountPaid;
  const paymentStatus = payment ? statusConfig[payment.status] : null;
  const isFullyPaid = payment?.status === 'completed';
  const isRefunded = payment?.status === 'refunded';

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(`/bookings/${bookingId}`)}
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 text-sm font-medium transition mb-4"
          >
            ← Back to Booking
          </button>
          <h1 className="text-3xl font-bold text-slate-800">Payment</h1>
          <p className="text-slate-500 mt-1.5">Complete your payment for the booked service</p>
        </div>

        {/* Booking Summary */}
        {booking && (
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 mb-6 text-white">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-indigo-200 text-sm mb-1">Service</p>
                <h2 className="text-xl font-bold">{booking.service_title}</h2>
                <p className="text-indigo-200 text-sm mt-1">
                  Vendor: {booking.vendor_name} · {new Date(booking.booked_date).toLocaleDateString('en-IN')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-indigo-200 text-sm">Total Price</p>
                <p className="text-2xl font-bold">₹{servicePrice.toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}

        {/* Payment Status Card */}
        {payment && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-800">Payment Status</h2>
              <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${paymentStatus?.color}`}>
                {paymentStatus?.label}
              </span>
            </div>

            <div className="space-y-3">
              {/* Progress Bar */}
              <div>
                <div className="flex justify-between text-sm text-slate-600 mb-1.5">
                  <span>Amount Paid</span>
                  <span className="font-semibold">₹{amountPaid.toLocaleString()} / ₹{servicePrice.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-violet-500 h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((amountPaid / servicePrice) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="bg-slate-50 rounded-xl p-3 text-center">
                  <div className="text-lg font-bold text-indigo-600">₹{amountPaid.toLocaleString()}</div>
                  <div className="text-xs text-slate-500">Paid</div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 text-center">
                  <div className="text-lg font-bold text-amber-600">₹{Math.max(remaining, 0).toLocaleString()}</div>
                  <div className="text-xs text-slate-500">Remaining</div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 text-center">
                  <div className="text-lg font-bold text-slate-700">{Math.round((amountPaid / servicePrice) * 100)}%</div>
                  <div className="text-xs text-slate-500">Complete</div>
                </div>
              </div>

              {/* Transaction Ref */}
              {payment.transaction_ref && (
                <div className="text-xs text-slate-400 pt-1">
                  Transaction: <span className="font-mono">{payment.transaction_ref}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Payment Form */}
        {!isFullyPaid && !isRefunded && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 mb-6">
            <h2 className="text-lg font-bold text-slate-800 mb-5">
              {payment ? 'Add More Payment' : 'Make Payment'}
            </h2>

            {success && (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 mb-5 text-sm">
                ✅ {success}
              </div>
            )}
            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-5 text-sm">
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handlePay} className="space-y-5">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  Amount to Pay (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    min="1"
                    max={remaining}
                    placeholder={`Max: ₹${Math.max(remaining, 0).toLocaleString()}`}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>
                <div className="flex gap-2 mt-2">
                  {[25, 50, 100].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setAmount(Math.floor((remaining * pct) / 100))}
                      className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg font-medium hover:bg-indigo-100 transition"
                    >
                      {pct}%
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAmount(remaining)}
                    className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg font-medium hover:bg-indigo-100 transition"
                  >
                    Pay Full
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={paying}
                className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-3 rounded-xl font-semibold hover:from-indigo-700 hover:to-violet-700 transition shadow-sm disabled:opacity-60"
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
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center mb-6">
            <div className="text-5xl mb-3">✅</div>
            <h3 className="text-xl font-bold text-emerald-700">Payment Complete!</h3>
            <p className="text-emerald-600 mt-2">You have fully paid for this service.</p>
          </div>
        )}

        {/* Refunded State */}
        {isRefunded && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center mb-6">
            <div className="text-5xl mb-3">↩️</div>
            <h3 className="text-xl font-bold text-red-700">Payment Refunded</h3>
            <p className="text-red-600 mt-2">This payment has been refunded.</p>
          </div>
        )}

        {/* Refund Button */}
        {payment && !isRefunded && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-2">Request Refund</h2>
            <p className="text-slate-500 text-sm mb-4">
              Requesting a refund will cancel your booking and return all payments.
            </p>
            <button
              onClick={handleRefund}
              disabled={refunding}
              className="bg-red-50 text-red-600 border border-red-200 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-100 transition disabled:opacity-60"
            >
              {refunding ? 'Processing...' : '↩️ Request Refund'}
            </button>
          </div>
        )}

        {/* View History */}
        <div className="mt-4 text-center">
          <button
            onClick={() => navigate('/payments/history')}
            className="text-indigo-600 text-sm font-medium hover:underline"
          >
            View Payment History →
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;