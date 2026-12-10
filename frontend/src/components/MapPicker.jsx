import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { useEffect } from 'react';
import 'leaflet/dist/leaflet.css';

const DEFAULT_CENTER = [20.5937, 78.9629]; // centre of India, zoomed out; change if you like

function ClickHandler({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

function Recenter({ position }) {
  const map = useMap();
  useEffect(() => { if (position) map.setView(position, Math.max(map.getZoom(), 15)); }, [position, map]);
  return null;
}

// Citizen picks a location by clicking the map (OpenStreetMap tiles).
export default function MapPicker({ lat, lng, onPick }) {
  const position = lat != null && lng != null ? [Number(lat), Number(lng)] : null;
  return (
    <div className="map-box small">
      <MapContainer center={position || DEFAULT_CENTER} zoom={position ? 15 : 4} style={{ height: '100%' }}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <ClickHandler onPick={onPick} />
        <Recenter position={position} />
        {position && <CircleMarker center={position} radius={10} pathOptions={{ color: '#1d4ed8', fillOpacity: 0.7 }} />}
      </MapContainer>
    </div>
  );
}
