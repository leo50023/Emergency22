'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Alert, Feedback, UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, AlertTriangle, MessageSquare } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import AnalyticsCharts from './analytics-charts';
import RecentFeedbackTable from './recent-feedback-table';

export default function AnalyticsDashboard() {
  const firestore = useFirestore();

  const alertsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'alerts') : null, [firestore]);
  const { data: alerts, isLoading: isLoadingAlerts } = useCollection<Alert>(alertsQuery);

  const feedbackQuery = useMemoFirebase(() => firestore ? collection(firestore, 'feedback') : null, [firestore]);
  const { data: feedbacks, isLoading: isLoadingFeedbacks } = useCollection<Feedback>(feedbackQuery);

  const usersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'userProfiles') : null, [firestore]);
  const { data: users, isLoading: isLoadingUsers } = useCollection<UserProfile>(usersQuery);

  const isLoading = isLoadingAlerts || isLoadingFeedbacks || isLoadingUsers;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{users?.length ?? 0}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{alerts?.length ?? 0}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Feedbacks</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{feedbacks?.length ?? 0}</div>}
          </CardContent>
        </Card>
      </div>

      <AnalyticsCharts alerts={alerts || []} isLoading={isLoadingAlerts} />

      <RecentFeedbackTable feedbacks={feedbacks || []} isLoading={isLoadingFeedbacks} />
    </div>
  );
}
