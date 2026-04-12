
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Alert } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import type { Timestamp } from "firebase/firestore";
import { alertTypeDisplay, type EmergencyType } from "@/lib/config";

const RelativeTimestamp = ({ timestamp }: { timestamp: Timestamp | string | null }) => {
  const [relativeTime, setRelativeTime] = React.useState<string | null>(null);

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timestamp) {
      try {
        const date = (timestamp as Timestamp).toDate ? (timestamp as Timestamp).toDate() : new Date(timestamp as string);
        const updateRelativeTime = () => setRelativeTime(formatDistanceToNow(date, { addSuffix: true }));
        updateRelativeTime();
        interval = setInterval(updateRelativeTime, 60000);
      } catch (e) {
        console.error("Failed to format relative timestamp:", e);
        setRelativeTime("Invalid date");
      }
    } else {
      setRelativeTime(null);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [timestamp]);

  return <>{relativeTime || '...'}</>;
}

export default function AlertList({
  alerts,
  selectedAlert,
  onSelectAlert,
}: {
  alerts: Alert[];
  selectedAlert: Alert | null;
  onSelectAlert: (alert: Alert) => void;
}) {
  return (
    <div className="p-2 md:p-4 space-y-2">
      {alerts.map((alert) => {
        const config = alertTypeDisplay[alert.emergencyTypeId as EmergencyType];
        if (!config) return null; // Should not happen with correct data
        const Icon = config.icon;
        const isSelected = selectedAlert?.id === alert.id;
        return (
          <Card
            key={alert.id}
            onClick={() => onSelectAlert(alert)}
            className={cn(
              "cursor-pointer transition-all hover:bg-card/60",
              isSelected
                ? "bg-card/70 ring-2 ring-primary"
                : "border-card"
            )}
          >
            <CardHeader className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn("p-2 rounded-lg", config.bgColor)}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <CardTitle className="text-base font-semibold">
                    {config.label} Emergency
                  </CardTitle>
                </div>
                <Badge 
                  className={cn(alert.status === 'New' && 'bg-destructive/80 text-destructive-foreground')}
                  variant={alert.status === 'New' ? 'default' : 'secondary'}>
                  {alert.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-sm text-muted-foreground">
              <p className="line-clamp-2">{alert.locationDescription}</p>
              <p className="text-xs mt-2">
                <RelativeTimestamp timestamp={alert.timestamp} />
              </p>
            </CardContent>
          </Card>
        );
      })}
      {alerts.length === 0 && (
        <div className="text-center text-muted-foreground p-8">
          <p>No active alerts.</p>
        </div>
      )}
    </div>
  );
}
