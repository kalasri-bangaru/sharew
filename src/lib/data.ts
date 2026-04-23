import type { RideHistory, Notification } from './types';

// This file contains mock data and is no longer the primary source for rides.
// Ride data is now fetched from Firestore.
// We are keeping this file for the notifications data for now.


export const rideHistory: RideHistory[] = [
    // This data is now illustrative and the history page uses live data.
];

export const notifications: Notification[] = [
    { id: 'notif1', message: 'Rohan Joshi accepted your ride request for Jaipur.', time: '2h ago', read: false },
    { id: 'notif2', message: 'Your ride to Pune is starting in 1 hour.', time: '5h ago', read: false },
    { id: 'notif3', message: 'A new ride matching your alert is available: Hyderabad to Vijayawada.', time: '1d ago', read: true },
];
