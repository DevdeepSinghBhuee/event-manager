import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './routes/ProtectedRoute';

// Layout
import Navbar from './components/Navbar';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';

// Marketplace Pages
import Marketplace from './pages/Marketplace';
import VendorPublicProfile from './pages/VendorPublicProfile';

// Vendor Pages
import VendorDashboard from './pages/VendorDashboard';
import ServiceForm from './pages/ServiceForm';
import VendorInvitations from './pages/VendorInvitations';
import VendorBookings from './pages/VendorBookings';

// Event Pages
import EventsDashboard from './pages/EventsDashboard';
import EventForm from './pages/EventForm';
import EventDetail from './pages/EventDetail';

// Booking Pages
import CustomerBookings from './pages/CustomerBookings';
import BookingForm from './pages/BookingForm';
import BookingDetail from './pages/BookingDetail';

// Payment Pages
import PaymentPage from './pages/PaymentPage';
import PaymentHistory from './pages/PaymentHistory';

// Review Pages
import MyReviews from './pages/MyReviews';

// Notification Pages
import AllNotifications from './pages/AllNotifications';

// Fallback
import NotFound from './pages/NotFound';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Navbar />
          <Routes>
            {/* Redirect root to login */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* ─── Public Routes ─── */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/vendors/:id" element={<VendorPublicProfile />} />

            {/* ─── Shared Protected ─── */}
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/reviews/my" element={<ProtectedRoute><MyReviews /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><AllNotifications /></ProtectedRoute>} />

            {/* ─── Customer Routes ─── */}
            <Route path="/events" element={<ProtectedRoute><EventsDashboard /></ProtectedRoute>} />
            <Route path="/events/new" element={<ProtectedRoute><EventForm /></ProtectedRoute>} />
            <Route path="/events/:id" element={<ProtectedRoute><EventDetail /></ProtectedRoute>} />
            <Route path="/events/:id/edit" element={<ProtectedRoute><EventForm /></ProtectedRoute>} />
            <Route path="/bookings" element={<ProtectedRoute><CustomerBookings /></ProtectedRoute>} />
            <Route path="/bookings/new" element={<ProtectedRoute><BookingForm /></ProtectedRoute>} />
            <Route path="/bookings/:id" element={<ProtectedRoute><BookingDetail /></ProtectedRoute>} />
            <Route path="/payments/new" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
            <Route path="/payments/history" element={<ProtectedRoute><PaymentHistory /></ProtectedRoute>} />

            {/* ─── Vendor Routes ─── */}
            <Route path="/vendor/dashboard" element={<ProtectedRoute><VendorDashboard /></ProtectedRoute>} />
            <Route path="/vendor/services/new" element={<ProtectedRoute><ServiceForm /></ProtectedRoute>} />
            <Route path="/vendor/services/edit/:id" element={<ProtectedRoute><ServiceForm /></ProtectedRoute>} />
            <Route path="/vendor/invitations" element={<ProtectedRoute><VendorInvitations /></ProtectedRoute>} />
            <Route path="/vendor/bookings" element={<ProtectedRoute><VendorBookings /></ProtectedRoute>} />

            {/* ─── Admin Routes ─── */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute>
                  <div className="p-8 text-xl font-semibold text-gray-700">🛡️ Admin Panel — Coming in Phase 9</div>
                </ProtectedRoute>
              }
            />

            {/* ─── Unauthorized ─── */}
            <Route
              path="/unauthorized"
              element={
                <div className="min-h-screen flex flex-col items-center justify-center">
                  <h1 className="text-4xl font-bold text-red-500">403</h1>
                  <p className="text-gray-500 mt-2">You are not authorized to view this page</p>
                </div>
              }
            />

            {/* ─── 404 ─── */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;