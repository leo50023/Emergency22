"use client";

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Alert } from '@/lib/types';
import { Flame, HeartPulse, Siren } from 'lucide-react';
import ReactDOMServer from 'react-dom/server';
import { cn } from '@/lib/utils';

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
        alertColors[alert.emergencyTypeId],
        selectedAlert?.id === alert.id ? 'scale-125 ring-2 ring-white' : ''
      )}
    >
      {alertIcons[alert.emergencyTypeId]}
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
    if (mapRef.current || !mapContainerRef.current) return;

    const defaultCenter: L.LatLngExpression = selectedAlert
      ? [selectedAlert.latitude, selectedAlert.longitude]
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

  useEffect(() => {
    if (mapRef.current && selectedAlert) {
      mapRef.current.setView(
        [selectedAlert.latitude, selectedAlert.longitude],
        15
      );
    }
  }, [selectedAlert]);

  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    Object.keys(markersRef.current).forEach(alertId => {
      if (!alerts.find(alert => alert.id === alertId)) {
        markersRef.current[alertId].remove();
        delete markersRef.current[alertId];
      }
    });

    alerts.forEach(alert => {
      const icon = createCustomIcon(alert, selectedAlert);
      const position: L.LatLngExpression = [alert.latitude, alert.longitude];
      if (markersRef.current[alert.id]) {
        markersRef.current[alert.id].setLatLng(position);
        markersRef.current[alert.id].setIcon(icon);
      } else {
        const marker = L.marker(position, {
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
