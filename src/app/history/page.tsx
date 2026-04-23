
'use client';

import { HistoryCard } from '@/components/history-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { Ride } from '@/lib/types';
import { collection, query, where } from 'firebase/firestore';
import { Loader2, Bike, Car } from 'lucide-react';

export default function HistoryPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    // Query for rides where the user was a driver
    const offeredRidesQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, 'rides'), where('driverId', '==', user.uid));
    }, [firestore, user]);

    const { data: offeredRides, isLoading: isLoadingOffered } = useCollection<Ride>(offeredRidesQuery);

    // Filter for passenger rides on client since Firestore map queries for arrays are simpler
    const allRidesQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'rides');
    }, [firestore]);
    
    const { data: allRides, isLoading: isLoadingAll } = useCollection<Ride>(allRidesQuery);
    
    const ridesTaken = user ? allRides?.filter(ride => ride.members && ride.members[user.uid] === 'passenger') : [];
    
    // Sort by most recent
    const sortedOffered = offeredRides?.sort((a,b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
    const sortedTaken = ridesTaken?.sort((a,b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());

  if (isUserLoading || isLoadingOffered || isLoadingAll) {
    return (
      <div className="container py-24 flex justify-center">
        <Loader2 className="animate-spin text-primary h-12 w-12" />
      </div>
    );
  }

  return (
    <div className="container py-12 max-w-4xl">
        <div className="mb-10">
            <h1 className="text-4xl font-black tracking-tighter uppercase font-headline">
                Journey History
            </h1>
            <p className="text-muted-foreground font-medium">Review your past travels and fuel diagnostics.</p>
        </div>

      <Tabs defaultValue="taken" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-14 bg-muted/50 p-1 border-2">
          <TabsTrigger value="taken" className="font-black uppercase text-xs tracking-widest data-[state=active]:bg-white">
            <Bike className="mr-2 h-4 w-4" /> Rides Joined
          </TabsTrigger>
          <TabsTrigger value="offered" className="font-black uppercase text-xs tracking-widest data-[state=active]:bg-white">
            <Car className="mr-2 h-4 w-4" /> Rides Offered
          </TabsTrigger>
        </TabsList>
        <TabsContent value="taken" className="mt-6">
          <Card className="border-2 shadow-sm">
            <CardHeader className="border-b bg-muted/10">
              <CardTitle className="text-lg">Joined Journeys</CardTitle>
              <CardDescription className="text-xs font-bold uppercase">Trips where you were a participant.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
                {sortedTaken && sortedTaken.length > 0 ? (
                    sortedTaken.map(ride => <HistoryCard key={ride.id} ride={{...ride, role: 'passenger'}} />)
                ) : (
                    <div className="py-12 text-center space-y-2">
                        <p className="font-black uppercase text-muted-foreground opacity-30">No rides joined yet.</p>
                    </div>
                )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="offered" className="mt-6">
          <Card className="border-2 shadow-sm">
            <CardHeader className="border-b bg-muted/10">
              <CardTitle className="text-lg">Offered Journeys</CardTitle>
              <CardDescription className="text-xs font-bold uppercase">Trips you hosted as a driver.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
            {sortedOffered && sortedOffered.length > 0 ? (
                sortedOffered.map(ride => <HistoryCard key={ride.id} ride={{...ride, role: 'driver'}} />)
            ) : (
                <div className="py-12 text-center space-y-2">
                    <p className="font-black uppercase text-muted-foreground opacity-30">No rides offered yet.</p>
                </div>
            )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
