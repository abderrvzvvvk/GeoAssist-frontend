import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {
  getInterventionById,
  getInterventionHistory,
  addInterventionNote,
  startIntervention,
  finishIntervention,
} from "../../services/intervention.service";
import { useAuth } from "../../hooks/useAuth";

import "./InterventionDetails.css";

function InterventionDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [intervention, setIntervention] = useState(null);
  const [historique, setHistorique] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [noteContent, setNoteContent] = useState("");
  const [noteLoading, setNoteLoading] = useState(false);
  const [noteError, setNoteError] = useState("");
  const [noteSuccess, setNoteSuccess] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);

  const sortHistory = (historiqueData) =>
    [...historiqueData].sort(
      (a, b) => new Date(a.dateModification) - new Date(b.dateModification),
    );

  const refreshDetails = async () => {
    const [interventionData, historiqueData] = await Promise.all([
      getInterventionById(id),
      getInterventionHistory(id),
    ]);

    setIntervention(interventionData);
    setHistorique(sortHistory(historiqueData));
  };

  useEffect(() => {
    let cancelled = false;

    const fetchDetails = async () => {
      try {
        const [interventionData, historiqueData] = await Promise.all([
          getInterventionById(id),
          getInterventionHistory(id),
        ]);

        if (cancelled) return;

        setIntervention(interventionData);
        setHistorique(
          [...historiqueData].sort(
            (a, b) =>
              new Date(a.dateModification) - new Date(b.dateModification),
          ),
        );
      } catch (error) {
        if (cancelled) return;
        console.error("Erreur de chargement :", error);
        setError(
          error.response?.data?.message ||
            "Impossible de charger les détails de l'intervention.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDetails();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSubmitNote = async (e) => {
    e.preventDefault();

    if (!noteContent.trim()) {
      setNoteError("Veuillez saisir une observation.");
      return;
    }

    if (noteContent.trim().length > 1000) {
      setNoteError("L'observation ne doit pas dépasser 1000 caractères.");
      return;
    }

    try {
      setNoteLoading(true);
      setNoteError("");
      setNoteSuccess("");

      await addInterventionNote(id, noteContent.trim());
      await refreshDetails();

      setNoteContent("");
      setNoteSuccess("Observation ajoutée avec succès.");
    } catch (error) {
      console.error("Erreur lors de l'ajout de l'observation :", error);

      setNoteError(
        error.response?.data?.message || "Impossible d'ajouter l'observation.",
      );
    } finally {
      setNoteLoading(false);
    }
  };

  const handleStartIntervention = async () => {
    try {
      setActionLoading(true);
      setActionError("");
      setActionSuccess("");
      setShowFinishConfirm(false);

      await startIntervention(id);
      await refreshDetails();

      setActionSuccess("Intervention démarrée avec succès.");
    } catch (error) {
      console.error("Erreur lors du démarrage :", error);
      setActionError(
        error.response?.data?.message ||
          "Impossible de démarrer l'intervention.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmFinish = async () => {
    try {
      setActionLoading(true);
      setActionError("");
      setActionSuccess("");

      await finishIntervention(id);
      await refreshDetails();

      setShowFinishConfirm(false);
      setActionSuccess("Intervention terminée avec succès.");
    } catch (error) {
      console.error("Erreur lors de la clôture :", error);
      setShowFinishConfirm(false);
      setActionError(
        error.response?.data?.message ||
          "Impossible de terminer l'intervention.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date non disponible";

    return new Date(date).toLocaleString("fr-FR");
  };

  if (loading) {
    return <p className="details-loading">Chargement...</p>;
  }

  if (error) {
    return <p className="details-error">{error}</p>;
  }

  if (!intervention) {
    return <p className="details-empty">Intervention introuvable.</p>;
  }

  const notes = [...(intervention.notes || [])].sort(
    (a, b) => new Date(a.dateCreation) - new Date(b.dateCreation),
  );

  const statusLabels = {
    EN_ATTENTE: "En attente",
    AFFECTEE: "Affectée",
    EN_COURS: "En cours",
    TERMINEE: "Terminée",
  };

  const currentUserId = user?.id || user?._id;
  const assignedTechnicienId =
    intervention.technicien?._id || intervention.technicien;

  const isClient = user?.role === "client";

  const isAssignedTechnicien =
    user?.role === "technicien" &&
    Boolean(currentUserId) &&
    assignedTechnicienId === currentUserId;

  const canStart =
    isAssignedTechnicien && intervention.statut === "AFFECTEE";

  const canFinish =
    isAssignedTechnicien && intervention.statut === "EN_COURS";

  const canAddNote =
    intervention.statut !== "TERMINEE" && (isClient || isAssignedTechnicien);

  return (
    <section className="intervention-details">
      <header className="details-header">
        <h1>Détails de l'intervention</h1>
        <p>Consultez les informations, les observations et l'historique.</p>
      </header>

      {/* Informations de l'intervention */}
      <div className="details-card">
        <div className="intervention-main-info">
          <div>
            <h2>{intervention.titre}</h2>
            <p>{intervention.description}</p>

            <p>
              <strong>Site :</strong>{" "}
              {intervention.site?.nom || "Non disponible"}
            </p>

            <p>
              <strong>Date de création :</strong>{" "}
              {formatDate(intervention.dateCreation)}
            </p>

            {intervention.dateDebut && (
              <p>
                <strong>Date de démarrage :</strong>{" "}
                {formatDate(intervention.dateDebut)}
              </p>
            )}

            {intervention.dateFin && (
              <p>
                <strong>Date de clôture :</strong>{" "}
                {formatDate(intervention.dateFin)}
              </p>
            )}
          </div>

          <span
            className={`intervention-status status-${intervention.statut?.toLowerCase()}`}
          >
            {statusLabels[intervention.statut] || intervention.statut}
          </span>
        </div>

        {isAssignedTechnicien &&
          (canStart || canFinish || actionError || actionSuccess) && (
            <div className="intervention-actions">
              {canStart && (
                <button
                  type="button"
                  className="action-btn action-btn--start"
                  onClick={handleStartIntervention}
                  disabled={actionLoading}
                >
                  {actionLoading
                    ? "Démarrage..."
                    : "Démarrer l'intervention"}
                </button>
              )}

              {canFinish && !showFinishConfirm && (
                <button
                  type="button"
                  className="action-btn action-btn--finish"
                  onClick={() => {
                    setActionError("");
                    setActionSuccess("");
                    setShowFinishConfirm(true);
                  }}
                  disabled={actionLoading}
                >
                  Terminer l&apos;intervention
                </button>
              )}

              {canFinish && showFinishConfirm && (
                <div className="finish-confirm-box" role="alertdialog">
                  <p>
                    Confirmez-vous la clôture de cette intervention ? Cette
                    action est définitive.
                  </p>
                  <div className="finish-confirm-buttons">
                    <button
                      type="button"
                      className="action-btn action-btn--finish"
                      onClick={handleConfirmFinish}
                      disabled={actionLoading}
                    >
                      {actionLoading ? "Clôture..." : "Confirmer la clôture"}
                    </button>
                    <button
                      type="button"
                      className="action-btn action-btn--cancel"
                      onClick={() => setShowFinishConfirm(false)}
                      disabled={actionLoading}
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}

              {actionError && (
                <p className="action-message action-message--error" role="alert">
                  {actionError}
                </p>
              )}

              {actionSuccess && (
                <p
                  className="action-message action-message--success"
                  role="status"
                >
                  {actionSuccess}
                </p>
              )}
            </div>
          )}
      </div>

      {/* Historique */}
      <div className="details-card">
        <h2>Historique de l'intervention</h2>

        {historique.length === 0 ? (
          <div className="details-empty">Aucun événement enregistré.</div>
        ) : (
          <div className="details-timeline">
            {historique.map((event, index) => (
              <article key={event._id || index} className="timeline-item">
                <h3>Statut : {statusLabels[event.statut] || event.statut}</h3>

                <p>Modifié par : {event.modifiePar?.name || "Inconnu"}</p>

                <p>{formatDate(event.dateModification)}</p>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Observations */}
      <div className="details-card">
        <h2>Observations</h2>

        {notes.length === 0 ? (
          <div className="details-empty">
            Aucune observation pour le moment.
          </div>
        ) : (
          <div className="notes-list">
            {notes.map((note, index) => (
              <article key={note._id || index} className="note-card">
                <p>{note.contenu}</p>

                <div className="note-meta">
                  <span>Auteur : {note.auteur?.name || "Inconnu"}</span>

                  <span>{formatDate(note.dateCreation)}</span>
                </div>
              </article>
            ))}
          </div>
        )}
        {canAddNote && (
          <form onSubmit={handleSubmitNote} className="note-form">
            <h3>Ajouter une observation</h3>

            <textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Écrivez votre observation..."
              maxLength={1000}
              rows={4}
            />

            <div className="note-form-footer">
              <span>{noteContent.length}/1000 caractères</span>

              <button
                type="submit"
                disabled={noteLoading || !noteContent.trim()}
              >
                {noteLoading ? "Envoi..." : "Ajouter"}
              </button>
            </div>

            {noteError && <p className="details-error">{noteError}</p>}
            {noteSuccess && <p className="note-success">{noteSuccess}</p>}
          </form>
        )}
      </div>
    </section>
  );
}

export default InterventionDetails;
