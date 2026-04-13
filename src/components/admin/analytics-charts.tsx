'use client';

import * as React from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, TooltipProps } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Alert } from '@/lib/types';
import { alertTypeDisplay } from '@/lib/config';

interface AnalyticsChartsProps {
  alerts: Alert[];
  isLoading: boolean;
}

const COLORS = {
  New: 'hsl(var(--destructive))',
  Dispatched: 'hsl(var(--primary))',
  Resolved: 'hsl(var(--chart-2))'
};

const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    const name = label || data.name;
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <p className="text-sm text-muted-foreground">{name}</p>
        <p className="font-medium">{data.value}</p>
      </div>
    );
  }

  return null;
};


export default function AnalyticsCharts({ alerts, isLoading }: AnalyticsChartsProps) {
  const alertsByType = React.useMemo(() => {
    const counts: { [key in "Fire" | "Crime" | "Medical"]: number } = { Fire: 0, Crime: 0, Medical: 0 };
    alerts.forEach(alert => {
      if (alert.emergencyTypeId in counts) {
        counts[alert.emergencyTypeId]++;
      }
    });
    return [
      { name: 'Fire', count: counts.Fire, fill: 'var(--chart-1)' },
      { name: 'Crime', count: counts.Crime, fill: 'var(--chart-2)' },
      { name: 'Medical', count: counts.Medical, fill: 'var(--chart-3)' },
    ].map(item => ({...item, fill: alertTypeDisplay[item.name as keyof typeof alertTypeDisplay].bgColor.replace('bg-', 'hsl(var(--'))}));
  }, [alerts]);

  const alertsByStatus = React.useMemo(() => {
    const counts: { [key in "New" | "Dispatched" | "Resolved"]: number } = { New: 0, Dispatched: 0, Resolved: 0 };
    alerts.forEach(alert => {
      if (alert.status in counts) {
        counts[alert.status]++;
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [alerts]);

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <Card><CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader><CardContent><Skeleton className="w-full h-[300px]" /></CardContent></Card>
        <Card><CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader><CardContent><Skeleton className="w-full h-[300px]" /></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Alerts by Type</CardTitle>
          <CardDescription>Distribution of emergency types.</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={alertsByType}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))' }}/>
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                 {alertsByType.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Alerts by Status</CardTitle>
           <CardDescription>Current status of all alerts.</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={alertsByStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                stroke="hsl(var(--background))"
              >
                {alertsByStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
