import type { Alert, Incident } from './types';

export const mockAlerts: Alert[] = [
  {
    id: '1',
    type: 'Medical',
    location: '123 Main St, Anytown',
    coordinates: { lat: 34.0522, lng: -118.2437 },
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    status: 'New',
    details: 'Caller reports an elderly person has fallen and is unresponsive. Possible head injury.'
  },
  {
    id: '2',
    type: 'Fire',
    location: '456 Oak Ave, Anytown',
    coordinates: { lat: 34.055, lng: -118.25 },
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    status: 'New',
    details: 'Smoke reported coming from the second floor of a residential building. No flames visible from the outside.'
  },
  {
    id: '3',
    type: 'Crime',
    location: '789 Pine Ln, Anytown',
    coordinates: { lat: 34.05, lng: -118.24 },
    timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    status: 'Dispatched',
    details: 'Silent alarm triggered at a convenience store. Suspected armed robbery.'
  },
  {
    id: '4',
    type: 'Medical',
    location: 'Public Park, Central Anytown',
    coordinates: { lat: 34.048, lng: -118.245 },
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    status: 'New',
    details: 'Reports of a person collapsing during a run. Suspected cardiac arrest.'
  },
];

export const mockIncidents: Incident[] = [
    {
        id: '101',
        type: 'Fire',
        location: '21 Industrial Way, Anytown',
        coordinates: { lat: 34.03, lng: -118.22 },
        timestamp: new Date('2024-05-20T10:30:00Z').toISOString(),
        status: 'Resolved',
        details: 'Small fire in a warehouse, contained and extinguished within 30 minutes. No injuries reported.'
    },
    {
        id: '102',
        type: 'Medical',
        location: 'Anytown High School',
        coordinates: { lat: 34.06, lng: -118.26 },
        timestamp: new Date('2024-05-20T11:00:00Z').toISOString(),
        status: 'Resolved',
        details: 'Student suffered a minor injury during a sports event. Treated on-site by paramedics.'
    },
    {
        id: '103',
        type: 'Crime',
        location: '555 Maple St, Anytown',
        coordinates: { lat: 34.058, lng: -118.23 },
        timestamp: new Date('2024-05-19T22:15:00Z').toISOString(),
        status: 'Resolved',
        details: 'Report of a break-in. Suspect fled before units arrived. Investigation ongoing.'
    }
];
