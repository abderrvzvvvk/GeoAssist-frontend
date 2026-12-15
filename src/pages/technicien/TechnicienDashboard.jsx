import { Link } from "react-router-dom";
import TechnicienAvailability from "./TechnicienAvailability";

function TechnicienDashboard() {
  return (
    <section className="technicien-dashboard">
      <div
        className="dashboard-heading"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h1>Tableau de bord</h1>
          <p>Bienvenue dans votre espace technicien GeoAssist.</p>
        </div>

        <Link
          to="/technicien/interventions"
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            background: "#185b40",
            color: "#ffffff",
            fontWeight: 600,
            fontSize: "14px",
            textDecoration: "none",
          }}
        >
          Interventions proches
        </Link>
      </div>

      <TechnicienAvailability />
    </section>
  );
}

export default TechnicienDashboard;
