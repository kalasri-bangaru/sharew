
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useDoc, useFirestore, useUser, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Ride } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, CheckCircle2, AlertTriangle, Loader2, Route, IndianRupee, Play, Users, Fuel } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

export default function ManageRidePage() {
  const { rideId } = useParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = useState(false);

  const rideDocRef = useMemoFirebase(() => {
    if (!firestore || !rideId) return null;
    return doc(firestore, 'rides', rideId as string);
  }, [firestore, rideId]);

  const { data: ride, isLoading } = useDoc<Ride>(rideDocRef);

  const handleStartTrip = () => {
    if (!rideDocRef) return;
    setIsUpdating(true);
    updateDocumentNonBlocking(rideDocRef, { status: 'active' });
    toast({
      title: 'Trip Started',
      description: 'The journey is now live.',
    });
    setIsUpdating(false);
  };

  const handleCompleteTrip = () => {
    if (!rideDocRef || !ride) return;
    setIsUpdating(true);

    const actualOccupants = Object.keys(ride.members || {}).length;
    const totalCost = Number(ride.totalCost || 0);

    const confirmedBy: { [key: string]: boolean } = {};
    Object.keys(ride.members || {}).forEach(id => {
      confirmedBy[id] = id === ride.driverId;
    });

    const settlement = {
      totalCost: totalCost,
      actualOccupants: actualOccupants,
      confirmedBy
    };

    updateDocumentNonBlocking(rideDocRef, { 
      status: 'completed',
      settlement: settlement
    });

    toast({
      title: 'Trip Finalized',
      description: `Total trip expenditure of ₹${totalCost} verified.`,
    });
    
    router.push(`/ride-summary/${ride.id}`);
  };

  if (isLoading) return <div className="container py-12 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  if (!ride) return <div className="container py-12 text-center font-bold">Ride not found.</div>;

  const isDriver = user?.uid === ride.driverId;
  const status = ride.status || 'scheduled';
  const actualOccupants = Object.keys(ride.members || {}).length;

  if (!isDriver) {
    return (
      <div className="container py-12 text-center max-w-md mx-auto">
        <AlertTriangle className="mx-auto h-16 w-16 text-destructive mb-4" />
        <h1 className="text-2xl font-black">Access Denied</h1>
        <p className="text-muted-foreground mt-2">Only the driver can manage trip status and fuel monitoring.</p>
        <Button className="mt-6 w-full" variant="outline" onClick={() => router.push('/')}>Return Home</Button>
      </div>
    );
  }

  return (
    <div className="container py-12 max-w-4xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-black font-headline tracking-tight">{ride.startLocation} <span className="text-primary">→</span> {ride.endLocation}</h1>
          <div className="flex items-center gap-3 mt-3">
            <Badge variant={status === 'active' ? 'default' : 'secondary'} className={status === 'active' ? 'bg-green-600 font-black' : 'font-black'}>
              {status.toUpperCase()}
            </Badge>
            <span className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-1">
              <Route className="h-3 w-3" /> {ride.distance} km Journey
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          {status === 'scheduled' && (
            <Button onClick={handleStartTrip} disabled={isUpdating} className="font-black h-12 shadow-lg shadow-primary/20 uppercase text-xs tracking-widest">
              <Play className="mr-2 h-4 w-4 fill-current" /> Start Live Trip
            </Button>
          )}
          {status === 'active' && (
            <Button variant="default" onClick={handleCompleteTrip} disabled={isUpdating} className="font-black h-12 bg-green-600 hover:bg-green-700 uppercase text-xs tracking-widest">
              <CheckCircle2 className="mr-2 h-4 w-4" /> Finalize Fuel Expenditure
            </Button>
          )}
          {(status === 'completed' || status === 'settled') && (
            <Button variant="outline" className="font-black border-primary text-primary h-12 uppercase text-xs tracking-widest" asChild>
              <a href={`/ride-summary/${ride.id}`}>View Final Summary</a>
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm border-2">
          <CardHeader>
            <CardTitle className="text-lg">Trip Logistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="text-[10px] font-black uppercase text-muted-foreground">Boarding</p>
                <p className="text-sm font-bold">{ride.startLocation}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-accent shrink-0" />
              <div>
                <p className="text-[10px] font-black uppercase text-muted-foreground">Drop-off</p>
                <p className="text-sm font-bold">{ride.endLocation}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-primary/5 border-2 border-primary/20 shadow-md">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <IndianRupee className="h-5 w-5 text-primary" /> Total Trip Cost
              </CardTitle>
              <CardDescription className="text-xs font-medium">Verified fuel expenditure based on AI diagnostics.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
               <div className="flex flex-col gap-2">
                  <span className="text-muted-foreground uppercase text-[10px] font-black tracking-widest">Total Journey Fuel</span>
                  <span className="text-5xl font-black text-primary flex items-center tracking-tighter">
                    <IndianRupee className="h-8 w-8" /> {ride.totalCost}
                  </span>
               </div>
               <Separator className="bg-primary/10 mt-4" />
               <div className="bg-white/50 p-4 rounded-md border border-primary/5 mt-2 flex justify-between items-center">
                  <div className="space-y-0.5">
                    <p className="text-[9px] font-black text-muted-foreground uppercase">Efficiency</p>
                    <p className="text-xs font-bold flex items-center gap-1.5"><Fuel className="h-3 w-3" /> {ride.mileage} km/l</p>
                  </div>
                  <div className="space-y-0.5 text-right">
                    <p className="text-[9px] font-black text-muted-foreground uppercase">Members</p>
                    <p className="text-xs font-bold flex items-center justify-end gap-1.5"><Users className="h-3 w-3" /> {actualOccupants}</p>
                  </div>
               </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
