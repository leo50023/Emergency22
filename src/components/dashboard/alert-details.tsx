"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import type { Alert } from "@/lib/types";
import {
  Flame,
  HeartPulse,
  Siren,
  MapPin,
  Clock,
  ThumbsUp,
  Share2,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import type { Timestamp } from "firebase/firestore";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useUser } from "@/firebase";

const alertTypeConfig = {
  Fire: { icon: Flame, color: "text-orange-400" },
  Crime: { icon: Siren, color: "text-blue-400" },
  Medical: { icon: HeartPulse, color: "text-red-400" },
};

const FormattedTimestamp = ({ timestamp }: { timestamp: Timestamp | string | null }) => {
  const [formattedTime, setFormattedTime] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (timestamp) {
      try {
        const date = (timestamp as Timestamp).toDate ? (timestamp as Timestamp).toDate() : new Date(timestamp as string);
        setFormattedTime(format(date, "PPpp"));
      } catch (e) {
        console.error("Failed to format timestamp:", e);
        setFormattedTime("Invalid date");
      }
    } else {
      setFormattedTime(null);
    }
  }, [timestamp]);

  return <>{formattedTime || '...'}</>;
};


export default function AlertDetails({
  alert,
  onUpdateStatus,
}: {
  alert: Alert;
  onUpdateStatus: (alertId: string, status: Alert["status"]) => void;
}) {
  const { user } = useUser();
  
  if (!alert) {
      return (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <p>Select an alert to view details</p>
        </div>
      )
  }

  const config = alertTypeConfig[alert.emergencyTypeId];
  
  if (!config) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-4 text-center">
        <AlertTriangle className="h-10 w-10 text-destructive mb-4" />
        <h3 className="text-lg font-semibold">Invalid Alert Type</h3>
        <p className="text-sm text-muted-foreground">
          The selected alert has an unrecognized type: "{alert.emergencyTypeId}".
        </p>
      </div>
    );
  }

  const Icon = config.icon;

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Icon className={cn("h-6 w-6", config.color)} />
                <CardTitle>{alert.emergencyTypeId} Emergency</CardTitle>
              </div>
              <Badge
                variant={alert.status === "New" ? "destructive" : "secondary"}
              >
                {alert.status}
              </Badge>
            </div>
            <CardDescription className="pt-2">{alert.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{alert.locationDescription}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>
                <FormattedTimestamp timestamp={alert.timestamp} />
              </span>
            </div>
          </CardContent>
        </Card>
        
        {alert.status !== "Resolved" && (
            <div className="space-y-2">
                <Separator />
                <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => onUpdateStatus(alert.id, 'Dispatched')}
                      disabled={alert.status === 'Dispatched' || !user}
                    >
                      <Share2 className="mr-2 h-4 w-4" />
                      Dispatch
                    </Button>
                    <Button 
                      variant="default"
                      className="w-full bg-green-600 hover:bg-green-700"
                      onClick={() => onUpdateStatus(alert.id, 'Resolved')}
                      disabled={!user}
                    >
                      <ThumbsUp className="mr-2 h-4 w-4" />
                      Resolve
                    </Button>
                </div>
            </div>
        )}
      </div>
    </ScrollArea>
  );
}