import TechnicienAvailability from "./TechnicienAvailability";

function TechnicienDashboard() {
  return (
    <section className="technicien-dashboard">
      <div className="dashboard-heading">
        <h1>Tableau de bord</h1>
        <p>Bienvenue dans votre espace technicien GeoAssist.</p>
      </div>

      <TechnicienAvailability />
    </section>
  );
}

export default TechnicienDashboard;
