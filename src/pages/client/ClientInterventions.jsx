import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  createIntervention,
  getInterventions,
} from "../../services/intervention.service";

import { getMySites } from "../../services/site.service";

import "./ClientInterventions.css";

function ClientInterventions() {
  const [interventions, setInterventions] = useState([]);
  const [sites, setSites] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [selectedSite, setSelectedSite] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [interventionsData, sitesData] = await Promise.all([
          getInterventions(),
          getMySites(),
        ]);

        setInterventions(interventionsData);
        setSites(sitesData);
      } catch (error) {
        console.error("Erreur de chargement :", error);
        setError("Impossible de charger vos interventions.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccess("");

    if (!selectedSite) {
      setFormError("Veuillez sélectionner un site.");
      return;
    }

    setSubmitting(true);

    try {
      await createIntervention({
        titre,
        description,
        site: selectedSite,
      });

      const updatedInterventions = await getInterventions();
      setInterventions(updatedInterventions);

      setTitre("");
      setDescription("");
      setSelectedSite("");

      setShowForm(false);
      setSuccess("Votre signalement a été créé avec succès.");
    } catch (error) {
      console.error("Erreur de création :", error);

      setFormError(
        error.response?.data?.message ||
          "Une erreur est survenue lors de la création du signalement.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Annulation du formulaire
  const handleCancel = () => {
    setShowForm(false);
    setTitre("");
    setDescription("");
    setSelectedSite("");
    setFormError("");
  };

  const getStatusLabel = (status) => {
    const labels = {
      EN_ATTENTE: "En attente",
      AFFECTEE: "Affectée",
      EN_COURS: "En cours",
      TERMINEE: "Terminée",
    };

    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="interventions-loading">
        Chargement de vos interventions...
      </div>
    );
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  return (
    <section className="client-interventions">
      <header className="interventions-header">
        <div>
          <h1>Mes interventions</h1>
          <p>Consultez vos signalements et déclarez un nouveau problème.</p>
        </div>

        <button
          type="button"
          className="new-intervention-btn"
          onClick={() => {
            setShowForm(!showForm);
            setFormError("");
            setSuccess("");
          }}
        >
          {showForm ? "Fermer" : "+ Nouveau signalement"}
        </button>
      </header>

      {success && <p className="intervention-success">{success}</p>}

      {showForm && (
        <form className="intervention-form" onSubmit={handleSubmit}>
          <h2>Nouveau signalement</h2>

          <div className="form-group">
            <label htmlFor="site">Site concerné</label>

            <select
              id="site"
              value={selectedSite}
              onChange={(event) => setSelectedSite(event.target.value)}
              required
            >
              <option value="">Sélectionnez un site</option>

              {sites.map((site) => (
                <option key={site._id} value={site._id}>
                  {site.nom}
                </option>
              ))}
            </select>

            {sites.length === 0 && (
              <small>Vous devez d'abord créer un site.</small>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="titre">Titre</label>

            <input
              id="titre"
              type="text"
              value={titre}
              onChange={(event) => setTitre(event.target.value)}
              placeholder="Ex : Problème d'éclairage"
              minLength={3}
              maxLength={150}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>

            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Décrivez le problème rencontré..."
              minLength={5}
              maxLength={2000}
              required
            />
          </div>

          {formError && <p className="intervention-error">{formError}</p>}

          <div className="form-actions">
            <button type="submit" disabled={submitting || sites.length === 0}>
              {submitting ? "Envoi en cours..." : "Envoyer le signalement"}
            </button>

            <button
              type="button"
              className="cancel-btn"
              onClick={handleCancel}
              disabled={submitting}
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      <div className="interventions-content">
        <div className="interventions-list-header">
          <h2>Historique des signalements</h2>
          <span>{interventions.length} signalement(s)</span>
        </div>

        {interventions.length === 0 ? (
          <div className="empty-interventions">
            <h3>Aucun signalement</h3>
            <p>Vous n'avez pas encore créé de signalement.</p>
          </div>
        ) : (
          <div className="interventions-grid">
            {interventions.map((intervention) => (
              <Link
                key={intervention._id}
                to={`/client/interventions/${intervention._id}`}
                className="intervention-card"
              >
                <div className="intervention-card-header">
                  <h3>{intervention.titre}</h3>

                  <span
                    className={`status-badge status-${intervention.statut?.toLowerCase()}`}
                  >
                    {getStatusLabel(intervention.statut)}
                  </span>
                </div>

                <p className="intervention-description">
                  {intervention.description}
                </p>

                <div className="intervention-info">
                  <p>
                    <strong>Site :</strong>{" "}
                    {intervention.site?.nom || "Non disponible"}
                  </p>

                  <p>
                    <strong>Date :</strong>{" "}
                    {intervention.dateCreation
                      ? new Date(intervention.dateCreation).toLocaleDateString(
                          "fr-FR",
                        )
                      : "Non disponible"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ClientInterventions;
