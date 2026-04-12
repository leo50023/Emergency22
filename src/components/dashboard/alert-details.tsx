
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
import { getAiSuggestions } from "@/lib/actions";
import {
  Flame,
  HeartPulse,
  Siren,
  MapPin,
  Clock,
  Sparkles,
  Loader,
  ThumbsUp,
  Share2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "../ui/scroll-area";
import type { AiPoweredResponseSuggestionOutput } from "@/ai/flows/ai-powered-response-suggestion-flow";
import { format } from "date-fns";

const alertTypeConfig = {
  Fire: { icon: Flame, color: "text-orange-400" },
  Crime: { icon: Siren, color: "text-blue-400" },
  Medical: { icon: HeartPulse, color: "text-red-400" },
};

const FormattedTimestamp = ({ timestamp }: { timestamp: string }) => {
  const [formattedTime, setFormattedTime] = React.useState('');

  React.useEffect(() => {
    if (timestamp) {
      setFormattedTime(format(new Date(timestamp), "PPpp"));
    }
  }, [timestamp]);

  return <>{formattedTime}</>;
};

export default function AlertDetails({
  alert,
  onUpdateStatus,
}: {
  alert: Alert;
  onUpdateStatus: (alertId: string, status: Alert["status"]) => void;
}) {
  const [suggestions, setSuggestions] =
    React.useState<AiPoweredResponseSuggestionOutput | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleGetSuggestions = async () => {
    setIsLoading(true);
    setSuggestions(null);
    const result = await getAiSuggestions({
      alertType: alert.type,
      location: alert.location,
    });
    setSuggestions(result);
    setIsLoading(false);
  };

  React.useEffect(() => {
    // Reset suggestions when alert changes
    setSuggestions(null);
    setIsLoading(false);
  }, [alert]);

  const config = alertTypeConfig[alert.type];
  const Icon = config.icon;

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Icon className={cn("h-6 w-6", config.color)} />
                <CardTitle>{alert.type} Emergency</CardTitle>
              </div>
              <Badge
                variant={alert.status === "New" ? "destructive" : "secondary"}
              >
                {alert.status}
              </Badge>
            </div>
            <CardDescription className="pt-2">{alert.details}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{alert.location}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>
                <FormattedTimestamp timestamp={alert.timestamp} />
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              <span>AI-Powered Suggestions</span>
            </CardTitle>
            <CardDescription>
              Analyze alert data to get response recommendations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleGetSuggestions}
              disabled={isLoading || alert.status === "Resolved"}
              className="w-full"
            >
              {isLoading && <Loader className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? "Analyzing..." : "Get AI Suggestions"}
            </Button>
            {suggestions && (
              <div className="mt-4 space-y-4 animate-in fade-in-50">
                <div>
                  <h4 className="font-semibold mb-2">Suggested Actions:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    {suggestions.suggestedActions.map((action, i) => (
                      <li key={i}>{action}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Nearest Resources:</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {suggestions.nearestResources.map((resource, i) => (
                      <li key={i} className="flex justify-between items-center p-2 bg-secondary rounded-md">
                        <span>{resource.name} ({resource.type})</span>
                        <Badge variant="outline">{resource.distance}</Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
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
                      disabled={alert.status === 'Dispatched'}
                    >
                      <Share2 className="mr-2 h-4 w-4" />
                      Dispatch
                    </Button>
                    <Button 
                      variant="default"
                      className="w-full bg-green-600 hover:bg-green-700"
                      onClick={() => onUpdateStatus(alert.id, 'Resolved')}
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
