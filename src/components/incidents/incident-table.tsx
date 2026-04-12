"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Incident } from "@/lib/types";
import { format } from "date-fns";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Timestamp } from "firebase/firestore";
import { alertTypeDisplay, type EmergencyType } from "@/lib/config";

const FormattedTimestamp = ({ timestamp }: { timestamp: Timestamp | string | null }) => {
    const [formattedTime, setFormattedTime] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (timestamp) {
            try {
                const date = (timestamp as Timestamp).toDate ? (timestamp as Timestamp).toDate() : new Date(timestamp as string);
                setFormattedTime(format(date, "yyyy-MM-dd HH:mm"));
            } catch (e) {
                console.error("Failed to format timestamp:", e);
                setFormattedTime("Invalid date");
            }
        } else {
            setFormattedTime(null);
        }
    }, [timestamp]);

    return <>{formattedTime || 'N/A'}</>;
};


export default function IncidentTable({ incidents }: { incidents: Incident[] }) {
  const [searchTerm, setSearchTerm] = React.useState("");

  const filteredIncidents = incidents.filter(
    (incident) =>
      incident.locationDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alertTypeDisplay[incident.emergencyTypeId as EmergencyType]?.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.emergencyTypeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <CardTitle>Incident Archive</CardTitle>
          <div className="relative w-full md:w-1/3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search incidents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredIncidents.length > 0 ? (
                filteredIncidents.map((incident) => {
                  const config = alertTypeDisplay[incident.emergencyTypeId as EmergencyType];
                  if(!config) return null;
                  const Icon = config.icon;
                  return (
                    <TableRow key={incident.id}>
                      <TableCell>
                        <div className="flex items-center gap-2 font-medium">
                            <Icon className={cn("h-4 w-4", config.color)} />
                            {config.label}
                        </div>
                      </TableCell>
                      <TableCell>{incident.locationDescription}</TableCell>
                      <TableCell>
                        <FormattedTimestamp timestamp={incident.timestamp} />
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {incident.description}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{incident.status}</Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No results found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
