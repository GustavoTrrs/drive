import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { PageLoader } from "@/components/shared/PageLoader";

export function ProtectedRoute() {
  const { isAuthenticated, loading, sessionExpired, authError } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;

  if (sessionExpired) {
    return (
      <Navigate
        to="/admin/sessao-expirada"
        replace
        state={{ details: sessionExpired, from: location.pathname }}
      />
    );
  }

  if (!isAuthenticated && authError) {
    return (
      <Navigate
        to="/admin/erro"
        replace
        state={{
          details: authError.details,
          from: `${location.pathname}${location.search}`,
        }}
      />
    );
  }

  if (!isAuthenticated) return <Navigate to="/admin" replace />;
  return <Outlet />;
}
