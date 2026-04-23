'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { Ride } from '@/lib/types';
import { collection, query, where } from 'firebase/firestore';
import { RideCard } from './ride-card';
import { Skeleton } from './ui/skeleton';
import { useState, useEffect } from 'react';
import { AlertCircle, SearchX, Search } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useSearchParams } from 'next/navigation';

/**
 * RideList component that displays available journeys.
 * Only displays results if a search has been performed.
 */
export function RideList() {
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const [isClient, setIsClient] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setIsClient(true);
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);
  
  const rawRidesCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'rides'),
      where('status', '==', 'scheduled')
    );
  }, [firestore]);

  const { data: rawRides, isLoading, error } = useCollection<Ride>(rawRidesCollection);

  // URL Search Parameters
  const fromFilter = searchParams.get('from')?.toLowerCase().trim() || '';
  const toFilter = searchParams.get('to')?.toLowerCase().trim() || '';
  const dateParam = searchParams.get('date');

  const hasActiveFilters = !!(fromFilter || toFilter || dateParam);

  const rides = rawRides?.filter(ride => {
    if (!ride.departureTime) return false;
    
    // Only filter if search is active
    if (!hasActiveFilters) return false;

    // 1. Filter by expiry
    if (now) {
      const departure = new Date(ride.departureTime);
      const gracePeriod = 30 * 60 * 1000; 
      if (departure.getTime() + gracePeriod < now.getTime()) return false;
    }

    // 2. Route Filtering
    const rideStart = ride.startLocation.toLowerCase().trim();
    const rideEnd = ride.endLocation.toLowerCase().trim();

    if (fromFilter && !rideStart.includes(fromFilter)) return false;
    if (toFilter && !rideEnd.includes(toFilter)) return false;
    
    // 3. Date Filtering
    if (dateParam) {
      try {
        const departureDate = new Date(ride.departureTime);
        const filterDate = new Date(dateParam);
        
        const isSameDay = 
          departureDate.getFullYear() === filterDate.getFullYear() &&
          departureDate.getMonth() === filterDate.getMonth() &&
          departureDate.getDate() === filterDate.getDate();
          
        if (!isSameDay) return false;
      } catch (e) {}
    }

    // 4. Capacity Filter
    if ((ride.availableSeats || 0) <= 0) return false;

    return true;
  }).sort((a, b) => new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime());

  if (!isClient || isLoading || !now) {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[400px] w-full rounded-lg" />
            ))}
        </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="border-2">
        <AlertCircle className="h-5 w-5" />
        <AlertTitle className="font-black text-xs uppercase tracking-widest">Sync Error</AlertTitle>
        <AlertDescription className="text-sm font-medium">
          Unable to fetch active journeys. Check your internet connection.
        </AlertDescription>
      </Alert>
    );
  }

  // If no search has been performed, show a placeholder
  if (!hasActiveFilters) {
    return (
      <div className="col-span-full py-24 text-center bg-muted/20 rounded-xl border-2 border-dashed">
          <div className="max-w-xs mx-auto space-y-4">
              <div className="p-4 bg-primary/10 rounded-full w-fit mx-auto">
                <Search className="h-10 w-10 text-primary" />
              </div>
              <div>
                <p className="text-xl font-black font-headline tracking-tight uppercase">
                  Find Your Journey
                </p>
                <p className="text-sm text-muted-foreground font-medium mt-1">
                  Enter your route and travel date to discover verified rides with real-world fuel diagnostics.
                </p>
              </div>
          </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {rides && rides.length > 0 ? (
        rides.map((ride) => (
          <RideCard key={ride.id} ride={ride} />
        ))
      ) : (
        <div className="col-span-full py-24 text-center bg-muted/30 rounded-xl border-2 border-dashed">
            <div className="max-w-xs mx-auto space-y-4">
                <div className="p-4 bg-primary/10 rounded-full w-fit mx-auto">
                  <SearchX className="h-10 w-10 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-black font-headline tracking-tight uppercase">
                    No Matches Found
                  </p>
                  <p className="text-sm text-muted-foreground font-medium mt-1">
                    Try adjusting your search or travel date to see other available journeys.
                  </p>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}