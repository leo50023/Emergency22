'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, serverTimestamp, doc, setDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { EmergencyType } from '@/lib/config';
import { Loader } from 'lucide-react';

interface ReportIncidentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  emergencyType: EmergencyType | 'All';
}

export default function ReportIncidentDialog({ open, onOpenChange, emergencyType }: ReportIncidentDialogProps) {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [location, setLocation] = React.useState('');
    const [description, setDescription] = React.useState('');
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [isGettingLocation, setIsGettingLocation] = React.useState(false);

    const handleGetLocation = () => {
        if (!("geolocation" in navigator)) {
            toast({
                variant: 'destructive',
                title: 'Geolocation Not Supported',
                description: 'Your browser does not support this feature. Please enter your location manually.',
            });
            return;
        }

        setIsGettingLocation(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation(`${position.coords.latitude}, ${position.coords.longitude}`);
                setIsGettingLocation(false);
            },
            (error) => {
                console.error("Error getting location:", error.message);
                let errorMessage = 'An unknown error occurred. Please enter your location manually.';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'Location access was denied. Please enable it in your browser settings or enter the location manually.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Location information is currently unavailable. Please check your connection or enter it manually.';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'The request for your location timed out. Please try again or enter it manually.';
                        break;
                }
                toast({
                    variant: 'destructive',
                    title: 'Could Not Get Location',
                    description: errorMessage,
                });
                setIsGettingLocation(false);
            }
        );
    };
    
    const handleSubmit = async () => {
        if (!user || !firestore || !location || !description) {
            toast({
                variant: 'destructive',
                title: 'Missing information',
                description: 'Please fill out all fields and ensure you are logged in.',
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const [latStr, lonStr] = location.split(',').map(s => s.trim());
            const latitude = parseFloat(latStr);
            const longitude = parseFloat(lonStr);
            
            if (isNaN(latitude) || isNaN(longitude)) {
                 toast({
                    variant: 'destructive',
                    title: 'Invalid location format',
                    description: 'Location must be in "latitude, longitude" format.',
                });
                setIsSubmitting(false);
                return;
            }

            const typesToCreate: EmergencyType[] = emergencyType === 'All' ? ['Medical', 'Fire', 'Crime'] : [emergencyType];
            const promises = typesToCreate.map(type => {
                const newAlertRef = doc(collection(firestore, 'alerts'));
                const alertData = {
                    id: newAlertRef.id,
                    emergencyTypeId: type,
                    locationDescription: `Near ${location}`,
                    latitude,
                    longitude,
                    timestamp: serverTimestamp(),
                    status: 'New',
                    description,
                    reportedByUserId: user.uid,
                };
                return setDoc(newAlertRef, alertData).catch((serverError) => {
                    const permissionError = new FirestorePermissionError({
                        path: newAlertRef.path,
                        operation: 'create',
                        requestResourceData: alertData,
                    });
                    errorEmitter.emit('permission-error', permissionError);
                    throw serverError; // Re-throw to be caught by Promise.all
                });
            });

            await Promise.all(promises);

            toast({
                title: 'Alert Reported',
                description: 'The relevant agencies have been notified.',
            });
            onOpenChange(false);
            setLocation('');
            setDescription('');

        } catch (e: any) {
            toast({
                variant: 'destructive',
                title: 'Failed to report alert',
                description: 'You might not have permission to perform this action.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    React.useEffect(() => {
        if (!open) {
            setLocation('');
            setDescription('');
        }
    }, [open]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Report New Incident: {emergencyType}</DialogTitle>
                    <DialogDescription>
                        Provide details about the emergency. Your location will help responders find you faster.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="location">Location (Latitude, Longitude)</Label>
                        <div className="flex gap-2">
                            <Input
                                id="location"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="e.g., 14.5995, 120.9842"
                            />
                            <Button variant="outline" onClick={handleGetLocation} disabled={isGettingLocation}>
                                {isGettingLocation ? <Loader className="h-4 w-4 animate-spin" /> : 'Get Mine'}
                            </Button>
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe the situation..."
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSubmitting}>
                        {isSubmitting && <Loader className="mr-2 h-4 w-4 animate-spin" />}
                        Submit Report
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
