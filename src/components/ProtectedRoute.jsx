import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth.jsx";
import { Loading } from "@/components/common.jsx";

export function ProtectedRoute({ role, children }) {
  const { session, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loading label="Authenticating…" className="min-h-screen" />;
  if (!session) return <Navigate to="/login" state={{ from: location }} replace />;
  if (role && session.role !== role) {
    return <Navigate to={session.role === "admin" ? "/admin" : "/app"} replace />;
  }
  return children;
}
