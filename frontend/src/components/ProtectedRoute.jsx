import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import { PATHS } from '../utils/constants.js';

/** Requires a signed-in user, and the given role when one is passed. */
export default function ProtectedRoute({ role }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  if (!user) return <Navigate to={PATHS.LOGIN} replace state={{ from: pathname }} />;
  if (role && user.role !== role) return <Navigate to={PATHS.TASKS} replace />;
  return <Outlet />;
}
