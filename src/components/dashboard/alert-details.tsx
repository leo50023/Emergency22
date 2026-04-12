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
  MapPin,
  Clock,
  ThumbsUp,
  Share2,
  AlertTriangle,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import type { Timestamp } from "firebase/firestore";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useUser } from "@/firebase";
import { alertTypeDisplay, type EmergencyType } from "@/lib/config";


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
  
  const config = alertTypeDisplay[alert.emergencyTypeId as EmergencyType];
  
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
      <div className="p-4 md:p-6 space-y-6">
        <div className="space-y-4">
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                    <div className={cn("p-3 rounded-lg", config.bgColor)}>
                        <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <CardTitle className="text-xl">{config.label} Emergency</CardTitle>
                         <p className="text-sm text-muted-foreground">
                            <FormattedTimestamp timestamp={alert.timestamp} />
                        </p>
                    </div>
                </div>
                <Badge
                    className={cn(alert.status === "New" && "bg-destructive/80 text-destructive-foreground")}
                    variant={alert.status === "New" ? "default" : "secondary"}
                >
                    {alert.status}
                </Badge>
            </div>
            
            <Card className="bg-secondary/50 border-dashed">
                <CardHeader className="p-4">
                    <CardTitle className="text-base flex items-center gap-2">
                        <Info className="h-4 w-4"/>
                        Alert Details
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 space-y-2">
                     <p className="text-sm text-foreground">{alert.description}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2">
                        <MapPin className="h-4 w-4 flex-shrink-0" />
                        <span>{alert.locationDescription}</span>
                    </div>
                </CardContent>
            </Card>
        </div>
        
        {alert.status !== "Resolved" && (
            <div className="space-y-4">
                <Separator />
                <p className="text-sm font-medium text-muted-foreground">Actions</p>
                <div className="grid grid-cols-2 gap-3">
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
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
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
