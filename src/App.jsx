import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";

import ClientLayout from "./layouts/ClientLayout";
import TechnicienLayout from "./layouts/TechnicienLayout";

function ClientDashboard() {
  return <h1>Client Dashboard</h1>;
}

function TechnicienDashboard() {
  return <h1>Technicien Dashboard</h1>;
}

function Unauthorized() {
  return <h1>403 - Accès non autorisé</h1>;
}

function NotFound() {
  return <h1>404 - Page introuvable</h1>;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        {/* Routes CLIENT */}
        <Route element={<RoleRoute allowedRoles={["client"]} />}>
          <Route path="/client" element={<ClientLayout />}>
            <Route
              path="dashboard"
              element={<ClientDashboard />}
            />
          </Route>
        </Route>

        {/* Routes TECHNICIEN */}
        <Route element={<RoleRoute allowedRoles={["technicien"]} />}>
          <Route path="/technicien" element={<TechnicienLayout />}>
            <Route
              path="dashboard"
              element={<TechnicienDashboard />}
            />
          </Route>
        </Route>
      </Route>

      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;