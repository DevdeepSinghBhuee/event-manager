import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const navLink = (to, label) => (
    <Link
      to={to}
      onClick={() => setMobileOpen(false)}
      className={`relative text-sm font-medium transition-all duration-200 pb-0.5 ${
        isActive(to)
          ? 'text-indigo-400'
          : 'text-slate-400 hover:text-slate-100'
      }`}
    >
      {label}
      {isActive(to) && (
        <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-indigo-400 rounded-full shadow-[0_0_6px_rgba(99,102,241,0.8)]" />
      )}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-white/5"
      style={{ background: 'rgba(10, 10, 15, 0.85)', backdropFilter: 'blur(20px)' }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
          >
            <span className="text-white text-sm font-bold">E</span>
          </div>
          <span className="text-base font-bold text-slate-100 tracking-tight font-['Hanken_Grotesk']">
            Event<span className="text-indigo-400">Manager</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7">
          {!user ? (
            <>
              {navLink('/login', 'Sign In')}
              <Link
                to="/register"
                className="text-sm font-semibold px-5 py-2 rounded-lg text-white transition-all border border-indigo-500/30"
                style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}
              >
                Get Started
              </Link>
            </>
          ) : (
            <>
              {user.role === 'customer' && (
                <>
                  {navLink('/events', 'My Events')}
                  {navLink('/marketplace', 'Marketplace')}
                  {navLink('/bookings', 'Bookings')}
                </>
              )}
              {user.role === 'vendor' && (
                <>
                  {navLink('/vendor/dashboard', 'Dashboard')}
                  {navLink('/vendor/bookings', 'Bookings')}
                  {navLink('/vendor/invitations', 'Invitations')}
                </>
              )}
              {user.role === 'admin' && (
                navLink('/admin/dashboard', 'Admin Panel')
              )}

              <div className="flex items-center gap-3 pl-4 border-l border-white/10">
                <NotificationBell />
                <Link to="/profile" className="flex items-center gap-2 group">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold transition-all group-hover:shadow-[0_0_12px_rgba(99,102,241,0.5)]"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
                  >
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">
                    {user.name?.split(' ')[0]}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium text-slate-500 hover:text-red-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-500/10"
                >
                  Logout
                </button>
              </div>
            </>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden text-slate-400 hover:text-white transition-colors"
        >
          {mobileOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/5 px-6 py-4 space-y-3"
          style={{ background: 'rgba(10, 10, 15, 0.95)' }}
        >
          {!user ? (
            <>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="block text-slate-300 py-2">Sign In</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="block text-indigo-400 py-2 font-semibold">Get Started</Link>
            </>
          ) : (
            <>
              {user.role === 'customer' && (
                <>
                  <Link to="/events" onClick={() => setMobileOpen(false)} className="block text-slate-300 py-2">My Events</Link>
                  <Link to="/marketplace" onClick={() => setMobileOpen(false)} className="block text-slate-300 py-2">Marketplace</Link>
                  <Link to="/bookings" onClick={() => setMobileOpen(false)} className="block text-slate-300 py-2">Bookings</Link>
                </>
              )}
              {user.role === 'vendor' && (
                <>
                  <Link to="/vendor/dashboard" onClick={() => setMobileOpen(false)} className="block text-slate-300 py-2">Dashboard</Link>
                  <Link to="/vendor/bookings" onClick={() => setMobileOpen(false)} className="block text-slate-300 py-2">Bookings</Link>
                  <Link to="/vendor/invitations" onClick={() => setMobileOpen(false)} className="block text-slate-300 py-2">Invitations</Link>
                </>
              )}
              {user.role === 'admin' && (
                <Link to="/admin/dashboard" onClick={() => setMobileOpen(false)} className="block text-slate-300 py-2">Admin Panel</Link>
              )}
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="block text-slate-300 py-2">{user.name}</Link>
              <button onClick={handleLogout} className="block text-red-400 py-2 font-medium">Logout</button>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;