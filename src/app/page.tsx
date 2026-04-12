"use client";

import * as React from "react";
import { APIProvider } from "@vis.gl/react-google-maps";

import type { Alert } from "@/lib/types";
import { mockAlerts } from "@/lib/data";
import { GOOGLE_MAPS_API_KEY } from "@/lib/config";
import AppLayout from "@/components/layout/app-layout";
import AlertList from "@/components/dashboard/alert-list";
import AlertMap from "@/components/dashboard/alert-map";
import AlertDetails from "@/components/dashboard/alert-details";

export default function DashboardPage() {
  const [alerts, setAlerts] = React.useState<Alert[]>(mockAlerts);
  const [selectedAlert, setSelectedAlert] = React.useState<Alert | null>(
    mockAlerts[0] || null
  );

  React.useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setAlerts((prevAlerts) =>
        prevAlerts.map((alert) =>
          Math.random() > 0.95
            ? {
                ...alert,
                status:
                  alert.status === "New" ? "Dispatched" : alert.status,
              }
            : alert
        )
      );
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectAlert = (alert: Alert) => {
    setSelectedAlert(alert);
  };

  const handleUpdateAlertStatus = (alertId: string, status: Alert["status"]) => {
    setAlerts(currentAlerts =>
      currentAlerts.map(alert =>
        alert.id === alertId ? { ...alert, status } : alert
      )
    );
    if (selectedAlert?.id === alertId) {
      setSelectedAlert(prev => prev ? { ...prev, status } : null);
    }
  };


  const activeAlerts = alerts.filter(alert => alert.status !== "Resolved");

  return (
    <AppLayout>
      <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
        <div className="flex flex-1 flex-col lg:flex-row h-[calc(100vh-4rem)]">
          <div className="lg:w-1/3 xl:w-1/4 border-r border-border overflow-y-auto">
            <AlertList
              alerts={activeAlerts}
              selectedAlert={selectedAlert}
              onSelectAlert={handleSelectAlert}
            />
          </div>
          <div className="flex-1 relative">
            <AlertMap alerts={activeAlerts} onSelectAlert={handleSelectAlert} selectedAlert={selectedAlert} />
          </div>
          <div className="lg:w-1/3 xl:w-1/4 border-l border-border overflow-y-auto">
            {selectedAlert ? (
              <AlertDetails alert={selectedAlert} onUpdateStatus={handleUpdateAlertStatus} />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Select an alert to view details</p>
              </div>
            )}
          </div>
        </div>
      </APIProvider>
    </AppLayout>
  );
}
