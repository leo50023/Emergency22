'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Flame, HeartPulse, Siren } from 'lucide-react';
import type { Alert, UserProfile } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

interface DashboardHeaderProps {
    userProfile: UserProfile | null;
    activeAlerts: Alert[];
    isLoading: boolean;
}

export default function DashboardHeader({ userProfile, activeAlerts, isLoading }: DashboardHeaderProps) {
    if (isLoading) {
        return (
            <div className="p-4 md:p-6 space-y-4 border-b">
                <Skeleton className="h-9 w-72" />
                <Skeleton className="h-5 w-96" />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><Skeleton className="h-5 w-24" /></CardHeader><CardContent><Skeleton className="h-8 w-10" /></CardContent></Card>
                    <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><Skeleton className="h-5 w-24" /></CardHeader><CardContent><Skeleton className="h-8 w-10" /></CardContent></Card>
                    <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><Skeleton className="h-5 w-24" /></CardHeader><CardContent><Skeleton className="h-8 w-10" /></CardContent></Card>
                    <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><Skeleton className="h-5 w-24" /></CardHeader><CardContent><Skeleton className="h-8 w-10" /></CardContent></Card>
                </div>
            </div>
        )
    }

    const medicalCount = activeAlerts.filter(a => a.emergencyTypeId === 'Medical').length;
    const pnpCount = activeAlerts.filter(a => a.emergencyTypeId === 'Crime').length;
    const bfpCount = activeAlerts.filter(a => a.emergencyTypeId === 'Fire').length;
    
    return (
        <div className="p-4 md:p-6 space-y-4 border-b border-border">
            <h1 className="text-3xl font-bold tracking-tight">Welcome back, {userProfile?.firstName || 'User'}!</h1>
            <p className="text-muted-foreground">Here's a summary of the current emergency situation across all agencies.</p>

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
        </div>
    );
}
