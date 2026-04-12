'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Flame, HeartPulse, Siren } from 'lucide-react';
import type { Alert, UserProfile } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';
import ReportIncidentDialog from './report-incident-dialog';
import type { EmergencyType } from '@/lib/config';

interface DashboardHeaderProps {
    userProfile: UserProfile | null;
    activeAlerts: Alert[];
    isLoading: boolean;
}

export default function DashboardHeader({ userProfile, activeAlerts, isLoading }: DashboardHeaderProps) {
    const [dialogOpen, setDialogOpen] = React.useState(false);
    const [selectedEmergencyType, setSelectedEmergencyType] = React.useState<EmergencyType | 'All'>('All');

    const handleReportClick = (type: EmergencyType | 'All') => {
        setSelectedEmergencyType(type);
        setDialogOpen(true);
    };

    if (isLoading) {
        return (
            <div className="p-4 md:p-6 space-y-6 border-b">
                <Skeleton className="h-9 w-72" />
                <Skeleton className="h-5 w-96" />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><Skeleton className="h-5 w-24" /></CardHeader><CardContent><Skeleton className="h-8 w-10" /></CardContent></Card>
                    <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><Skeleton className="h-5 w-24" /></CardHeader><CardContent><Skeleton className="h-8 w-10" /></CardContent></Card>
                    <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><Skeleton className="h-5 w-24" /></CardHeader><CardContent><Skeleton className="h-8 w-10" /></CardContent></Card>
                    <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><Skeleton className="h-5 w-24" /></CardHeader><CardContent><Skeleton className="h-8 w-10" /></CardContent></Card>
                </div>
                <Card>
                  <CardHeader>
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-80" />
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                  </CardContent>
                </Card>
            </div>
        )
    }

    const medicalCount = activeAlerts.filter(a => a.emergencyTypeId === 'Medical').length;
    const pnpCount = activeAlerts.filter(a => a.emergencyTypeId === 'Crime').length;
    const bfpCount = activeAlerts.filter(a => a.emergencyTypeId === 'Fire').length;
    
    return (
        <div className="p-4 md:p-6 space-y-6 border-b border-border">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Welcome back, {userProfile?.firstName || 'User'}!</h1>
                <p className="text-muted-foreground">Here's a summary of the current emergency situation across all agencies.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Active Alerts</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeAlerts.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Medical</CardTitle>
                        <HeartPulse className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{medicalCount}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">PNP</CardTitle>
                        <Siren className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pnpCount}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">BFP</CardTitle>
                        <Flame className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{bfpCount}</div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Report New Emergency</CardTitle>
                    <CardDescription>Select an agency to send an alert. "All Agency" will notify everyone.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <Button variant="destructive" className="h-24 flex-col gap-2 text-lg" onClick={() => handleReportClick('Medical')}>
                        <HeartPulse className="h-8 w-8" />
                        <span className="font-semibold">Medical</span>
                    </Button>
                    <Button variant="default" className="h-24 flex-col gap-2 text-lg" onClick={() => handleReportClick('Crime')}>
                        <Siren className="h-8 w-8" />
                        <span className="font-semibold">PNP</span>
                    </Button>
                    <Button className="bg-orange-500 hover:bg-orange-600 text-white h-24 flex-col gap-2 text-lg" onClick={() => handleReportClick('Fire')}>
                        <Flame className="h-8 w-8" />
                        <span className="font-semibold">BFP</span>
                    </Button>
                    <Button className="bg-neutral-900 hover:bg-neutral-800 text-neutral-50 h-24 flex-col gap-2 text-lg" onClick={() => handleReportClick('All')}>
                         <AlertTriangle className="h-8 w-8" />
                        <span className="font-semibold">All Agency</span>
                    </Button>
                </CardContent>
            </Card>
            <ReportIncidentDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                emergencyType={selectedEmergencyType}
            />
        </div>
    );
}
