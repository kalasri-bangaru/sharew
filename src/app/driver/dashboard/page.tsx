
'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase, errorEmitter, FirestorePermissionError, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, where, doc, deleteDoc, getDoc } from 'firebase/firestore';
import { Ride, UserProfile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2, Loader2, PlusCircle, Car, Route, IndianRupee, Fuel, Users, Droplets, Clock, Phone, CheckCircle2, Receipt, AlertCircle, Calculator } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';

export default function DriverDashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState<string | null>(null);
  const [actualTolls, setActualTolls] = useState<Record<string, string>>({});
  const [memberDetails, setMemberDetails] = useState<Record<string, UserProfile>>({});

  const myRidesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'rides'), where('driverId', '==', user.uid));
  }, [firestore, user]);

  const { data: rides, isLoading } = useCollection<Ride>(myRidesQuery);

  useEffect(() => {
    if (rides && firestore && user) {
      const uids = new Set<string>();
      rides.forEach(ride => {
        Object.keys(ride.members || {}).forEach(uid => {
          if (uid !== user.uid) uids.add(uid);
        });
      });

      uids.forEach(async (uid) => {
        if (!memberDetails[uid]) {
          const userDocRef = doc(firestore, 'users', uid);
          getDoc(userDocRef)
            .then((docSnap) => {
              if (docSnap.exists()) {
                setMemberDetails(prev => ({ ...prev, [uid]: docSnap.data() as UserProfile }));
              }
            })
            .catch(async () => {
              const permissionError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'get',
              });
              errorEmitter.emit('permission-error', permissionError);
            });
        }
      });
    }
  }, [rides, firestore, user, memberDetails]);

  const handleFinalize = (ride: Ride) => {
    if (!firestore || isFinalizing) return;
    
    const tollValue = parseFloat(actualTolls[ride.id] || "0");
    const fuelCost = ride.fuelCost || 0;
    const finalTotal = Math.round(fuelCost + tollValue);
    
    // FAIR-SHARE LOGIC: Calculate split among actual occupants (Driver + Joined Riders)
    const occupantsCount = Object.keys(ride.members || {}).length;
    const splitAmount = Math.round(finalTotal / (occupantsCount || 1));
    
    setIsFinalizing(ride.id);
    
    const rideRef = doc(firestore, 'rides', ride.id);
    updateDocumentNonBlocking(rideRef, { 
      status: 'completed',
      overheadCost: tollValue,
      totalCost: finalTotal
    });
    
    toast({
      title: 'Journey Finalized',
      description: `Total: ₹${finalTotal}. Split among ${occupantsCount} actual occupants: ₹${splitAmount} each.`,
    });
    setIsFinalizing(null);
  };

  const handleDeleteAll = async () => {
    if (!rides || !firestore || isDeleting) return;
    setIsDeleting(true);
    try {
      for (const ride of rides) {
        const rideRef = doc(firestore, 'rides', ride.id);
        await deleteDoc(rideRef).catch(async () => {
          const permissionError = new FirestorePermissionError({
            path: rideRef.path,
            operation: 'delete',
          });
          errorEmitter.emit('permission-error', permissionError);
        });
      }
      toast({ title: 'Dashboard Cleared', description: `Removed all journey logs.` });
    } catch (error: any) {
    } finally {
      setIsDeleting(false);
    }
  };

  if (isUserLoading || isLoading) {
    return (
      <div className="container py-24 flex justify-center">
        <Loader2 className="animate-spin text-primary h-12 w-12" />
      </div>
    );
  }

  if (!user) return <div className="container py-24 text-center font-black text-destructive uppercase tracking-widest">Authentication Required</div>;

  return (
    <div className="container py-12 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-5xl font-black font-headline tracking-tighter text-foreground uppercase">Driver Hub</h1>
          <p className="text-muted-foreground font-medium mt-1">Monitoring real-world trip expenditure and fuel diagnostics.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Button 
            variant="ghost" 
            onClick={handleDeleteAll} 
            disabled={isDeleting || !rides?.length} 
            className="font-black text-[10px] uppercase tracking-widest text-destructive hover:bg-destructive/5"
          >
            <Trash2 className="mr-2 h-4 w-4" /> Clear History
          </Button>
          <Button asChild className="font-black text-xs uppercase tracking-widest h-12 px-8 shadow-xl shadow-primary/20 rounded-full">
            <Link href="/post-ride">
              <PlusCircle className="mr-2 h-4 w-4" /> Post New Journey
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-8">
        {!rides || rides.length === 0 ? (
          <Card className="border-2 border-dashed bg-muted/20 py-24">
            <CardContent className="flex flex-col items-center text-center space-y-4 pt-6">
              <Car className="h-16 w-16 text-primary opacity-30" />
              <div>
                <p className="font-black text-xl uppercase tracking-tight">No Active Journey Logs</p>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">Offer a ride to begin tracking expenditures with AI-verified diagnostics.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          rides.sort((a,b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()).map((ride) => {
              const departureDate = ride.departureTime ? new Date(ride.departureTime) : new Date();
              const occupantsCount = Object.keys(ride.members || {}).length;
              const membersCount = occupantsCount - 1;
              const isCompleted = ride.status === 'completed';
              const individualSplit = Math.round((ride.totalCost || 0) / (occupantsCount || 1));

              return (
                <Card key={ride.id} className="overflow-hidden border-2 hover:border-primary/30 transition-all shadow-lg bg-card group">
                  <CardContent className="p-0">
                    <div className="flex flex-col">
                       <div className="p-8 pb-6 border-b bg-muted/10">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="space-y-2">
                              <div className="flex items-center gap-3">
                                <Badge variant={isCompleted ? 'default' : 'secondary'} className={isCompleted ? 'bg-green-600 font-black uppercase tracking-widest text-[9px]' : 'font-black uppercase tracking-widest text-[9px]'}>
                                  {ride.status.toUpperCase()}
                                </Badge>
                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                   <Clock className="h-3.5 w-3.5" />
                                   {format(departureDate, 'MMM d, hh:mm a')}
                                </div>
                              </div>
                              <h3 className="text-3xl font-black font-headline tracking-tighter text-foreground uppercase">
                                {ride.startLocation} <span className="text-primary mx-2">→</span> {ride.endLocation}
                              </h3>
                            </div>
                            
                            <div className="flex flex-col md:items-end gap-2">
                              <div className="text-right bg-white p-5 rounded-2xl border-2 shadow-inner min-w-[200px]">
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Total Journey Log</p>
                                <p className="text-4xl font-black text-primary flex items-center justify-end tracking-tighter leading-none">
                                  <IndianRupee className="h-5 w-5" /> {ride.totalCost || 0}
                                </p>
                              </div>
                              {isCompleted && (
                                <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-full border border-primary/20">
                                  <Calculator className="h-3.5 w-3.5 text-primary" />
                                  <span className="text-[10px] font-black uppercase tracking-widest">₹{individualSplit} / Person ({occupantsCount} joined)</span>
                                </div>
                              )}
                            </div>
                          </div>
                       </div>

                       <div className="p-8 grid md:grid-cols-2 gap-12">
                          <div className="space-y-6">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                               <Users className="h-4 w-4" /> Participants ({membersCount})
                            </h4>
                            {membersCount > 0 ? (
                              <div className="grid gap-3">
                                {Object.keys(ride.members || {}).map(uid => {
                                  if (uid === user?.uid) return null;
                                  const member = memberDetails[uid];
                                  return (
                                    <div key={uid} className="flex items-center justify-between p-4 bg-muted/40 rounded-xl border border-dashed">
                                       <div className="font-bold text-sm">{member?.firstName} {member?.lastName}</div>
                                       <div className="flex items-center gap-2 text-primary text-xs font-black">
                                          <Phone className="h-4 w-4" /> {member?.phoneNumber || '999-999-9999'}
                                       </div>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <p className="text-xs italic text-muted-foreground bg-muted/20 p-4 rounded-xl border border-dashed text-center">Waiting for riders to join...</p>
                            )}

                            {!isCompleted && (
                              <div className="p-6 bg-primary/5 rounded-3xl border-2 border-primary/20 space-y-4">
                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary">
                                  <AlertCircle className="h-4 w-4" /> Finalize Journey Costs
                                </div>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase text-muted-foreground">Actual Toll Charges (₹)</label>
                                  <div className="flex gap-2">
                                    <div className="relative flex-1">
                                      <Receipt className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                      <Input 
                                        type="number" 
                                        placeholder="Enter FASTag total..." 
                                        className="pl-9 font-bold bg-white h-12"
                                        value={actualTolls[ride.id] || ""}
                                        onChange={(e) => setActualTolls(prev => ({ ...prev, [ride.id]: e.target.value }))}
                                      />
                                    </div>
                                    <Button 
                                      onClick={() => handleFinalize(ride)} 
                                      disabled={isFinalizing === ride.id}
                                      className="bg-green-600 hover:bg-green-700 font-black uppercase text-[10px] px-6 h-12 shadow-md shadow-green-900/10"
                                    >
                                      {isFinalizing === ride.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                                      Finalize
                                    </Button>
                                  </div>
                                  <p className="text-[8px] font-bold text-muted-foreground uppercase leading-tight">
                                    The final expenditure will be split among the {occupantsCount} people who actually occupied the vehicle.
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-4 h-fit">
                              <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10">
                                <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Real Road Dist.</p>
                                <p className="text-md font-black flex items-center gap-2 text-primary">
                                  <Route className="h-5 w-5" /> {ride.distance} km
                                </p>
                              </div>
                              <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10">
                                <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Vehicle Efficiency</p>
                                <p className="text-md font-black flex items-center gap-2 text-primary">
                                  <Fuel className="h-5 w-5" /> {ride.mileage} km/l
                                </p>
                              </div>
                              <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10">
                                <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Fuel Consumption</p>
                                <p className="text-md font-black flex items-center gap-2 text-primary">
                                  <Droplets className="h-5 w-5" /> {(ride.distance / ride.mileage).toFixed(2)} L
                                </p>
                              </div>
                              <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10">
                                <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Fuel Expenditure</p>
                                <p className="text-md font-black flex items-center gap-2 text-primary">
                                  <IndianRupee className="h-5 w-5" /> ₹{ride.fuelCost}
                                </p>
                              </div>
                          </div>
                       </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
        )}
      </div>
    </div>
  );
}
