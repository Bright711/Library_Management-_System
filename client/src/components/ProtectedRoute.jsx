import { Navigate, Outlet } from 'react-router-dom';
import { readStoredJson } from '../utils/storage';

const ProtectedRoute = ({ allowedRoles }) => {
  const token = localStorage.getItem('token');
  const storedUser = readStoredJson('user', null);
  const user = storedUser && typeof storedUser === 'object' && !Array.isArray(storedUser) ? storedUser : null;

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