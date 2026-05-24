import { useState, useEffect } from 'react';
import { getPlatformStats, getAllUsers, getAllBookings, updateUserRole, deleteUser } from '../api/adminApi';

const TABS = ['overview', 'users', 'bookings'];

const statCards = (stats) => [
  { label: 'Total Users', value: stats?.users?.total_users || 0, icon: '👥', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { label: 'Customers', value: stats?.users?.total_customers || 0, icon: '🎉', color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'Vendors', value: stats?.users?.total_vendors || 0, icon: '🏪', color: 'text-violet-600', bg: 'bg-violet-50' },
  { label: 'Total Events', value: stats?.events?.total_events || 0, icon: '📅', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: 'Total Bookings', value: stats?.bookings?.total_bookings || 0, icon: '📋', color: 'text-amber-600', bg: 'bg-amber-50' },
  { label: 'Completed Bookings', value: stats?.bookings?.completed_bookings || 0, icon: '✅', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: 'Total Revenue', value: `₹${Number(stats?.revenue?.total_revenue || 0).toLocaleString()}`, icon: '💰', color: 'text-green-600', bg: 'bg-green-50' },
  { label: 'Total Reviews', value: stats?.reviews?.total_reviews || 0, icon: '⭐', color: 'text-amber-500', bg: 'bg-amber-50' },
];

const bookingStatusConfig = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-600',
};

