import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function PublicRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p>Chargement...</p>;
  }

  if (user?.role === "client") {
    return <Navigate to="/client/dashboard" replace />;
  }

  if (user?.role === "technicien") {
    return <Navigate to="/technicien/dashboard" replace />;
  }

  return <Outlet />;
}

export default PublicRoute;