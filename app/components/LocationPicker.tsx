"use client";

import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState } from "react";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

type LatLng = { lat: number; lng: number };

type Props = {
  onLocationSelect: (lat: number, lng: number) => void;
  // When this changes (e.g. from a search result), the map flies there
  // and drops the marker, without requiring a manual click.
  externalLocation?: LatLng | null;
};

function ClickHandler({
  onLocationSelect,
}: {
  onLocationSelect: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Separate component because useMap() only works inside <MapContainer>
function FlyToLocation({ location }: { location: LatLng | null }) {
  const map = useMap();

  useEffect(() => {
    if (location) {
      map.flyTo([location.lat, location.lng], 16, { duration: 1 });
    }
  }, [location, map]);

  return null;
}

export default function LocationPicker({ onLocationSelect, externalLocation }: Props) {
  const [position, setPosition] = useState<[number, number] | null>(null);

  const handleSelect = (lat: number, lng: number) => {
    setPosition([lat, lng]);
    onLocationSelect(lat, lng);
  };

  // Keep the visible marker in sync when a location comes in from search
  // (parent already has the lat/lng, so we just update the marker here
  // rather than calling onLocationSelect again)
  useEffect(() => {
    if (externalLocation) {
      setPosition([externalLocation.lat, externalLocation.lng]);
    }
  }, [externalLocation]);

  return (
    <div style={{ height: "350px", width: "100%", marginTop: "8px" }}>
      <MapContainer
        center={[20.5937, 78.9629]}
        zoom={5}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        <ClickHandler onLocationSelect={handleSelect} />
        <FlyToLocation location={externalLocation ?? null} />
        {position && <Marker position={position} icon={markerIcon} />}
      </MapContainer>
    </div>
  );
}