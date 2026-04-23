
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useDoc, useFirestore, useUser, useMemoFirebase, errorEmitter, FirestorePermissionError, updateDocumentNonBlocking } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Ride, UserProfile } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { IndianRupee, Users, Clock, Phone, MapPin, Loader2, ShieldCheck, Lock, Calculator, TrendingDown, XCircle, AlertTriangle, Zap, Droplets, Sparkles } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

export default function RideSummaryPage() {
  const { rideId } = useParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [driverProfile, setDriverProfile] = useState<UserProfile | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const rideDocRef = useMemoFirebase(() => {
    if (!firestore || !rideId) return null;
    return doc(firestore, 'rides', rideId as string);
  }, [firestore, rideId]);

  const { data: ride, isLoading } = useDoc<Ride>(rideDocRef);

  useEffect(() => {
    if (ride && firestore && user) {
      const driverDocRef = doc(firestore, 'users', ride.driverId);
      getDoc(driverDocRef)
        .then(snap => {
          if (snap.exists()) setDriverProfile(snap.data() as UserProfile);
        })
        .catch(async () => {
          const permissionError = new FirestorePermissionError({
            path: driverDocRef.path,
            operation: 'get',
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    }
  }, [ride, firestore, user]);

  const handleCancelBooking = () => {
    if (!ride || !user || !rideDocRef) return;
    
    setIsCancelling(true);
    try {
      const updatedMembers = { ...ride.members };
      delete updatedMembers[user.uid];
      
      const updatedSeats = (ride.availableSeats || 0) + 1;

      updateDocumentNonBlocking(rideDocRef, {
        members: updatedMembers,
        availableSeats: updatedSeats
      });

      toast({
        title: 'Booking Cancelled',
        description: 'Your seat has been released for others.',
      });
      
      router.push('/history');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Cancellation Error',
        description: 'Unable to cancel booking at this time.',
      });
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) return <div className="container py-24 text-center"><Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" /></div>;
  if (!ride) return <div className="container py-24 text-center font-black uppercase text-destructive">Journey record not found.</div>;

  const isMember = user && ride.members && !!ride.members[user.uid];
  const isPassenger = user && ride.members && ride.members[user.uid] === 'passenger';
  const totalCost = ride.totalCost || 0;
  const fuelCost = ride.fuelCost || 0;
  const departureTimeStr = ride.departureTime ? ride.departureTime : new Date().toISOString();
  const departureDate = new Date(departureTimeStr);
  
  // FAIR-SHARE LOGIC: Split among actual confirmed participants
  const occupantsCount = Object.keys(ride.members || {}).length;
  const individualSplit = Math.round(totalCost / (occupantsCount || 1));
  const isCompleted = ride.status === 'completed';
  const isScheduled = ride.status === 'scheduled';

  return (
    <div className="container py-16 max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black font-headline tracking-tighter uppercase leading-none">Journey Details</h1>
        <p className="text-muted-foreground text-lg font-medium">{ride.startLocation} <span className="text-primary font-black mx-1">→</span> {ride.endLocation}</p>
        <div className="flex items-center justify-center gap-4">
          <Badge className="bg-primary font-black uppercase tracking-widest text-xs px-4 py-1">
            {ride.status.toUpperCase()}
          </Badge>
          <span className="text-xs font-black text-muted-foreground uppercase flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" /> {format(departureDate, 'MMM d, hh:mm a')}
          </span>
        </div>
      </div>

      <div className="grid gap-12 md:grid-cols-2">
        <div className="space-y-8">
          <Card className="border-t-8 border-t-primary shadow-2xl overflow-hidden rounded-3xl">
            <CardHeader className="bg-muted/10 border-b p-8">
              <CardTitle className="text-2xl font-black uppercase tracking-tight">Fair-Share Split</CardTitle>
            </CardHeader>
            <CardContent className="space-y-10 p-8">
              {ride.aiInsight && (
                <div className="p-6 bg-primary/5 rounded-2xl border-2 border-dashed border-primary/20 space-y-3">
                   <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary">
                      <Sparkles className="h-4 w-4" /> AI Trip Intelligence
                   </div>
                   <p className="text-xs font-medium italic leading-relaxed text-muted-foreground">{ride.aiInsight}</p>
                </div>
              )}

              {isCompleted ? (
                <div className="space-y-6">
                  <div className="p-8 bg-green-50 rounded-2xl border-2 border-green-200 text-center space-y-2 relative overflow-hidden">
                     <TrendingDown className="absolute -right-4 -bottom-4 h-24 w-24 text-green-100 opacity-50" />
                     <p className="text-[10px] font-black uppercase text-green-700 tracking-widest relative z-10">Your Individual Share</p>
                     <div className="text-6xl font-black text-green-700 flex items-center justify-center tracking-tighter relative z-10">
                        <IndianRupee className="h-10 w-10" /> {individualSplit}
                     </div>
                     <p className="text-[11px] font-bold text-green-600 leading-tight relative z-10 mt-2">
                        This split is based on {occupantsCount} actual occupants (Driver + Joined Riders).
                     </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 text-center">
                   <div className="space-y-2">
                     <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                       Predicted Fuel Total
                     </span>
                     <span className="text-6xl font-black text-foreground flex items-center justify-center tracking-tighter leading-none">
                       <IndianRupee className="h-10 w-10 text-primary" /> {fuelCost}
                     </span>
                   </div>
                   <p className="text-[11px] font-bold text-accent leading-tight mt-4">
                     Any actual toll charges incurred during the trip will be shared equally among all occupants at the destination.
                   </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 pt-4">
                  <div className="p-5 bg-muted/40 rounded-2xl border border-dashed flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Efficiency</p>
                      <p className="text-lg font-black">{ride.mileage} km/l</p>
                    </div>
                    <Badge variant="outline" className="bg-white font-black text-[10px] uppercase gap-1.5 px-3 py-1">
                      {ride.fuelType === 'electric' ? <Zap className="h-3 w-3" /> : <Droplets className="h-3 w-3" />}
                      {ride.fuelType?.toUpperCase() || 'PETROL'}
                    </Badge>
                  </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          {isMember ? (
            <Card className="border-4 border-primary shadow-2xl bg-white rounded-3xl overflow-hidden">
              <CardHeader className="bg-primary p-8 text-primary-foreground">
                <CardTitle className="text-2xl font-black flex items-center gap-3 uppercase tracking-tight">
                  <Phone className="h-6 w-6" /> Coordination
                </CardTitle>
                <CardDescription className="text-primary-foreground/80 font-black uppercase text-[10px] tracking-widest">Contact the driver</CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="p-8 bg-muted/40 rounded-2xl border-2 border-primary/10 text-center">
                  <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-2">Driver</p>
                  <p className="text-3xl font-black tracking-tight">{ride.driverFirstName} {ride.driverLastName}</p>
                  <Separator className="my-8 bg-primary/10" />
                  <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-2">Mobile Number</p>
                  <p className="text-5xl font-black text-primary tracking-tighter leading-none">{driverProfile?.phoneNumber || 'Not Provided'}</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-4 border-dashed bg-muted/20 p-12 text-center rounded-3xl space-y-4">
              <Lock className="h-12 w-12 text-muted-foreground/40 mx-auto" />
              <div>
                <p className="font-black uppercase text-lg tracking-tight">Contact Information Hidden</p>
                <p className="text-sm text-muted-foreground">Join this journey to see the driver's phone number and coordinate your pickup.</p>
              </div>
            </Card>
          )}

          <div className="bg-muted p-8 rounded-3xl border-2 text-center space-y-2">
              <Users className="h-8 w-8 text-muted-foreground mx-auto" />
              <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Journey Occupancy</p>
              <p className="text-xl font-black uppercase">{occupantsCount} Members Joined</p>
          </div>
        </div>
      </div>
    </div>
  );
}
