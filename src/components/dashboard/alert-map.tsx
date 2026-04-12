"use client";

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Alert } from '@/lib/types';
import { Flame, HeartPulse, Siren } from 'lucide-react';
import ReactDOMServer from 'react-dom/server';
import { cn } from '@/lib/utils';

// CSS for leaflet must be imported in a layout/page file, which is already done in src/app/layout.tsx

const alertIcons = {
  Fire: <Flame className="h-5 w-5 text-white" />,
  Crime: <Siren className="h-5 w-5 text-white" />,
  Medical: <HeartPulse className="h-5 w-5 text-white" />,
};

const alertColors = {
  Fire: 'bg-orange-500',
  Crime: 'bg-blue-500',
  Medical: 'bg-red-500',
};

const createCustomIcon = (alert: Alert, selectedAlert: Alert | null) => {
  const iconHtml = ReactDOMServer.renderToString(
    <div
      className={cn(
        'w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transform transition-transform',
        alertColors[alert.type],
        selectedAlert?.id === alert.id ? 'scale-125 ring-2 ring-white' : ''
      )}
    >
      {alertIcons[alert.type]}
    </div>
  );

  return L.divIcon({
    html: iconHtml,
    className: 'bg-transparent border-0',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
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
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});

  useEffect(() => {
    if (mapRef.current || !mapContainerRef.current) return; // Initialize map only once

    const defaultCenter: L.LatLngExpression = selectedAlert
      ? [selectedAlert.coordinates.lat, selectedAlert.coordinates.lng]
      : [34.0522, -118.2437];

    mapRef.current = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: 13,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }).addTo(mapRef.current);

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [selectedAlert]);

  // Update map view when selectedAlert changes
  useEffect(() => {
    if (mapRef.current && selectedAlert) {
      mapRef.current.setView(
        [selectedAlert.coordinates.lat, selectedAlert.coordinates.lng],
        15
      );
    }
  }, [selectedAlert]);

  // Update markers when alerts or selectedAlert change
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    // Remove old markers that are no longer in the alerts array
    Object.keys(markersRef.current).forEach(alertId => {
      if (!alerts.find(alert => alert.id === alertId)) {
        markersRef.current[alertId].remove();
        delete markersRef.current[alertId];
      }
    });

    // Add or update markers
    alerts.forEach(alert => {
      const icon = createCustomIcon(alert, selectedAlert);
      if (markersRef.current[alert.id]) {
        // Update existing marker icon and position
        markersRef.current[alert.id].setLatLng([alert.coordinates.lat, alert.coordinates.lng]);
        markersRef.current[alert.id].setIcon(icon);
      } else {
        // Create new marker
        const marker = L.marker([alert.coordinates.lat, alert.coordinates.lng], {
          icon: icon,
        })
          .addTo(map)
          .on('click', () => onSelectAlert(alert));
        markersRef.current[alert.id] = marker;
      }
    });

  }, [alerts, selectedAlert, onSelectAlert]);

  return <div ref={mapContainerRef} style={{ height: '100%', width: '100%' }} className="z-0" />;
}
