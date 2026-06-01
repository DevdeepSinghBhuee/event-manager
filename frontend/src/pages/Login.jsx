import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(formData.email, formData.password);
      if (user.role === 'customer') navigate('/events');
      else if (user.role === 'vendor') navigate('/vendor/dashboard');
      else if (user.role === 'admin') navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#0a0a0f' }}>
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #13131f 100%)' }}
      >
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'linear-gradient(rgba(99,102,241,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.15) 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />
        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full blur-3xl opacity-20"
          style={{ background: '#6366f1' }} />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full blur-3xl opacity-15"
          style={{ background: '#06b6d4' }} />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
          >
            <span className="text-white font-bold text-lg">E</span>
          </div>
          <span className="text-white text-xl font-bold" style={{ fontFamily: 'Hanken Grotesk' }}>
            EventManager
          </span>
        </div>

        {/* Center content */}
        <div className="relative space-y-8">
          <div>
            <h1 className="text-5xl font-bold leading-tight mb-4" style={{ fontFamily: 'Hanken Grotesk' }}>
              <span className="text-white">Plan.</span>{' '}
              <span style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Connect.
              </span>{' '}
              <span className="text-white">Celebrate.</span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed">
              The all-in-one platform for creating unforgettable events and connecting with top vendors.
            </p>
          </div>

          {/* Stats */}
          <div className="flex gap-8">
            {[['500+', 'Vendors'], ['2k+', 'Events'], ['98%', 'Satisfaction']].map(([val, label]) => (
              <div key={label}>
                <div className="text-2xl font-bold text-white" style={{ fontFamily: 'Hanken Grotesk' }}>{val}</div>
                <div className="text-slate-500 text-sm">{label}</div>
              </div>
            ))}
          </div>

          {/* Testimonial */}
          <div className="rounded-2xl p-5 border border-white/5"
            style={{ background: 'rgba(255,255,255,0.03)' }}
          >
            <p className="text-slate-300 text-sm leading-relaxed italic">
              "EventManager made planning our wedding effortless. Found the perfect vendors within minutes!"
            </p>
            <div className="flex items-center gap-2 mt-3">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
              >S</div>
              <span className="text-slate-500 text-xs">Sarah K. — Bride, 2025</span>
            </div>
          </div>
        </div>

        <div className="relative text-slate-600 text-xs">© 2025 EventManager. All rights reserved.</div>
      </div>

      {/* Right Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
            >
              <span className="text-white text-sm font-bold">E</span>
            </div>
            <span className="text-lg font-bold text-white">EventManager</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Hanken Grotesk' }}>
              Welcome back
            </h2>
            <p className="text-slate-400">Sign in to continue to your account</p>
          </div>

          {error && (
            <div className="flex items-center gap-2.5 rounded-xl px-4 py-3 mb-6 text-sm border"
              style={{ background: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.2)', color: '#f87171' }}
            >
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-300">Email address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
                className="input-dark"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-300">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="••••••••"
                className="input-dark"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Signing in...
                </span>
              ) : 'Sign In →'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
            <span className="text-slate-600 text-xs">OR</span>
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
          </div>

          {/* Test credentials */}
          <div className="rounded-xl p-4 mb-6 border"
            style={{ background: 'rgba(99,102,241,0.05)', borderColor: 'rgba(99,102,241,0.15)' }}
          >
            <p className="text-indigo-400 text-xs font-semibold mb-2">🧪 Test Credentials</p>
            <div className="space-y-1 text-xs text-slate-400">
              <p>Customer: <span className="font-mono text-slate-300">customer@test.com</span></p>
              <p>Vendor: <span className="font-mono text-slate-300">vendor@test.com</span></p>
              <p>Password: <span className="font-mono text-slate-300">password123</span></p>
            </div>
          </div>

          <p className="text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;