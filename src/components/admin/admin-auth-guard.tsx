'use client';

import { useUser, useDoc, useMemoFirebase, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { UserProfile } from '@/lib/types';
import { Loader } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'userProfiles', user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  useEffect(() => {
    if (isUserLoading || isProfileLoading || !firestore || !user) {
      return; // Wait until everything is loaded
    }

    // Check for admin email
    const isAdminEmail = user.email?.toLowerCase() === 'leonardalindato58@gmail.com';

    if (isAdminEmail && userProfile?.role !== 'admin') {
      // This is the admin user, but their role is incorrect in Firestore.
      // Let's fix it.
      if (userProfileRef) {
        updateDocumentNonBlocking(userProfileRef, { role: 'admin' });
        // The useDoc hook will automatically pick up the change and re-render.
      }
    } else if (userProfile?.role !== 'admin') {
      // Not an admin, redirect.
      router.replace('/');
    }
  }, [user, userProfile, isUserLoading, isProfileLoading, router, firestore, userProfileRef]);

  if (isUserLoading || isProfileLoading || !user || userProfile?.role !== 'admin') {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  
  return <>{children}</>;
}
