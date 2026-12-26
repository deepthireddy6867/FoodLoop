
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import Home from './Home';
import RoleSelection from './pages/RoleSelection';
import Register from './pages/Register';
import Login from './pages/Login';
import DonorDashboard from './pages/DonorDashboard';
import CreateDonation from './pages/CreateDonation';
import NGODashboard from './pages/NGODashboard';
import AdminDashboard from './pages/AdminDashboard';

// Protect dashboard routes
function ProtectedRoute({ allowedRole, children }) {
  const token = sessionStorage.getItem('foodloop_token');
  const storedUser = sessionStorage.getItem('foodloop_user');

  let user = null;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch {
    user = null;
  }

  // Redirect if the user is not logged in
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect users who try to access another role's dashboard
  if (allowedRole && user.role !== allowedRole) {
    const dashboardRoutes = {
      donor: '/donor-dashboard',
      ngo: '/ngo-dashboard',
      admin: '/admin-dashboard',
    };

    return (
      <Navigate
        to={dashboardRoutes[user.role] || '/login'}
        replace
      />
    );
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/roles" element={<RoleSelection />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* Admin Login route */}
        <Route path="/admin-login" element={<Login />} />

        {/* Donor routes */}
        <Route
          path="/donor-dashboard"
          element={
            <ProtectedRoute allowedRole="donor">
              <DonorDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donations/new"
          element={
            <ProtectedRoute allowedRole="donor">
              <CreateDonation />
            </ProtectedRoute>
          }
        />

        {/* NGO route */}
        <Route
          path="/ngo-dashboard"
          element={
            <ProtectedRoute allowedRole="ngo">
              <NGODashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard route */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
