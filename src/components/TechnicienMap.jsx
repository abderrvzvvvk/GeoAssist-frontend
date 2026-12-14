import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";

import "leaflet/dist/leaflet.css";

const defaultCenter = [28.9869, -10.0574];

function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(event) {
      onLocationSelect({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    },
  });

  return null;
}

function TechnicienMap({ position, selectedPosition, onLocationSelect }) {
  const markerPosition = selectedPosition
    ? [selectedPosition.latitude, selectedPosition.longitude]
    : position
      ? [position.coordinates[1], position.coordinates[0]]
      : null;

  const center = markerPosition || defaultCenter;

  return (
    <MapContainer
      center={center}
      zoom={markerPosition ? 13 : 6}
      style={{ height: "400px", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapClickHandler onLocationSelect={onLocationSelect} />

      {markerPosition && <Marker position={markerPosition} />}
    </MapContainer>
  );
}

export default TechnicienMap;
