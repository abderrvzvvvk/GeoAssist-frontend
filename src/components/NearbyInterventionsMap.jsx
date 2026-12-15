import { useEffect, useRef } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "./NearbyInterventionsMap.css";

const DEFAULT_CENTER = [28.9869, -10.0574];

const technicianIcon = L.divIcon({
  className: "geo-div-icon",
  html: '<span class="geo-pin geo-pin--technician" title="Ma position"></span>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -12],
});

const createInterventionIcon = (isSelected) =>
  L.divIcon({
    className: "geo-div-icon",
    html: `<span class="geo-pin ${
      isSelected ? "geo-pin--selected" : "geo-pin--intervention"
    }"></span>`,
    iconSize: isSelected ? [30, 30] : [24, 24],
    iconAnchor: isSelected ? [15, 15] : [12, 12],
    popupAnchor: [0, isSelected ? -15 : -12],
  });

function MapViewportUpdater({
  technicianCoords,
  radiusKm,
  interventions,
  selectedIntervention,
}) {
  const map = useMap();

  useEffect(() => {
    if (!technicianCoords) return;

    const selectedCoords = selectedIntervention?.position?.coordinates;
    if (Array.isArray(selectedCoords) && selectedCoords.length === 2) {
      map.panTo([selectedCoords[1], selectedCoords[0]], { animate: true });
      return;
    }

    const points = [technicianCoords];
    interventions.forEach((item) => {
      const coords = item.position?.coordinates;
      if (Array.isArray(coords) && coords.length === 2) {
        points.push([coords[1], coords[0]]);
      }
    });

    if (points.length > 1) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    } else if (typeof radiusKm === "number" && radiusKm > 0) {
      const circleBounds = L.latLng(technicianCoords).toBounds(radiusKm * 2000);
      map.fitBounds(circleBounds, { padding: [30, 30], maxZoom: 15 });
    } else {
      map.setView(technicianCoords, 13);
    }
  }, [map, technicianCoords, radiusKm, interventions, selectedIntervention]);

  return null;
}

function InterventionMarker({
  intervention,
  isSelected,
  canTakeCharge,
  onSelect,
  onRequestTakeCharge,
}) {
  const markerRef = useRef(null);
  const coords = intervention.position?.coordinates;

  useEffect(() => {
    if (isSelected && markerRef.current) {
      markerRef.current.openPopup();
    }
  }, [isSelected]);

  if (!Array.isArray(coords) || coords.length !== 2) {
    return null;
  }

  const position = [coords[1], coords[0]];

  return (
    <Marker
      ref={markerRef}
      position={position}
      icon={createInterventionIcon(isSelected)}
      eventHandlers={{
        click: () => onSelect(intervention),
      }}
    >
      <Popup>
        <div className="map-popup">
          <h4>{intervention.titre}</h4>
          <p>
            <strong>Site :</strong> {intervention.site?.nom || "Non disponible"}
          </p>
          <p>
            <strong>Secteur :</strong>{" "}
            {intervention.secteur?.libelle || "Non disponible"}
          </p>
          <p>
            <strong>Distance :</strong>{" "}
            {typeof intervention.distanceKm === "number"
              ? `${intervention.distanceKm} km`
              : "N/A"}
          </p>
          {canTakeCharge && (
            <button
              type="button"
              className="map-popup-btn"
              onClick={() => onRequestTakeCharge(intervention)}
            >
              Prendre en charge
            </button>
          )}
        </div>
      </Popup>
    </Marker>
  );
}

function NearbyInterventionsMap({
  technicianPosition,
  radiusKm,
  interventions,
  selectedIntervention,
  canTakeCharge,
  onSelectIntervention,
  onRequestTakeCharge,
}) {
  const hasTechPosition =
    technicianPosition?.type === "Point" &&
    Array.isArray(technicianPosition.coordinates) &&
    technicianPosition.coordinates.length === 2;

  const techCoords = hasTechPosition
    ? [technicianPosition.coordinates[1], technicianPosition.coordinates[0]]
    : null;

  const center = techCoords || DEFAULT_CENTER;

  return (
    <div className="nearby-map-wrapper">
      <MapContainer
        center={center}
        zoom={techCoords ? 13 : 6}
        className="nearby-leaflet-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapViewportUpdater
          technicianCoords={techCoords}
          radiusKm={radiusKm}
          interventions={interventions}
          selectedIntervention={selectedIntervention}
        />

        {techCoords && (
          <>
            {typeof radiusKm === "number" && radiusKm >= 0.1 && (
              <Circle
                center={techCoords}
                radius={radiusKm * 1000}
                pathOptions={{
                  color: "#185B40",
                  fillColor: "#185B40",
                  fillOpacity: 0.08,
                  weight: 2,
                  dashArray: "6 6",
                }}
              />
            )}

            <Marker position={techCoords} icon={technicianIcon}>
              <Popup>
                <div className="map-popup">
                  <h4>Ma position actuelle</h4>
                  <p>
                    Lat : {techCoords[0].toFixed(5)} | Lon :{" "}
                    {techCoords[1].toFixed(5)}
                  </p>
                </div>
              </Popup>
            </Marker>
          </>
        )}

        {interventions.map((intervention) => (
          <InterventionMarker
            key={intervention._id}
            intervention={intervention}
            isSelected={selectedIntervention?._id === intervention._id}
            canTakeCharge={canTakeCharge}
            onSelect={onSelectIntervention}
            onRequestTakeCharge={onRequestTakeCharge}
          />
        ))}
      </MapContainer>

      <div className="map-legend">
        <span className="legend-item">
          <span className="legend-dot legend-dot--technician" />
          Ma position
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--intervention" />
          Intervention disponible
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--selected" />
          Intervention sélectionnée
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--radius" />
          Périmètre ({radiusKm} km)
        </span>
      </div>
    </div>
  );
}

export default NearbyInterventionsMap;
