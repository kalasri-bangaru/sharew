'use client';

import { useParams } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Ride } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, ShieldCheck, Loader2, Route, IndianRupee, Navigation, Info, Users, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';

export default function TrackRidePage() {
  const { rideId } = useParams();
  const firestore = useFirestore();

  const rideDocRef = useMemoFirebase(() => {
    if (!firestore || !rideId) return null;
    return doc(firestore, 'rides', rideId as string);
  }, [firestore, rideId]);

  const { data: ride, isLoading } = useDoc<Ride>(rideDocRef);

  if (isLoading) return <div className="container py-12 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  if (!ride) return <div className="container py-12 text-center font-bold">Trip session not found.</div>;

  const status = ride.status || 'scheduled';
  const totalOccupants = Object.keys(ride.members || {}).length;
  const totalCost = Number(ride.totalCost || 0);
  const overhead = Number(ride.overheadCost || 0);

  return (
    <div className="container py-12 max-w-5xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl font-black font-headline tracking-tighter">Live Trip Intel</h1>
        <p className="text-muted-foreground font-medium mt-1">Journey: {ride.startLocation} to {ride.endLocation}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-lg border-2">
            <CardHeader className="bg-muted/30">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Navigation className="h-5 w-5 text-primary" /> Route Diagnostics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8 pt-6">
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-primary/10 p-2 rounded-full mt-1">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Boarding Point</p>
                    <p className="text-lg font-bold">{ride.startLocation}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-accent/10 p-2 rounded-full mt-1">
                    <MapPin className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Final Destination</p>
                    <p className="text-lg font-bold">{ride.endLocation}</p>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t grid grid-cols-2 gap-8">
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-wider">Road Distance</p>
                  <p className="text-2xl font-black flex items-center gap-1.5 text-primary">
                    <Route className="h-6 w-6" /> {ride.distance} km
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-wider">Journey Status</p>
                  <div className="flex items-center h-8">
                    <Badge variant={status === 'active' ? 'default' : 'secondary'} className={status === 'active' ? 'bg-green-600 font-black' : 'font-black'}>
                      {status.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Alert className="bg-primary/5 border-primary/10">
              <Info className="h-4 w-4 text-primary" />
              <AlertTitle className="font-bold">Transparent Cost Basis</AlertTitle>
              <AlertDescription className="text-xs font-medium">
                Costs include AI-verified fuel consumption. Actual toll charges will be added by the driver at the destination.
              </AlertDescription>
           </Alert>
        </div>

        <div className="space-y-6">
           <Card className="border-t-8 border-t-primary shadow-xl">
              <CardHeader>
                 <CardTitle className="text-xl">Financial Snapshot (₹)</CardTitle>
                 <CardDescription className="text-[10px] font-black uppercase tracking-widest">Trip Expenditure</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                 <div className="bg-primary/5 p-6 rounded-xl text-center border-2 border-primary/10">
                    <p className="text-xs text-primary uppercase font-black mb-1">Total Journey Expenditure</p>
                    <p className="text-5xl font-black text-primary flex items-center justify-center tracking-tighter">
                      <IndianRupee className="h-8 w-8" />
                      {totalCost}
                    </p>
                    {status !== 'completed' && (
                      <div className="flex items-center justify-center gap-1 mt-3 px-2 py-1 bg-accent/10 rounded-full">
                         <AlertCircle className="h-3 w-3 text-accent" />
                         <span className="text-[8px] font-black text-accent uppercase">Actual Tolls to be added</span>
                      </div>
                    )}
                    {overhead > 0 && (
                      <p className="text-[9px] font-bold text-muted-foreground uppercase mt-2">Includes ₹{overhead} Final Tolls</p>
                    )}
                 </div>
                 
                 <Separator className="bg-primary/5" />

                 <div className="space-y-3 font-bold">
                    <div className="flex justify-between text-xs text-muted-foreground uppercase tracking-tighter">
                        <span>Current Occupants</span>
                        <span className="text-foreground flex items-center gap-1"><Users className="h-3 w-3" /> {totalOccupants} Members</span>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground uppercase tracking-tighter">
                        <span>Vehicle Efficiency</span>
                        <span className="text-foreground italic">{ride.mileage} km/l</span>
                    </div>
                 </div>
              </CardContent>
           </Card>

           <div className="bg-muted p-4 rounded-lg border-2 border-dashed flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-green-600 shrink-0" />
              <p className="text-[10px] font-bold text-muted-foreground leading-tight">
                Verified fuel + toll calculation applied to this journey.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}
