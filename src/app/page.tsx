"use client";

import * as React from "react";
import dynamic from 'next/dynamic';
import { collection, doc } from 'firebase/firestore';

import type { Alert } from "@/lib/types";
import AppLayout from "@/components/layout/app-layout";
import AlertList from "@/components/dashboard/alert-list";
import AlertDetails from "@/components/dashboard/alert-details";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";

const AlertMap = dynamic(() => import('@/components/dashboard/alert-map'), { 
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />
});

export default function DashboardPage() {
  const firestore = useFirestore();
  const alertsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'alerts') : null, [firestore]);
  const { data: alerts, isLoading } = useCollection<Alert>(alertsQuery);

  const [selectedAlert, setSelectedAlert] = React.useState<Alert | null>(null);

  React.useEffect(() => {
    if (alerts && !selectedAlert) {
      setSelectedAlert(alerts[0] || null);
    }
  }, [alerts, selectedAlert]);

  const handleSelectAlert = (alert: Alert) => {
    setSelectedAlert(alert);
  };

  const handleUpdateAlertStatus = (alertId: string, status: Alert["status"]) => {
    if (!firestore) return;
    const alertRef = doc(firestore, 'alerts', alertId);
    updateDocumentNonBlocking(alertRef, { status });

    if (selectedAlert?.id === alertId) {
      setSelectedAlert(prev => prev ? { ...prev, status } : null);
    }
  };

  const activeAlerts = alerts?.filter(alert => alert.status !== "Resolved") || [];

  return (
    <AppLayout>
      <div className="flex flex-1 flex-col lg:flex-row h-[calc(100vh-4rem)]">
        <div className="lg:w-1/3 xl:w-1/4 border-r border-border overflow-y-auto">
          {isLoading && !alerts ? (
             <div className="p-4 space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
             </div>
          ) : (
            <AlertList
              alerts={activeAlerts}
              selectedAlert={selectedAlert}
              onSelectAlert={handleSelectAlert}
            />
          )}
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
    </AppLayout>
  );
}
