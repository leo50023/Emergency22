import AppLayout from "@/components/layout/app-layout";
import IncidentTable from "@/components/incidents/incident-table";
import { mockIncidents } from "@/lib/data";

export default function IncidentsPage() {
  return (
    <AppLayout>
      <div className="p-4 md:p-6">
        <IncidentTable incidents={mockIncidents} />
      </div>
    </AppLayout>
  );
}
