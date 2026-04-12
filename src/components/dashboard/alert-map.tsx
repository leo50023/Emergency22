"use client";

import { Map, AdvancedMarker } from "@vis.gl/react-google-maps";
import type { Alert } from "@/lib/types";
import { Flame, HeartPulse, Siren } from "lucide-react";

const mapStyles: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d59563" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d59563" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#263c3f" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6b9a76" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#38414e" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#212a37" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9ca5b3" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#746855" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#1f2835" }],
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#f3d19c" }],
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#2f3948" }],
  },
  {
    featureType: "transit.station",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d59563" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#17263c" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#515c6d" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#17263c" }],
  },
];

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

export default function AlertMap({
  alerts,
  onSelectAlert,
  selectedAlert,
}: {
  alerts: Alert[];
  onSelectAlert: (alert: Alert) => void;
  selectedAlert: Alert | null;
}) {
  const defaultCenter = { lat: 34.0522, lng: -118.2437 };

  return (
    <Map
      defaultCenter={defaultCenter}
      defaultZoom={13}
      mapId="vigiconnect-map"
      styles={mapStyles}
      gestureHandling={'greedy'}
      disableDefaultUI={true}
    >
      {alerts.map((alert) => (
        <AdvancedMarker
          key={alert.id}
          position={alert.coordinates}
          onClick={() => onSelectAlert(alert)}
        >
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transform transition-transform ${
              alertColors[alert.type]
            } ${selectedAlert?.id === alert.id ? 'scale-125 ring-2 ring-white' : ''}`}
          >
            {alertIcons[alert.type]}
          </div>
        </AdvancedMarker>
      ))}
    </Map>
  );
}
