import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import {
  getInterventions,
  getNearbyInterventions,
  takeChargeIntervention,
} from "../../services/intervention.service";
import NearbyInterventionsMap from "../../components/NearbyInterventionsMap";

import "./TechnicienInterventions.css";

const RADIUS_PRESETS = [1, 5, 10, 25, 50];
const DEFAULT_RADIUS = 10;

const hasValidPosition = (position) =>
  Boolean(
    position &&
    position.type === "Point" &&
    Array.isArray(position.coordinates) &&
    position.coordinates.length === 2 &&
    typeof position.coordinates[0] === "number" &&
    typeof position.coordinates[1] === "number",
  );

const STATUS_LABELS = {
  EN_ATTENTE: "En attente",
  AFFECTEE: "Affectée",
  EN_COURS: "En cours",
  TERMINEE: "Terminée",
};

function TechnicienInterventions() {
  const { user, refreshUser } = useAuth();

  const [radiusInput, setRadiusInput] = useState(String(DEFAULT_RADIUS));
  const [appliedRadius, setAppliedRadius] = useState(DEFAULT_RADIUS);
  const [radiusError, setRadiusError] = useState("");

  const [interventions, setInterventions] = useState([]);
  const [selectedIntervention, setSelectedIntervention] = useState(null);
  const [activeIntervention, setActiveIntervention] = useState(null);

  const [initializing, setInitializing] = useState(true);
  const [loadingNearby, setLoadingNearby] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [fetchError, setFetchError] = useState("");

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [takingCharge, setTakingCharge] = useState(false);
  const [takeChargeError, setTakeChargeError] = useState("");
  const [takenIntervention, setTakenIntervention] = useState(null);

  const isAvailable = Boolean(user?.availability);
  const hasPosition = hasValidPosition(user?.lastPosition);
  const canSearch = isAvailable && hasPosition && !activeIntervention;

  const fetchNearby = useCallback(async (radiusValue) => {
    try {
      setLoadingNearby(true);
      setFetchError("");

      const data = await getNearbyInterventions(radiusValue);
      setInterventions(data);
      setAppliedRadius(radiusValue);
      setHasSearched(true);
      setSelectedIntervention((prev) =>
        prev ? data.find((item) => item._id === prev._id) || null : null,
      );
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Impossible de récupérer les interventions proches.";
      setFetchError(message);
      setInterventions([]);
      setSelectedIntervention(null);
      setHasSearched(true);
    } finally {
      setLoadingNearby(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      try {
        const myInterventions = await getInterventions();
        if (cancelled) return;

        const active = myInterventions.find(
          (item) => item.statut === "AFFECTEE" || item.statut === "EN_COURS",
        );
        setActiveIntervention(active || null);

        if (!active && isAvailable && hasPosition) {
          try {
            const data = await getNearbyInterventions(DEFAULT_RADIUS);
            if (cancelled) return;
            setInterventions(data);
            setAppliedRadius(DEFAULT_RADIUS);
            setHasSearched(true);
          } catch (nearbyError) {
            if (cancelled) return;
            setFetchError(
              nearbyError.response?.data?.message ||
                "Impossible de récupérer les interventions proches.",
            );
            setInterventions([]);
            setHasSearched(true);
          }
        }
      } catch (error) {
        if (!cancelled) {
          setFetchError(
            error.response?.data?.message ||
              "Impossible de vérifier vos interventions en cours.",
          );
        }
      } finally {
        if (!cancelled) {
          setInitializing(false);
        }
      }
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [isAvailable, hasPosition]);

  const validateRadiusInput = (rawValue) => {
    const parsed = Number(rawValue);
    if (
      rawValue === "" ||
      Number.isNaN(parsed) ||
      !Number.isFinite(parsed) ||
      parsed < 0.1 ||
      parsed > 50
    ) {
      return {
        valid: false,
        message: "Le rayon doit être un nombre compris entre 0.1 et 50 km.",
      };
    }

    return { valid: true, value: parsed };
  };

  const handleSearchSubmit = async (event) => {
    event.preventDefault();
    setTakeChargeError("");
    setTakenIntervention(null);

    if (!canSearch) {
      return;
    }

    const validation = validateRadiusInput(radiusInput);
    if (!validation.valid) {
      setRadiusError(validation.message);
      return;
    }

    setRadiusError("");
    await fetchNearby(validation.value);
  };

  const handlePresetClick = async (preset) => {
    setRadiusInput(String(preset));
    setRadiusError("");
    setTakeChargeError("");
    setTakenIntervention(null);

    if (canSearch) {
      await fetchNearby(preset);
    }
  };

  const handleOpenConfirm = (intervention) => {
    if (!canSearch) return;
    setSelectedIntervention(intervention);
    setTakeChargeError("");
    setConfirmTarget(intervention);
  };

  const handleCloseConfirm = () => {
    if (takingCharge) return;
    setConfirmTarget(null);
  };

  const handleConfirmTakeCharge = async () => {
    if (!confirmTarget) return;

    try {
      setTakingCharge(true);
      setTakeChargeError("");

      const updated = await takeChargeIntervention(
        confirmTarget._id,
        appliedRadius,
      );

      setTakenIntervention(updated);
      setConfirmTarget(null);
      setInterventions([]);
      setSelectedIntervention(null);

      await refreshUser();
      const myInterventions = await getInterventions();
      const active = myInterventions.find(
        (item) => item.statut === "AFFECTEE" || item.statut === "EN_COURS",
      );
      setActiveIntervention(active || updated);
    } catch (error) {
      const status = error.response?.status;
      const apiMessage = error.response?.data?.message;

      setConfirmTarget(null);

      if (status === 409) {
        setTakeChargeError(
          apiMessage ||
            "Cette intervention n'est plus disponible ou a déjà été prise en charge par un autre technicien.",
        );
      } else {
        setTakeChargeError(
          apiMessage ||
            "Une erreur est survenue lors de la prise en charge de l'intervention.",
        );
      }

      await refreshUser();
      const myInterventions = await getInterventions().catch(() => []);
      const active = myInterventions.find(
        (item) => item.statut === "AFFECTEE" || item.statut === "EN_COURS",
      );
      setActiveIntervention(active || null);

      if (!active && isAvailable && hasPosition) {
        await fetchNearby(appliedRadius);
      }
    } finally {
      setTakingCharge(false);
    }
  };

  if (initializing) {
    return (
      <section className="technicien-interventions">
        <div className="nearby-loading">
          Chargement de votre espace d&apos;interventions...
        </div>
      </section>
    );
  }

  return (
    <section className="technicien-interventions">
      <header className="nearby-header">
        <div>
          <h1>Interventions proches</h1>
          <p>
            Visualisez les missions disponibles autour de votre position et
            prenez en charge une intervention.
          </p>
        </div>
      </header>

      {takenIntervention && (
        <div className="nearby-alert nearby-alert--success" role="status">
          <div>
            <strong>Prise en charge réussie !</strong>
            <p>
              L&apos;intervention « {takenIntervention.titre} » vous a été
              affectée. Vous ne pouvez pas prendre une autre intervention tant
              qu&apos;elle est active.
            </p>
          </div>
          <Link
            to={`/technicien/interventions/${takenIntervention._id}`}
            className="alert-action-btn"
          >
            Consulter l&apos;intervention
          </Link>
        </div>
      )}

      {takeChargeError && (
        <div className="nearby-alert nearby-alert--error" role="alert">
          <div>
            <strong>Prise en charge impossible</strong>
            <p>{takeChargeError}</p>
          </div>
        </div>
      )}

      {!isAvailable && (
        <div className="nearby-alert nearby-alert--warning" role="status">
          <div>
            <strong>Technicien indisponible</strong>
            <p>
              Vous devez activer votre disponibilité pour consulter et prendre
              en charge des interventions proches.
            </p>
          </div>
          <Link to="/technicien/dashboard" className="alert-action-btn">
            Gérer ma disponibilité
          </Link>
        </div>
      )}

      {!hasPosition && (
        <div className="nearby-alert nearby-alert--warning" role="status">
          <div>
            <strong>Position non enregistrée</strong>
            <p>
              Veuillez enregistrer votre position sur la carte avant de
              rechercher des interventions proches.
            </p>
          </div>
          <Link to="/technicien/dashboard" className="alert-action-btn">
            Enregistrer ma position
          </Link>
        </div>
      )}

      {activeIntervention && (
        <div className="active-intervention-card">
          <div>
            <span className="active-badge">
              Intervention active —{" "}
              {STATUS_LABELS[activeIntervention.statut] ||
                activeIntervention.statut}
            </span>
            <h2>{activeIntervention.titre}</h2>
            <p>
              <strong>Site :</strong>{" "}
              {activeIntervention.site?.nom || "Non disponible"}
              {" · "}
              <strong>Secteur :</strong>{" "}
              {activeIntervention.secteur?.libelle || "Non disponible"}
            </p>
            <p className="active-hint">
              Vous avez déjà une intervention en cours de prise en charge.
              Terminez-la avant d&apos;en accepter une nouvelle.
            </p>
          </div>

          <Link
            to={`/technicien/interventions/${activeIntervention._id}`}
            className="primary-btn"
          >
            Voir les détails
          </Link>
        </div>
      )}

      <form className="radius-search-card" onSubmit={handleSearchSubmit}>
        <div className="radius-controls">
          <div className="radius-field">
            <label htmlFor="radius-input">Rayon de recherche (km)</label>
            <div className="radius-input-row">
              <input
                id="radius-input"
                type="number"
                min="0.1"
                max="50"
                step="0.1"
                value={radiusInput}
                onChange={(event) => {
                  setRadiusInput(event.target.value);
                  setRadiusError("");
                }}
                disabled={!canSearch || loadingNearby}
              />
              <button
                type="submit"
                className="primary-btn"
                disabled={!canSearch || loadingNearby}
              >
                {loadingNearby ? "Recherche..." : "Rechercher"}
              </button>
            </div>
            <input
              type="range"
              aria-label="Curseur du rayon en kilomètres"
              min="0.1"
              max="50"
              step="0.1"
              value={
                Number.isFinite(Number(radiusInput)) &&
                Number(radiusInput) >= 0.1 &&
                Number(radiusInput) <= 50
                  ? radiusInput
                  : DEFAULT_RADIUS
              }
              onChange={(event) => {
                setRadiusInput(event.target.value);
                setRadiusError("");
              }}
              disabled={!canSearch || loadingNearby}
              className="radius-slider"
            />
          </div>

          <div className="radius-presets">
            <span>Raccourcis :</span>
            <div className="preset-buttons">
              {RADIUS_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`preset-btn ${
                    Number(radiusInput) === preset ? "active" : ""
                  }`}
                  onClick={() => handlePresetClick(preset)}
                  disabled={!canSearch || loadingNearby}
                >
                  {preset} km
                </button>
              ))}
            </div>
          </div>
        </div>

        {radiusError && <p className="field-error">{radiusError}</p>}
      </form>

      {fetchError && (
        <div className="nearby-alert nearby-alert--error" role="alert">
          <div>
            <strong>Erreur lors de la récupération</strong>
            <p>{fetchError}</p>
          </div>
        </div>
      )}

      <div className="nearby-workspace">
        <div className="nearby-list-panel">
          <div className="panel-heading">
            <h2>Interventions disponibles</h2>
            {hasSearched && !loadingNearby && !fetchError && (
              <span className="count-pill">
                {interventions.length} / 5 max ({appliedRadius} km)
              </span>
            )}
          </div>

          {loadingNearby ? (
            <div className="nearby-state-box">
              Recherche des interventions proches en cours...
            </div>
          ) : !canSearch ? (
            <div className="nearby-state-box">
              La recherche est indisponible tant que votre compte n&apos;est pas
              éligible (disponible, position enregistrée, aucune intervention
              active).
            </div>
          ) : hasSearched && !fetchError && interventions.length === 0 ? (
            <div className="nearby-state-box">
              <h3>Aucun résultat dans ce rayon</h3>
              <p>
                Aucune intervention en attente n&apos;a été trouvée dans un
                rayon de {appliedRadius} km. Essayez d&apos;augmenter le rayon
                de recherche.
              </p>
            </div>
          ) : (
            <div className="nearby-cards">
              {interventions.map((intervention) => {
                const isSelected =
                  selectedIntervention?._id === intervention._id;

                return (
                  <article
                    key={intervention._id}
                    className={`nearby-card ${isSelected ? "selected" : ""}`}
                    onClick={() => setSelectedIntervention(intervention)}
                  >
                    <div className="nearby-card-top">
                      <h3>{intervention.titre}</h3>
                      <span className="distance-badge">
                        {intervention.distanceKm} km
                      </span>
                    </div>

                    <div className="nearby-card-meta">
                      <p>
                        <strong>ID :</strong> <code>{intervention._id}</code>
                      </p>
                      <p>
                        <strong>Site :</strong>{" "}
                        {intervention.site?.nom || "Non disponible"}
                      </p>
                      <p>
                        <strong>Secteur :</strong>{" "}
                        {intervention.secteur?.libelle || "Non disponible"}
                      </p>
                    </div>

                    <div className="nearby-card-actions">
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedIntervention(intervention);
                        }}
                      >
                        Voir sur la carte
                      </button>
                      <button
                        type="button"
                        className="primary-btn"
                        disabled={!canSearch || takingCharge}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleOpenConfirm(intervention);
                        }}
                      >
                        Prendre en charge
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {selectedIntervention && canSearch && (
            <div className="selected-detail-card">
              <h3>Intervention sélectionnée</h3>
              <p>
                <strong>ID :</strong> <code>{selectedIntervention._id}</code>
              </p>
              <p>
                <strong>Titre :</strong> {selectedIntervention.titre}
              </p>
              <p>
                <strong>Site :</strong>{" "}
                {selectedIntervention.site?.nom || "Non disponible"}
              </p>
              <p>
                <strong>Secteur :</strong>{" "}
                {selectedIntervention.secteur?.libelle || "Non disponible"}
              </p>
              <p>
                <strong>Distance :</strong> {selectedIntervention.distanceKm} km
              </p>
              <button
                type="button"
                className="primary-btn full-width"
                disabled={takingCharge}
                onClick={() => handleOpenConfirm(selectedIntervention)}
              >
                Prendre en charge cette intervention
              </button>
            </div>
          )}
        </div>

        <div className="nearby-map-panel">
          <div className="panel-heading">
            <h2>Carte des interventions</h2>
            {hasPosition && (
              <span className="position-tag">Position enregistrée</span>
            )}
          </div>

          <NearbyInterventionsMap
            technicianPosition={user?.lastPosition}
            radiusKm={appliedRadius}
            interventions={canSearch ? interventions : []}
            selectedIntervention={selectedIntervention}
            canTakeCharge={canSearch}
            onSelectIntervention={setSelectedIntervention}
            onRequestTakeCharge={handleOpenConfirm}
          />
        </div>
      </div>

      {confirmTarget && (
        <div
          className="confirm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-takecharge-title"
        >
          <div className="confirm-modal">
            <h2 id="confirm-takecharge-title">Confirmer la prise en charge</h2>
            <p className="confirm-question">
              Souhaitez-vous prendre en charge cette intervention ? Elle vous
              sera immédiatement affectée.
            </p>

            <div className="confirm-summary">
              <p>
                <strong>ID :</strong> <code>{confirmTarget._id}</code>
              </p>
              <p>
                <strong>Titre :</strong> {confirmTarget.titre}
              </p>
              <p>
                <strong>Site :</strong>{" "}
                {confirmTarget.site?.nom || "Non disponible"}
              </p>
              <p>
                <strong>Secteur :</strong>{" "}
                {confirmTarget.secteur?.libelle || "Non disponible"}
              </p>
              <p>
                <strong>Distance :</strong> {confirmTarget.distanceKm} km
              </p>
            </div>

            <div className="confirm-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={handleCloseConfirm}
                disabled={takingCharge}
              >
                Annuler
              </button>
              <button
                type="button"
                className="primary-btn"
                onClick={handleConfirmTakeCharge}
                disabled={takingCharge}
              >
                {takingCharge
                  ? "Prise en charge..."
                  : "Confirmer la prise en charge"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default TechnicienInterventions;
