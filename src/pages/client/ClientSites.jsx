import { useEffect, useState } from "react";

import SitesMap from "../../components/SitesMap";
import SiteForm from "../../components/SiteForm";

import {
  getMySites,
  createSite,
  updateSite,
} from "../../services/site.service";

import { getAllSecteurs } from "../../services/secteur.service";

import "./ClientSites.css";

function ClientSites() {
  const [sites, setSites] = useState([]);
  const [secteurs, setSecteurs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedPosition, setSelectedPosition] = useState(null);
  const [selectedSite, setSelectedSite] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sitesData, secteursData] = await Promise.all([
          getMySites(),
          getAllSecteurs(),
        ]);

        setSites(sitesData);
        setSecteurs(secteursData);
      } catch (error) {
        console.error("Erreur lors du chargement des données :", error);
        setError("Impossible de charger les sites et les secteurs.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubmitSite = async (siteData) => {
    try {
      if (selectedSite) {
        await updateSite(selectedSite._id, siteData);
      } else {
        await createSite(siteData);
      }

      const updatedSites = await getMySites();
      setSites(updatedSites);

      setSelectedSite(null);
      setSelectedPosition(null);
    } catch (error) {
      console.error("Erreur lors de l'enregistrement du site :", error);
      throw error;
    }
  };

  const handleSiteSelect = (site) => {
    setSelectedSite(site);
    setSelectedPosition(null);
  };

  const handleLocationSelect = (position) => {
    setSelectedSite(null);
    setSelectedPosition(position);
  };

  if (loading) {
    return <p>Chargement des données...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  return (
    <section className="client-sites">
      <header className="client-sites-header">
        <h1>Mes sites et secteurs</h1>

        <p>
          Sélectionnez un emplacement sur la carte, puis renseignez les
          informations du site.
        </p>
      </header>

      <div className="sites-layout">
        <div className="map-panel">
          <h2>Carte des secteurs et des sites</h2>

          <SitesMap
            sites={sites}
            secteurs={secteurs}
            onLocationSelect={handleLocationSelect}
            onSiteSelect={handleSiteSelect}
          />
        </div>

        <div className="form-panel">
          <h2>{selectedSite ? "Modifier un site" : "Ajouter un site"}</h2>

          <p className="form-hint">
            {selectedSite
              ? "Modifiez les informations du site sélectionné."
              : "Cliquez sur la carte pour sélectionner la position du site."}
          </p>

          <SiteForm
            secteurs={secteurs}
            onSubmit={handleSubmitSite}
            selectedPosition={selectedPosition}
            initialData={selectedSite}
          />
        </div>
      </div>
    </section>
  );
}

export default ClientSites;
