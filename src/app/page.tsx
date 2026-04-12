"use client";

import * as React from "react";
import dynamic from 'next/dynamic';
import { collection, doc } from 'firebase/firestore';

import type { Alert } from "@/lib/types";
import AppLayout from "@/components/layout/app-layout";
import AlertList from "@/components/dashboard/alert-list";
import AlertDetails from "@/components/dashboard/alert-details";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Loader } from "lucide-react";

const AlertMap = dynamic(() => import('@/components/dashboard/alert-map'), { 
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />
});

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const alertsQuery = useMemoFirebase(() => {
    if (firestore && user) {
      return collection(firestore, 'alerts');
    }
    return null;
  }, [firestore, user]);

  const { data: alerts, isLoading: isAlertsLoading } = useCollection<Alert>(alertsQuery);

  const [selectedAlert, setSelectedAlert] = React.useState<Alert | null>(null);

  React.useEffect(() => {
    if (alerts && !selectedAlert) {
      setSelectedAlert(alerts[0] || null);
    }
    if (!user) {
      setSelectedAlert(null);
    }
  }, [alerts, selectedAlert, user]);

  const handleSelectAlert = (alert: Alert) => {
    setSelectedAlert(alert);
  };

  const handleUpdateAlertStatus = (alertId: string, status: Alert["status"]) => {
    if (!firestore || !user) return;
    const alertRef = doc(firestore, 'alerts', alertId);
    updateDocumentNonBlocking(alertRef, { status });

    if (selectedAlert?.id === alertId) {
      setSelectedAlert(prev => prev ? { ...prev, status } : null);
    }
  };

  if (isUserLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <Loader className="h-8 w-8 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
       <AppLayout>
        <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] text-center">
          <h2 className="text-2xl font-semibold mb-2">Welcome to VigiConnect</h2>
          <p className="text-muted-foreground mb-4">Please log in to view the real-time emergency dashboard.</p>
          <Button asChild>
            <Link href="/login">Go to Login</Link>
          </Button>
        </div>
      </AppLayout>
    )
  }

  const activeAlerts = alerts?.filter(alert => alert.status !== "Resolved") || [];

  return (
    <AppLayout>
      <div className="flex flex-1 flex-col lg:flex-row h-[calc(100vh-4rem)]">
        <div className="lg:w-1/3 xl:w-1/4 border-r border-border overflow-y-auto">
          {isAlertsLoading && !alerts ? (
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
