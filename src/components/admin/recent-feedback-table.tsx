'use client';

import * as React from 'react';
import type { Feedback } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from "date-fns";
import type { Timestamp } from "firebase/firestore";

const RelativeTimestamp = ({ timestamp }: { timestamp: Timestamp | string | null }) => {
  const [relativeTime, setRelativeTime] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (timestamp) {
      try {
        const date = (timestamp as Timestamp).toDate ? (timestamp as Timestamp).toDate() : new Date(timestamp as string);
        setRelativeTime(formatDistanceToNow(date, { addSuffix: true }));
      } catch (e) {
        console.error("Failed to format relative timestamp:", e);
        setRelativeTime("Invalid date");
      }
    } else {
      setRelativeTime(null);
    }
  }, [timestamp]);
  return <>{relativeTime || '...'}</>;
}


export default function RecentFeedbackTable({ feedbacks, isLoading }: { feedbacks: Feedback[], isLoading: boolean }) {
  const recentFeedbacks = React.useMemo(() => {
    // Group by userId and submittedAt to combine usability and effectiveness ratings
    const groupedFeedback: Record<string, { comments: string, submittedAt: any, ratings: Record<string, number> }> = {};
    feedbacks.forEach(fb => {
      const key = `${fb.userId}-${(fb.submittedAt as Timestamp)?.seconds}`;
      if (!groupedFeedback[key]) {
        groupedFeedback[key] = { comments: fb.comments, submittedAt: fb.submittedAt, ratings: {} };
      }
      if(fb.feedbackType && fb.rating) {
        groupedFeedback[key].ratings[fb.feedbackType] = fb.rating;
      }
    });

    return Object.values(groupedFeedback)
      .sort((a, b) => {
        const dateA = (a.submittedAt as Timestamp)?.toDate() || 0;
        const dateB = (b.submittedAt as Timestamp)?.toDate() || 0;
        return (dateB as number) - (dateA as number);
      })
      .slice(0, 10); // Show latest 10
  }, [feedbacks]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Feedback</CardTitle>
        <CardDescription>Latest submissions from the feedback portal.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Submitted</TableHead>
                <TableHead>Usability</TableHead>
                <TableHead>Effectiveness</TableHead>
                <TableHead>Comments</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <>
                  <TableRow>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-10" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-10" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-10" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-10" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  </TableRow>
                </>
              )}
              {recentFeedbacks && recentFeedbacks.length > 0 ? (
                recentFeedbacks.map((fb, index) => (
                  <TableRow key={index}>
                    <TableCell><RelativeTimestamp timestamp={fb.submittedAt} /></TableCell>
                    <TableCell>{fb.ratings['usability'] || 'N/A'}/5</TableCell>
                    <TableCell>{fb.ratings['effectiveness'] || 'N/A'}/5</TableCell>
                    <TableCell className="max-w-xs truncate">{fb.comments || 'No comment'}</TableCell>
                  </TableRow>
                ))
              ) : (
                !isLoading && (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No feedback submitted yet.
                    </TableCell>
                  </TableRow>
                )
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
