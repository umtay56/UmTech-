import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loading from './Loading';

export default function RequireAuth({ children, adminOnly = false }) {
  const { loading, isLoggedIn, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return <Loading />;
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  return children;
}
