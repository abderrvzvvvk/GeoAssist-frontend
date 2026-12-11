import { useState } from "react";
import { getSectorStatistics } from "../../services/statistics.service";
import "./ClientDashboard.css";

function ClientDashboard() {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");

  const handleFilter = async () => {
    if (!dateDebut || !dateFin) {
      setError("Veuillez sélectionner les deux dates.");
      return;
    }

    if (dateDebut > dateFin) {
      setError("La date de début doit être antérieure à la date de fin.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getSectorStatistics({
        dateDebut,
        dateFin,
      });

      console.log("Statistiques reçues :", response);

      setStatistics(response.data);
    } catch (error) {
      console.error("Erreur statistiques :", error);
      console.log("Détails erreur API :", error.response?.data);

      setError(
        error.response?.data?.message ||
          "Impossible de charger les statistiques.",
      );
    } finally {
      setLoading(false);
    }
  };

  const totals = statistics?.reduce(
    (acc, item) => ({
      total: acc.total + item.total,
      terminees: acc.terminees + item.terminees,
      enCours: acc.enCours + item.enCours,
      enAttente: acc.enAttente + item.enAttente,
      affectees: acc.affectees + item.affectees,
    }),
    {
      total: 0,
      terminees: 0,
      enCours: 0,
      enAttente: 0,
      affectees: 0,
    },
  );

  return (
    <section className="client-dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Tableau de bord</h1>
          <p>Suivez vos interventions et consultez vos statistiques.</p>
        </div>
      </div>

      <div className="dashboard-filters">
        <div className="filter-group">
          <label htmlFor="dateDebut">Date de début</label>
          <input
            id="dateDebut"
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="dateFin">Date de fin</label>
          <input
            id="dateFin"
            type="date"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
            min={dateDebut || undefined}
          />
        </div>

        <button
          type="button"
          className="filter-button"
          onClick={handleFilter}
          disabled={loading}
        >
          {loading ? "Chargement..." : "Filtrer"}
        </button>
      </div>

      {loading && (
        <p className="loading-message">Chargement des statistiques...</p>
      )}

      {error && <p className="error-message">{error}</p>}

      <div className="dashboard-stats">
        <article className="stat-card">
          <div className="stat-icon">📋</div>
          <div>
            <h3>Total des interventions</h3>
            <p className="stat-value">{statistics ? totals.total : "--"}</p>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon">✓</div>
          <div>
            <h3>Interventions terminées</h3>
            <p className="stat-value">{statistics ? totals.terminees : "--"}</p>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon">◷</div>
          <div>
            <h3>Interventions en cours</h3>
            <p className="stat-value">{statistics ? totals.enCours : "--"}</p>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon">⏳</div>
          <div>
            <h3>Interventions en attente</h3>
            <p className="stat-value">{statistics ? totals.enAttente : "--"}</p>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon">👤</div>
          <div>
            <h3>Interventions affectées</h3>
            <p className="stat-value">{statistics ? totals.affectees : "--"}</p>
          </div>
        </article>
      </div>

      <div className="sector-statistics">
        <div className="section-heading">
          <div>
            <h2>Statistiques par secteur</h2>
            <p>Répartition de vos interventions selon les secteurs.</p>
          </div>
        </div>

        {statistics && statistics.length > 0 ? (
          <div className="statistics-table-wrapper">
            <table className="statistics-table">
              <thead>
                <tr>
                  <th>Secteur</th>
                  <th>Total</th>
                  <th>Terminées</th>
                  <th>Délai moyen</th>
                </tr>
              </thead>

              <tbody>
                {statistics.map((item, index) => (
                  <tr key={index}>
                    <td>{item.secteur}</td>
                    <td>{item.total}</td>
                    <td>{item.terminees}</td>
                    <td>
                      {item.delaiMoyenResolution !== null
                        ? `${Math.round(item.delaiMoyenResolution)} min`
                        : "Non renseigné"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="statistics-placeholder">
            <p>Aucune statistique disponible pour cette période.</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default ClientDashboard;
