import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ allowedRoles }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  // 1. Check if authenticated
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 2. Check if user has the required role (if specified)
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />; // Redirect to home if unauthorized
  }

  // 3. Render the child routes
  return <Outlet />;
};

export default ProtectedRoute;