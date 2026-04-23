
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { MapPin, Calendar as CalendarIcon, Users, Loader2, IndianRupee, Fuel, Route, Droplets, Sparkles, AlertCircle, ShieldAlert } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, doc, getDoc } from 'firebase/firestore';
import { UserProfile, Ride } from '@/lib/types';
import { getDistanceEstimate, getFuelCostPrediction } from '@/lib/actions';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';

const formSchema = z.object({
  startLocation: z.string().min(2, 'Starting point is required.'),
  endLocation: z.string().min(2, 'Destination is required.'),
  departureTime: z.string().min(1, 'Departure time is required.'),
  availableSeats: z.coerce.number().min(1, 'At least 1 seat required.'),
  mileage: z.coerce.number().min(1, 'Vehicle mileage is required.'),
});

type DiagnosticResult = {
  distance: number;
  fuelNeeded: number;
  fuelCost: number;
  totalCost: number;
  explanation: string;
  aiInsight?: string;
};

export default function PostRidePage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEstimating, setIsEstimating] = useState(false);
  const [diagnostics, setDiagnostics] = useState<DiagnosticResult | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      startLocation: '',
      endLocation: '',
      departureTime: '',
      availableSeats: 3,
      mileage: 15,
    },
  });

  const watchedStart = form.watch('startLocation');
  const watchedEnd = form.watch('endLocation');
  const watchedMileage = form.watch('mileage');

  useEffect(() => {
    if (user && firestore) {
      getDoc(doc(firestore, 'users', user.uid)).then(snap => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        }
        setIsProfileLoading(false);
      });
    } else if (!isUserLoading && !user) {
        setIsProfileLoading(false);
    }
  }, [user, firestore, isUserLoading]);

  useEffect(() => {
    const triggerDiagnostics = async () => {
      if (watchedStart && watchedStart.length > 2 && watchedEnd && watchedEnd.length > 2) {
        setIsEstimating(true);
        try {
          const distResult = await getDistanceEstimate(watchedStart, watchedEnd);
          if (distResult.success && distResult.distance) {
            const fuelResult = await getFuelCostPrediction({
              distanceKm: distResult.distance,
              fuelType: userProfile?.car?.fuelType || 'petrol',
              mileage: watchedMileage || 15,
              passengerCount: 1,
              overheadCost: 0,
            });

            if (fuelResult.success) {
              setDiagnostics({
                distance: distResult.distance,
                fuelNeeded: fuelResult.fuelNeeded!,
                fuelCost: fuelResult.fuelCost!,
                totalCost: fuelResult.totalCost!,
                explanation: fuelResult.explanation!,
                aiInsight: distResult.aiInsight
              });
            }
          }
        } catch (error) {
          console.error('Diagnostic error:', error);
        } finally {
          setIsEstimating(false);
        }
      } else {
        setDiagnostics(null);
      }
    };

    const timer = setTimeout(triggerDiagnostics, 1500);
    return () => clearTimeout(timer);
  }, [watchedStart, watchedEnd, watchedMileage, userProfile]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !firestore || isSubmitting) return;
    
    if (!diagnostics) {
      toast({ 
        variant: 'destructive', 
        title: 'Verification Pending', 
        description: 'Please wait for road diagnostics to verify the distance before publishing.' 
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const carName = userProfile?.car ? `${userProfile.car.make} ${userProfile.car.model}` : 'Verified Vehicle';

      const rideData: Omit<Ride, 'id'> = {
        driverId: user.uid,
        driverFirstName: userProfile?.firstName || 'Verified',
        driverLastName: userProfile?.lastName || 'Driver',
        carName: carName,
        startLocation: values.startLocation,
        endLocation: values.endLocation,
        departureTime: values.departureTime,
        availableSeats: values.availableSeats,
        mileage: values.mileage,
        status: 'scheduled',
        distance: diagnostics.distance,
        fuelCost: diagnostics.fuelCost,
        totalCost: diagnostics.fuelCost,
        overheadCost: 0,
        fuelType: userProfile?.car?.fuelType || 'petrol',
        members: { [user.uid]: 'driver' },
        createdAt: new Date().toISOString(),
        aiInsight: diagnostics.aiInsight
      };

      const ridesRef = collection(firestore, 'rides');
      addDocumentNonBlocking(ridesRef, rideData);

      toast({
        title: 'Journey Published',
        description: `Your ride from ${values.startLocation} to ${values.endLocation} is now live.`,
      });
      
      router.push('/driver/dashboard');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Publish Error',
        description: 'Unable to publish journey. Please check your connection.',
      });
      setIsSubmitting(false);
    }
  }

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="container py-24 flex justify-center">
        <Loader2 className="animate-spin h-12 w-12 text-primary" />
      </div>
    );
  }

  if (!user || userProfile?.role !== 'driver') {
    return (
      <div className="container py-24 text-center max-w-md mx-auto space-y-6">
        <ShieldAlert className="h-16 w-16 text-destructive mx-auto" />
        <h2 className="text-3xl font-black uppercase tracking-tighter">Access Denied</h2>
        <p className="text-muted-foreground">Only registered Drivers can offer journeys on ShareWheels.</p>
        <Button asChild className="w-full h-12 rounded-full font-black uppercase text-xs tracking-widest">
            <Link href="/">Return Home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-12 max-w-5xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black font-headline tracking-tighter uppercase leading-none">Offer a Journey</h1>
        <p className="text-muted-foreground font-medium text-lg">Precise road diagnostics for 100% fair cost splitting.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <Card className="lg:col-span-2 border-t-8 border-t-primary shadow-2xl rounded-3xl overflow-hidden">
          <CardHeader className="bg-muted/10 border-b p-8">
            <CardTitle className="text-2xl font-black uppercase tracking-tight">Trip Logistics</CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <FormField
                    control={form.control}
                    name="startLocation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-black text-[10px] uppercase text-muted-foreground tracking-widest">Boarding point</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                            <Input placeholder="e.g. Kukatpally, Hyderabad" className="pl-10 font-bold h-14 rounded-xl border-2" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="endLocation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-black text-[10px] uppercase text-muted-foreground tracking-widest">Destination</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-accent" />
                            <Input placeholder="e.g. Madhapur, Hyderabad" className="pl-10 font-bold h-14 rounded-xl border-2" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <FormField
                    control={form.control}
                    name="mileage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-black text-[10px] uppercase text-muted-foreground tracking-widest">Vehicle Mileage (km/l)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Fuel className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                            <Input type="number" className="pl-10 font-bold h-14 rounded-xl border-2" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="availableSeats"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-black text-[10px] uppercase text-muted-foreground tracking-widest">Available Seats</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                            <Input type="number" className="pl-10 font-bold h-14 rounded-xl border-2" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="departureTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-black text-[10px] uppercase text-muted-foreground tracking-widest">Departure Time</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                          <Input type="datetime-local" className="pl-10 font-bold h-14 rounded-xl border-2" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="p-6 bg-muted/20 border-2 border-dashed rounded-3xl">
                   <p className="text-[11px] font-bold text-muted-foreground leading-relaxed">
                     <span className="text-primary font-black uppercase text-[9px] block mb-1">Fair-Share Disclosure</span>
                     The total trip expenditure (Fuel + Actual Tolls) will be split equally among only the people who actually join the journey. Tolls are entered at the destination.
                   </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-16 text-lg font-black uppercase tracking-widest shadow-2xl shadow-primary/30 rounded-full" 
                  disabled={isSubmitting || !diagnostics}
                >
                  {isSubmitting ? (
                    <><Loader2 className="animate-spin h-5 w-5 mr-3" /> Publishing Journey...</>
                  ) : (
                    'Publish Journey'
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <aside className="space-y-6 sticky top-24">
           <Card className="border-4 border-dashed bg-muted/20 overflow-hidden rounded-3xl transition-all">
              <CardHeader className="p-6 border-b bg-white/50">
                 <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                       <Sparkles className="h-4 w-4 text-primary animate-pulse" /> AI Road Diagnostics
                    </CardTitle>
                    {isEstimating && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                 </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                 <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-1">
                      <Route className="h-4 w-4 text-primary" /> Road Distance
                    </p>
                    <div className={cn("text-3xl font-black tracking-tighter transition-all", diagnostics ? "text-primary" : "text-primary/20")}>
                      {diagnostics ? `${diagnostics.distance} km` : '-- km'}
                    </div>
                 </div>

                 {diagnostics?.aiInsight && (
                   <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
                      <p className="text-[8px] font-black uppercase text-primary tracking-widest mb-1">Gemini AI Insight</p>
                      <p className="text-[11px] font-medium leading-relaxed italic">{diagnostics.aiInsight}</p>
                   </div>
                 )}

                 <Separator className="bg-primary/10" />

                 <div className="p-5 bg-primary/5 rounded-2xl border-2 border-primary/10 text-center">
                    <p className="text-[10px] font-black uppercase text-primary tracking-widest mb-1">Total Predicted Baseline</p>
                    <div className={cn("text-5xl font-black flex items-center justify-center tracking-tighter transition-all", diagnostics ? "text-primary" : "text-primary/20")}>
                       <IndianRupee className="h-8 w-8" /> {diagnostics ? diagnostics.fuelCost : '--'}
                    </div>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase mt-2 leading-tight">
                       Cost based strictly on vehicle efficiency and highway network diagnostics.
                    </p>
                 </div>
              </CardContent>
           </Card>
        </aside>
      </div>
    </div>
  );
}
