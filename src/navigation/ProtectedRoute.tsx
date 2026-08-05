import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

export const ProtectedRoute = () => {
  const session = useAuthStore((s) => s.session);
  if (!session?.accessToken) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

export const PublicRoute = () => {
  const session = useAuthStore((s) => s.session);
  if (session?.accessToken) {
    return <Navigate to="/businesses" replace />;
  }
  return <Outlet />;
};
