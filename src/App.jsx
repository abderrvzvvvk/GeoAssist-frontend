import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";

import ClientLayout from "./layouts/ClientLayout";
import TechnicienLayout from "./layouts/TechnicienLayout";

import { useAuth } from "./hooks/useAuth";

import PublicRoute from "./routes/PublicRoute";

import ClientDashboard from "./pages/client/ClientDashboard";
import TechnicienDashboard from "./pages/technicien/TechnicienDashboard";
import TechnicienInterventions from "./pages/technicien/TechnicienInterventions";
import ClientSites from "./pages/client/ClientSites";

import ClientInterventions from "./pages/client/ClientInterventions";

import InterventionDetails from "./pages/shared/InterventionDetails";

function Unauthorized() {
  return <h1>403 - Accès non autorisé</h1>;
}

function NotFound() {
  return <h1>404 - Page introuvable</h1>;
}

function RootRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p>Chargement...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === "client") {
    return <Navigate to="/client/dashboard" replace />;
  }

  if (user.role === "technicien") {
    return <Navigate to="/technicien/dashboard" replace />;
  }

  return <Navigate to="/unauthorized" replace />;
}

function App() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={["client"]} />}>
          <Route path="/client" element={<ClientLayout />}>
            <Route path="dashboard" element={<ClientDashboard />} />
            <Route path="sites" element={<ClientSites />} />
            <Route path="interventions" element={<ClientInterventions />} />
            <Route path="interventions/:id" element={<InterventionDetails />} />
          </Route>
        </Route>

        <Route element={<RoleRoute allowedRoles={["technicien"]} />}>
          <Route path="/technicien" element={<TechnicienLayout />}>
            <Route path="dashboard" element={<TechnicienDashboard />} />
            <Route path="interventions" element={<TechnicienInterventions />} />
            <Route path="interventions/:id" element={<InterventionDetails />} />
          </Route>
        </Route>
      </Route>

      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
