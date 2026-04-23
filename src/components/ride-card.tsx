
'use client';

import type { Ride } from '@/lib/types';
import { format } from 'date-fns';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { MapPin, Clock, Users, IndianRupee, ShieldCheck, Loader2, Zap, Droplets, Sparkles } from 'lucide-react';
import { Separator } from './ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function RideCard({ ride }: { ride: Ride }) {
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [isJoining, setIsJoining] = useState(false);

  const departureDate = ride.departureTime ? new Date(ride.departureTime) : new Date();
  const isAlreadyMember = user && ride.members && !!ride.members[user.uid];
  const isDriver = user && user.uid === ride.driverId;

  const handleJoin = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    if (isDriver) {
      toast({
        variant: 'destructive',
        title: 'Action Denied',
        description: 'You are the driver of this journey.',
      });
      return;
    }

    if (isAlreadyMember) {
      toast({
        title: 'Already Joined',
        description: 'You are already a member of this journey.',
      });
      return;
    }

    setIsJoining(true);
    try {
      if (!firestore) return;
      
      const rideRef = doc(firestore, 'rides', ride.id);
      const updatedMembers = { ...ride.members, [user.uid]: 'passenger' };
      const updatedSeats = Math.max(0, (ride.availableSeats || 0) - 1);

      updateDocumentNonBlocking(rideRef, {
        members: updatedMembers,
        availableSeats: updatedSeats
      });

      toast({
        title: 'Journey Joined!',
        description: `Your spot is secured. Coordinate with the driver.`,
      });
      
      setTimeout(() => router.push('/history'), 1500);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Booking Error',
        description: 'Unable to join journey at this time.',
      });
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-xl border-2 hover:border-primary/40 bg-card group">
      <CardHeader className="p-4 bg-muted/30 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border-2 border-primary/20">
              <AvatarFallback className="bg-primary/5 text-primary text-xs font-black uppercase">
                {ride.driverFirstName?.charAt(0)}{ride.driverLastName?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-black leading-none">{ride.driverFirstName} {ride.driverLastName}</p>
              <div className="flex items-center gap-1 mt-1">
                <ShieldCheck className="w-3 h-3 text-primary" />
                <span className="text-[9px] text-muted-foreground font-black uppercase tracking-widest">Verified Driver</span>
              </div>
            </div>
          </div>
          <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-primary/20 bg-primary/5 flex items-center gap-1">
            {ride.fuelType === 'electric' ? <Zap className="h-2.5 w-2.5" /> : <Droplets className="h-2.5 w-2.5" />}
            {ride.fuelType?.toUpperCase() || 'PETROL'}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 p-0 space-y-0">
        <div className="p-5 bg-gradient-to-br from-primary/5 to-transparent border-b">
           <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-[10px] text-primary font-black uppercase tracking-widest flex items-center gap-1">
                  <IndianRupee className="h-3 w-3 fill-current" /> Predicted Fuel Total
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="font-black text-4xl text-primary tracking-tighter">₹{ride.fuelCost}</span>
                </div>
              </div>
           </div>
           
           <div className="mt-4">
              <p className="text-[11px] font-bold text-accent leading-tight">
                Any actual toll charges incurred during the trip will be shared equally among all occupants at the destination.
              </p>
           </div>
        </div>

        {ride.aiInsight && (
          <div className="px-5 py-4 bg-primary/5 border-b">
            <div className="flex items-start gap-2">
              <Sparkles className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-[8px] font-black uppercase text-primary tracking-widest mb-0.5">Gemini AI Route Insight</p>
                <p className="text-[11px] font-medium leading-relaxed italic text-muted-foreground">{ride.aiInsight}</p>
              </div>
            </div>
          </div>
        )}

        <div className="p-5 space-y-5">
          <div className="space-y-4">
             <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-[8px] font-black text-muted-foreground uppercase">Boarding</p>
                  <p className="text-sm font-bold">{ride.startLocation}</p>
                </div>
             </div>
             <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <div>
                  <p className="text-[8px] font-black text-muted-foreground uppercase">Destination</p>
                  <p className="text-sm font-bold">{ride.endLocation}</p>
                </div>
             </div>
          </div>

          <Separator className="bg-primary/5" />
          
          <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-1.5 bg-muted/60 px-2.5 py-2 rounded border shadow-inner">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-[11px] font-black uppercase tracking-tight text-foreground">
                  {ride.departureTime ? format(departureDate, 'MMM d, hh:mm a') : 'TBD'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-primary font-black text-[10px] uppercase tracking-widest">
                <Users className="w-3.5 h-3.5" />
                <span>{ride.availableSeats} SEATS OPEN</span>
              </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 bg-muted/30 border-t">
        <Button 
          className="w-full font-black uppercase text-xs tracking-widest h-12 shadow-lg shadow-primary/20 rounded-full" 
          onClick={handleJoin}
          disabled={isJoining || isAlreadyMember}
        >
          {isJoining ? <Loader2 className="animate-spin h-5 w-5" /> : (isAlreadyMember ? 'Joined Successfully' : 'Join Journey')}
        </Button>
      </CardFooter>
    </Card>
  );
}
