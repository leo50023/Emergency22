"use client";

import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import type { Alert } from "@/lib/types";
import { Flame, HeartPulse, Siren } from "lucide-react";
import L from "leaflet";
import ReactDOMServer from "react-dom/server";
import { cn } from "@/lib/utils";
import React from "react";

const alertIcons = {
  Fire: <Flame className="h-5 w-5 text-white" />,
  Crime: <Siren className="h-5 w-5 text-white" />,
  Medical: <HeartPulse className="h-5 w-5 text-white" />,
};

const alertColors = {
  Fire: "bg-orange-500",
  Crime: "bg-blue-500",
  Medical: "bg-red-500",
};

const createCustomIcon = (alert: Alert, selectedAlert: Alert | null) => {
  const iconHtml = ReactDOMServer.renderToString(
    <div
      className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transform transition-transform",
        alertColors[alert.type],
        selectedAlert?.id === alert.id ? "scale-125 ring-2 ring-white" : ""
      )}
    >
      {alertIcons[alert.type]}
    </div>
  );

  return L.divIcon({
    html: iconHtml,
    className: "bg-transparent border-0",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

function ChangeView({ center, zoom }: { center: L.LatLngExpression, zoom: number }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

export default function AlertMap({
  alerts,
  onSelectAlert,
  selectedAlert,
}: {
  alerts: Alert[];
  onSelectAlert: (alert: Alert) => void;
  selectedAlert: Alert | null;
}) {
  const defaultCenter: L.LatLngExpression = selectedAlert 
    ? [selectedAlert.coordinates.lat, selectedAlert.coordinates.lng] 
    : [34.0522, -118.2437];

  return (
    <MapContainer
      center={defaultCenter}
      zoom={13}
      scrollWheelZoom={true}
      style={{ height: "100%", width: "100%" }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      {selectedAlert && <ChangeView center={defaultCenter} zoom={15} />}
      {alerts.map((alert) => (
        <Marker
          key={alert.id}
          position={[alert.coordinates.lat, alert.coordinates.lng]}
          icon={createCustomIcon(alert, selectedAlert)}
          eventHandlers={{
            click: () => {
              onSelectAlert(alert);
            },
          }}
        />
      ))}
    </MapContainer>
  );
}
