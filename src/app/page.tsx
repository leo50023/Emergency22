"use client";

import * as React from "react";
import dynamic from 'next/dynamic';
import { collection, doc } from 'firebase/firestore';

import type { Alert, UserProfile } from "@/lib/types";
import AppLayout from "@/components/layout/app-layout";
import AlertList from "@/components/dashboard/alert-list";
import AlertDetails from "@/components/dashboard/alert-details";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Loader } from "lucide-react";
import { alertTypeDisplay, type EmergencyType } from "@/lib/config";
import { cn } from "@/lib/utils";
import DashboardHeader from "@/components/dashboard/dashboard-header";

const AlertMap = dynamic(() => import('@/components/dashboard/alert-map'), { 
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />
});

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [filter, setFilter] = React.useState<EmergencyType | 'All'>('All');

  const userProfileRef = useMemoFirebase(() => {
    if (firestore && user) {
        return doc(firestore, 'userProfiles', user.uid);
    }
    return null;
  }, [firestore, user]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);
  
  const alertsQuery = useMemoFirebase(() => {
    if (firestore && user) {
      return collection(firestore, 'alerts');
    }
    return null;
  }, [firestore, user]);

  const { data: alerts, isLoading: isAlertsLoading } = useCollection<Alert>(alertsQuery);

  const [selectedAlert, setSelectedAlert] = React.useState<Alert | null>(null);

  const activeAlerts = React.useMemo(() => {
    return alerts?.filter(alert => alert.status !== "Resolved") || [];
  }, [alerts]);
  
  const filteredAlerts = React.useMemo(() => {
    if (filter === 'All') {
      return activeAlerts;
    }
    return activeAlerts.filter(alert => alert.emergencyTypeId === filter);
  }, [activeAlerts, filter]);


  React.useEffect(() => {
    // When filters change, if the selected alert is no longer in the list, deselect it.
    if (selectedAlert && !filteredAlerts.find(a => a.id === selectedAlert.id)) {
      setSelectedAlert(filteredAlerts[0] || null);
    } else if (!selectedAlert && filteredAlerts.length > 0) {
      setSelectedAlert(filteredAlerts[0] || null);
    }
  }, [filteredAlerts, selectedAlert]);

  React.useEffect(() => {
    if (!user) {
      setSelectedAlert(null);
    }
  }, [user]);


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

  const buttonClasses: { [key: string]: string } = {
    'All': 'bg-black text-white hover:bg-gray-800',
    'Medical': 'bg-red-500 text-white hover:bg-red-600',
    'Crime': 'bg-blue-500 text-white hover:bg-blue-600',
    'Fire': 'bg-orange-500 text-white hover:bg-orange-600'
  }

  return (
    <AppLayout>
      <div className="flex flex-col h-full">
        <DashboardHeader
          userProfile={userProfile}
          activeAlerts={activeAlerts}
          isLoading={isProfileLoading || isAlertsLoading}
        />
        <div className="flex flex-1 flex-col lg:flex-row min-h-0">
          <div className="lg:w-1/3 xl:w-1/4 border-r border-border flex flex-col">
            <div className="p-4 space-y-4 border-b">
              <h2 className="text-xl font-semibold px-2">Active Alerts ({filteredAlerts.length})</h2>
              <div className="flex flex-wrap gap-2">
                  <Button
                      variant={filter === 'All' ? 'default' : 'outline'}
                      size="sm"
                      className={cn(filter === 'All' && buttonClasses['All'])}
                      onClick={() => setFilter('All')}
                  >
                      All Agency
                  </Button>
                  {(Object.keys(alertTypeDisplay) as EmergencyType[]).map((type) => {
                      const config = alertTypeDisplay[type];
                      return (
                          <Button
                              key={type}
                              variant={filter === type ? 'default' : 'outline'}
                              size="sm"
                              className={cn(filter === type && buttonClasses[type])}
                              onClick={() => setFilter(type)}
                          >
                              {config.label}
                          </Button>
                      );
                  })}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {isAlertsLoading && !alerts ? (
                <div className="p-4 space-y-4">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                </div>
              ) : (
                <AlertList
                  alerts={filteredAlerts}
                  selectedAlert={selectedAlert}
                  onSelectAlert={handleSelectAlert}
                />
              )}
            </div>
          </div>
          <div className="flex-1 relative">
            <AlertMap alerts={filteredAlerts} onSelectAlert={handleSelectAlert} selectedAlert={selectedAlert} />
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
      </div>
    </AppLayout>
  );
}
