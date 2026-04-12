
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Alert } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Flame, HeartPulse, Siren } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import type { Timestamp } from "firebase/firestore";

const alertTypeConfig = {
  Fire: { icon: Flame, color: "bg-orange-500", borderColor: "border-orange-500" },
  Crime: { icon: Siren, color: "bg-blue-500", borderColor: "border-blue-500" },
  Medical: { icon: HeartPulse, color: "bg-red-500", borderColor: "border-red-500" },
};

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
    <ScrollArea className="h-full">
      <div className="p-4 space-y-4">
        <h2 className="text-xl font-semibold px-2">Active Alerts ({alerts.length})</h2>
        {alerts.map((alert) => {
          const config = alertTypeConfig[alert.emergencyTypeId];
          const Icon = config.icon;
          return (
            <Card
              key={alert.id}
              onClick={() => onSelectAlert(alert)}
              className={cn(
                "cursor-pointer transition-all hover:shadow-lg",
                selectedAlert?.id === alert.id
                  ? `shadow-lg border-2 ${config.borderColor}`
                  : "border-card"
              )}
            >
              <CardHeader className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn("p-2 rounded-md", config.color)}>
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <CardTitle className="text-base font-medium">
                      {alert.emergencyTypeId} Emergency
                    </CardTitle>
                  </div>
                  <Badge variant={alert.status === 'New' ? 'destructive' : 'secondary'}>
                    {alert.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0 text-sm text-muted-foreground">
                <p>{alert.locationDescription}</p>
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
    </ScrollArea>
  );
}
