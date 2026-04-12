import type { Incident } from './types';
// Mock data is now sourced from Firestore. This file is kept for the incident archive.

export const mockIncidents: Incident[] = [
    {
        id: '101',
        emergencyTypeId: 'Fire',
        locationDescription: '21 Industrial Way, Anytown',
        latitude: 34.03,
        longitude: -118.22,
        timestamp: new Date('2024-05-20T10:30:00Z').toISOString(),
        status: 'Resolved',
        description: 'Small fire in a warehouse, contained and extinguished within 30 minutes. No injuries reported.'
    },
    {
        id: '102',
        emergencyTypeId: 'Medical',
        locationDescription: 'Anytown High School',
        latitude: 34.06,
        longitude: -118.26,
        timestamp: new Date('2024-05-20T11:00:00Z').toISOString(),
        status: 'Resolved',
        description: 'Student suffered a minor injury during a sports event. Treated on-site by paramedics.'
    },
    {
        id: '103',
        emergencyTypeId: 'Crime',
        locationDescription: '555 Maple St, Anytown',
        latitude: 34.058,
        longitude: -118.23,
        timestamp: new Date('2024-05-19T22:15:00Z').toISOString(),
        status: 'Resolved',
        description: 'Report of a break-in. Suspect fled before units arrived. Investigation ongoing.'
    }
];
