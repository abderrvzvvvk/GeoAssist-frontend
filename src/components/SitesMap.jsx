import {
  MapContainer,
  TileLayer,
  GeoJSON,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";

function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(event) {
      const latitude = event.latlng.lat;
      const longitude = event.latlng.lng;

      onLocationSelect({ latitude, longitude });
    },
  });

  return null;
}

function SitesMap({ sites, secteurs, onLocationSelect, onSiteSelect }) {
  return (
    <MapContainer
      center={[28.9869, -10.0574]}
      zoom={12}
      style={{ height: "500px", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapClickHandler onLocationSelect={onLocationSelect} />

      {secteurs.map((secteur) => (
        <GeoJSON key={secteur._id} data={secteur.limites} />
      ))}

      {sites.map((site) => (
        <Marker
          key={site._id}
          position={[
            site.position.coordinates[1],
            site.position.coordinates[0],
          ]}
          eventHandlers={{
            click: () => onSiteSelect(site),
          }}
        >
          <Popup>
            <h3>{site.nom}</h3>
            <p>{site.adresse}</p>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

export default SitesMap;