const roleConfig = {
  customer: 'bg-blue-100 text-blue-700',
  vendor: 'bg-violet-100 text-violet-700',
  admin: 'bg-purple-100 text-purple-700',
};

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userFilter, setUserFilter] = useState('');
  const [bookingFilter, setBookingFilter] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [updatingRole, setUpdatingRole] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [statsData, usersData, bookingsData] = await Promise.all([
        getPlatformStats(),
        getAllUsers(),
        getAllBookings(),
      ]);
      setStats(statsData);
      setUsers(usersData.users || []);
      setBookings(bookingsData.bookings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingRole(userId);
    try {
      await updateUserRole(userId, newRole);
      setUsers(users.map((u) => u.id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update role');
    } finally {
      setUpdatingRole(null);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete ${userName}? This will delete all their data.`)) return;
    setDeletingUser(userId);
    try {
      await deleteUser(userId);
      setUsers(users.filter((u) => u.id !== userId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeletingUser(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchRole = userFilter ? u.role === userFilter : true;
    const matchSearch = userSearch
      ? u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(userSearch.toLowerCase())
      : true;
    return matchRole && matchSearch;
  });

  const filteredBookings = bookingFilter
    ? bookings.filter((b) => b.status === bookingFilter)
    : bookings;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-pulse text-slate-400 text-lg">Loading admin panel...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-violet-700 py-10 px-6 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl">🛡️</div>
            <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
          </div>
          <p className="text-indigo-200 ml-13">Platform management and analytics</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-slate-100 p-1 w-fit shadow-sm mb-8">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              {tab === 'overview' ? '📊 Overview' : tab === 'users' ? '👥 Users' : '📋 Bookings'}
            </button>
          ))}
        </div>

        {/* ─── OVERVIEW TAB ─── */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {statCards(stats).map(({ label, value, icon, color, bg }) => (
                <div key={label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center text-xl mb-3`}>
                    {icon}
                  </div>
                  <div className={`text-2xl font-bold ${color}`}>{value}</div>
                  <div className="text-slate-500 text-sm mt-1">{label}</div>
                </div>
              ))}
            </div>

            {/* Booking Status Breakdown */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-5">Booking Status Breakdown</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Pending', value: stats?.bookings?.pending_bookings || 0, color: 'text-amber-600', bar: 'bg-amber-400' },
                  { label: 'Confirmed', value: stats?.bookings?.confirmed_bookings || 0, color: 'text-blue-600', bar: 'bg-blue-400' },
                  { label: 'Completed', value: stats?.bookings?.completed_bookings || 0, color: 'text-emerald-600', bar: 'bg-emerald-400' },
                  { label: 'Cancelled', value: stats?.bookings?.cancelled_bookings || 0, color: 'text-red-500', bar: 'bg-red-400' },
                ].map(({ label, value, color, bar }) => {
                  const total = stats?.bookings?.total_bookings || 1;
                  const pct = Math.round((value / total) * 100);
                  return (
                    <div key={label} className="bg-slate-50 rounded-xl p-4">
                      <div className={`text-2xl font-bold ${color}`}>{value}</div>
                      <div className="text-slate-500 text-sm mt-1 mb-2">{label}</div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5">
                        <div className={`${bar} h-1.5 rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                      <div className="text-xs text-slate-400 mt-1">{pct}%</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Revenue + Reviews */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-slate-800 mb-4">Revenue Overview</h2>
                <div className="space-y-3">
                  {[
                    ['Total Revenue', `₹${Number(stats?.revenue?.total_revenue || 0).toLocaleString()}`, 'text-green-600'],
                    ['Completed Payments', stats?.revenue?.completed_payments || 0, 'text-emerald-600'],
                    ['Partial Payments', stats?.revenue?.partial_payments || 0, 'text-amber-600'],
                    ['Refunded', stats?.revenue?.refunded_payments || 0, 'text-red-500'],
                  ].map(([label, value, color]) => (
                    <div key={label} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                      <span className="text-slate-500 text-sm">{label}</span>
                      <span className={`font-bold ${color}`}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-slate-800 mb-4">Platform Health</h2>
                <div className="space-y-3">
                  {[
                    ['Total Services', stats?.services?.total_services || 0, 'text-indigo-600'],
                    ['Total Reviews', stats?.reviews?.total_reviews || 0, 'text-amber-500'],
                    ['Avg Platform Rating', stats?.reviews?.platform_average_rating || 'N/A', 'text-amber-500'],
                    ['Planned Events', stats?.events?.planned_events || 0, 'text-blue-600'],
                    ['Completed Events', stats?.events?.completed_events || 0, 'text-emerald-600'],
                  ].map(([label, value, color]) => (
                    <div key={label} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                      <span className="text-slate-500 text-sm">{label}</span>
                      <span className={`font-bold ${color}`}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── USERS TAB ─── */}
        {activeTab === 'users' && (
          <div className="space-y-5">
            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
              <input
                type="text"
                placeholder="Search by name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition w-64"
              />
              <div className="flex gap-1 bg-white rounded-xl border border-slate-200 p-1">
                {['', 'customer', 'vendor', 'admin'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setUserFilter(r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                      userFilter === r
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:text-indigo-600'
                    }`}
                  >
                    {r || 'All'}
                  </button>
                ))}
              </div>
              <span className="text-slate-500 text-sm">{filteredUsers.length} users</span>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">User</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Role</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Joined</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                              {u.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-800 text-sm">{u.name}</div>
                              <div className="text-slate-400 text-xs">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${roleConfig[u.role]}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500 text-sm">
                          {new Date(u.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {/* Role Change */}
                            <select
                              value={u.role}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              disabled={updatingRole === u.id}
                              className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white disabled:opacity-60"
                            >
                              <option value="customer">Customer</option>
                              <option value="vendor">Vendor</option>
                              <option value="admin">Admin</option>
                            </select>
                            {/* Delete */}
                            <button
                              onClick={() => handleDeleteUser(u.id, u.name)}
                              disabled={deletingUser === u.id}
                              className="text-xs bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-100 transition disabled:opacity-60"
                            >
                              {deletingUser === u.id ? '...' : '🗑️'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ─── BOOKINGS TAB ─── */}
        {activeTab === 'bookings' && (
          <div className="space-y-5">
            {/* Filter */}
            <div className="flex gap-1 bg-white rounded-xl border border-slate-200 p-1 w-fit">
              {['', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
                <button
                  key={s}
                  onClick={() => setBookingFilter(s)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${
                    bookingFilter === s
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-indigo-600'
                  }`}
                >
                  {s || 'All'} ({s ? bookings.filter((b) => b.status === s).length : bookings.length})
                </button>
              ))}
            </div>

            {/* Bookings Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Service</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Customer</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Vendor</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Date</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Price</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50 transition">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-800 text-sm">{b.service_title}</div>
                          <div className="text-slate-400 text-xs">{b.event_title}</div>
                        </td>
                        <td className="px-6 py-4 text-slate-600 text-sm">{b.customer_name}</td>
                        <td className="px-6 py-4 text-slate-600 text-sm">{b.vendor_name}</td>
                        <td className="px-6 py-4 text-slate-500 text-sm">
                          {new Date(b.booked_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </td>
                        <td className="px-6 py-4 font-semibold text-indigo-600 text-sm">
                          ₹{Number(b.service_price).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${bookingStatusConfig[b.status]}`}>
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredBookings.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                  No bookings found
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;