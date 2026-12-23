import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';

function FullPageLoader() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-linen">
      <span className="logo-mark size-12 animate-pulse text-2xl">w/</span>
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <FullPageLoader />;
  if (status === 'guest') return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function GuestOnly() {
  const { status } = useAuth();
  if (status === 'loading') return <FullPageLoader />;
  if (status === 'authed') return <Navigate to="/" replace />;
  return <Outlet />;
}
