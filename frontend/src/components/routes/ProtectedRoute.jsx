import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingState } from '../common/LoadingState';
import { useAuth } from '../../context/AuthContext';
import { getRoleHome } from '../../utils/roleRoutes';

export function ProtectedRoute({ roles }) {
  const { isAuthenticated, role, booting } = useAuth();
  const location = useLocation();

  if (booting) return <div className="container-page py-10"><LoadingState label="Validando sesion..." /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles?.length && !roles.includes(role)) return <Navigate to={getRoleHome(role)} replace />;
  return <Outlet />;
}
