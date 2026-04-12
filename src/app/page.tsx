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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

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

  const isApiKeyInvalid = !GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY === "YOUR_GOOGLE_MAPS_API_KEY_HERE";

  return (
    <AppLayout>
      {isApiKeyInvalid ? (
        <div className="flex items-center justify-center h-full p-4">
          <Card className="max-w-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="text-destructive" />
                Google Maps API Key is Missing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                To display the map, you need to provide a valid Google Maps API key.
              </p>
              <ol className="list-decimal list-inside space-y-2">
                <li>Go to the <a href="https://console.cloud.google.com/google/maps-apis/overview" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google Cloud Console</a> and create or select a project.</li>
                <li>Enable the "Maps JavaScript API".</li>
                <li>Create an API key and secure it.</li>
                <li>Add the key to the <code>.env</code> file in your project as <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=&lt;Your-Key-Here&gt;</code>.</li>
                <li>Restart your development server to apply the changes.</li>
              </ol>
            </CardContent>
          </Card>
        </div>
      ) : (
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
      )}
    </AppLayout>
  );
}
