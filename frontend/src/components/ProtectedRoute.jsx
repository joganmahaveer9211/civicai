import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Frontend route guard. (The backend enforces the same rules - this is only for navigation.)
export default function ProtectedRoute({ role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to={role === 'ADMIN' ? '/admin/login' : '/login'} replace />;
  if (user.role !== role) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/citizen'} replace />;
  }
  return <Outlet />;
}
