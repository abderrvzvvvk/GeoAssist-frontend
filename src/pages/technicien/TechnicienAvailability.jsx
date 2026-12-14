import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";

import {
  updateTechnicienPosition,
  updateTechnicienAvailability,
} from "../../services/technicien.service";

import TechnicienMap from "../../components/TechnicienMap";

import "./TechnicienAvailability.css";

function TechnicienAvailability() {
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [positionLoading, setPositionLoading] = useState(false);

  const [selectedPosition, setSelectedPosition] = useState(null);

  const availability = user?.availability ?? false;
  const position = user?.lastPosition ?? null;

  const handleToggleAvailability = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const updatedData = await updateTechnicienAvailability(!availability);

      updateUser({
        availability: updatedData.availability,
      });

      setSuccess("Disponibilité mise à jour avec succès.");
    } catch (error) {
      console.error("Erreur de disponibilité :", error);

      setError(
        error.response?.data?.message ||
          "Impossible de modifier votre disponibilité.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleManualLocationSelect = (coordinates) => {
    setSelectedPosition(coordinates);
    setError("");
    setSuccess("");
  };

  const handleSaveManualPosition = async () => {
    if (!selectedPosition) {
      setError("Veuillez sélectionner une position sur la carte.");
      return;
    }

    try {
      setPositionLoading(true);
      setError("");
      setSuccess("");

      const lastPosition = {
        type: "Point",
        coordinates: [selectedPosition.longitude, selectedPosition.latitude],
      };

      const updatedData = await updateTechnicienPosition(lastPosition);

      updateUser({
        lastPosition: updatedData.lastPosition,
      });

      setSelectedPosition(null);
      setSuccess("Votre position a été enregistrée avec succès.");
    } catch (error) {
      console.error("Erreur API :", error);

      setError(
        error.response?.data?.message ||
          "Impossible d'enregistrer votre position.",
      );
    } finally {
      setPositionLoading(false);
    }
  };

  return (
    <section className="technicien-availability">
      <h1>Ma disponibilité</h1>

      <div className="availability-card">
        <div>
          <h2>État actuel</h2>

          <span
            className={`availability-status ${
              availability ? "available" : "unavailable"
            }`}
          >
            {availability ? "Disponible" : "Indisponible"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleToggleAvailability}
          disabled={loading}
        >
          {loading
            ? "Modification..."
            : availability
              ? "Désactiver"
              : "Activer"}
        </button>
      </div>

      <div className="position-card">
        <div className="manual-location">
          <h3>Ou sélectionner manuellement sur la carte</h3>

          <TechnicienMap
            position={position}
            onLocationSelect={handleManualLocationSelect}
            selectedPosition={selectedPosition}
          />

          {selectedPosition && (
            <>
              <button
                type="button"
                onClick={handleSaveManualPosition}
                disabled={positionLoading}
              >
                {positionLoading
                  ? "Enregistrement..."
                  : "Confirmer ma position"}
              </button>
            </>
          )}
        </div>
      </div>

      {error && <p className="availability-error">{error}</p>}

      {success && <p className="availability-success">{success}</p>}
    </section>
  );
}

export default TechnicienAvailability;
