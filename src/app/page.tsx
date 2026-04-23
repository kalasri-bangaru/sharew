'use client';

import { Suspense, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useUser, useFirestore } from '@/firebase';
import Link from 'next/link';
import { RideList } from '@/components/ride-list';
import { RideSearchFormClient } from '@/components/ride-search-form-client';
import { Car, Route, IndianRupee, Sparkles, Loader2, ShieldCheck, Phone, Zap, Lock, Search } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { doc, getDoc } from 'firebase/firestore';
import { UserProfile } from '@/lib/types';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  useEffect(() => {
    if (user && firestore) {
      setIsProfileLoading(true);
      getDoc(doc(firestore, 'users', user.uid))
        .then((snap) => {
          if (snap.exists()) {
            setProfile(snap.data() as UserProfile);
          }
        })
        .finally(() => {
          setIsProfileLoading(false);
        });
    } else {
      setProfile(null);
    }
  }, [user, firestore]);

  const scrollToDiscovery = () => {
    const discoverySection = document.getElementById('discovery-section');
    if (discoverySection) {
      discoverySection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-primary/5 py-16 md:py-28 border-b relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Zap className="h-64 w-64 text-primary" />
        </div>
        <div className="container text-center space-y-6 relative z-10">
          <h1 className="text-6xl md:text-8xl font-black font-headline tracking-tighter leading-tight">
            Share the Drive, <br />
            <span className="text-primary italic">Split the Fuel.</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg md:text-xl font-medium">
            The high-trust community for fair-share carpooling. 
            Verified fuel costs calculated using <span className="text-primary font-bold">AI Road Diagnostics</span>.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            {!user ? (
              <>
                <Button asChild size="lg" className="font-black h-14 px-10 text-md shadow-xl shadow-primary/20 rounded-full">
                  <Link href="/signup">Join the Community</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="font-bold h-14 px-10 border-2 rounded-full">
                  <Link href="/login">Login</Link>
                </Button>
              </>
            ) : isProfileLoading ? (
              <Button disabled size="lg" className="font-black h-14 px-10 rounded-full opacity-50">
                <Loader2 className="animate-spin h-5 w-5 mr-2" /> Loading Profile...
              </Button>
            ) : (
              <>
                {profile?.role === 'driver' ? (
                  <Button asChild size="lg" className="font-black h-14 px-10 shadow-xl shadow-primary/20 rounded-full">
                    <Link href="/post-ride">Offer a Journey</Link>
                  </Button>
                ) : (
                  <Button onClick={scrollToDiscovery} size="lg" className="font-black h-14 px-10 shadow-xl shadow-primary/20 rounded-full">
                    <Search className="mr-2 h-5 w-5" /> Explore Journeys
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Trust Protocol Section */}
      <section className="bg-white py-12 border-b">
        <div className="container grid md:grid-cols-3 gap-8">
          <div className="flex gap-4 items-start">
            <div className="bg-primary/10 p-3 rounded-xl">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h4 className="font-black uppercase text-xs tracking-widest mb-1">AI Diagnostics</h4>
              <p className="text-sm text-muted-foreground leading-snug">Predicts actual road distances, not just straight lines, for 100% fair cost sharing.</p>
            </div>
          </div>
          <div className="flex gap-4 items-start">
            <div className="bg-primary/10 p-3 rounded-xl">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h4 className="font-black uppercase text-xs tracking-widest mb-1">Total Transparency</h4>
              <p className="text-sm text-muted-foreground leading-snug">Costs are based strictly on vehicle efficiency and real fuel burnt during the trip.</p>
            </div>
          </div>
          <div className="flex gap-4 items-start">
            <div className="bg-primary/10 p-3 rounded-xl">
              <Phone className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h4 className="font-black uppercase text-xs tracking-widest mb-1">Direct Coordination</h4>
              <p className="text-sm text-muted-foreground leading-snug">Connect directly via phone to agree on meeting points along the AI-verified route.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Discovery Section - Only visible to authenticated users */}
      {isUserLoading ? (
        <section className="container py-20 flex justify-center">
          <Loader2 className="animate-spin text-primary h-12 w-12" />
        </section>
      ) : user ? (
        <section id="discovery-section" className="container py-20 space-y-12 scroll-mt-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-4xl font-black font-headline tracking-tight uppercase">Upcoming Journeys</h2>
              <p className="text-muted-foreground font-medium">Explore verified rides with real-world fuel expenditure diagnostics.</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-4 gap-12">
            <aside className="lg:col-span-1 space-y-8">
              <div className="p-8 bg-card rounded-2xl border-2 shadow-sm sticky top-24">
                <RideSearchFormClient />
              </div>
              
              <Card className="bg-primary/5 border-dashed border-2 border-primary/20">
                <CardContent className="p-6 text-center space-y-4">
                  <p className="text-[10px] font-black uppercase text-primary tracking-widest">Our Fuel Logic</p>
                  <div className="grid grid-cols-3 gap-2 opacity-80">
                    <div className="flex flex-col items-center gap-1">
                      <Route className="h-5 w-5 text-primary" />
                      <span className="text-[7px] font-black uppercase">Road Dist</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <Car className="h-5 w-5 text-primary" />
                      <span className="text-[7px] font-black uppercase">Mileage</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <IndianRupee className="h-5 w-5 text-primary" />
                      <span className="text-[7px] font-black uppercase">Fuel cost</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </aside>

            <div className="lg:col-span-3">
              <Suspense fallback={<div className="flex justify-center p-24"><Loader2 className="animate-spin text-primary h-12 w-12" /></div>}>
                <RideList />
              </Suspense>
            </div>
          </div>
        </section>
      ) : (
        <section className="container py-24">
          <Card className="border-4 border-dashed bg-muted/20 rounded-3xl overflow-hidden p-12 text-center">
            <CardContent className="space-y-6 max-w-md mx-auto p-0">
              <div className="bg-primary/10 p-6 rounded-full w-fit mx-auto">
                <Lock className="h-12 w-12 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-black uppercase tracking-tight font-headline">Member-Only Access</h3>
                <p className="text-muted-foreground font-medium">
                  Discovery of verified journeys and AI fuel diagnostics is exclusive to our trusted community members.
                </p>
              </div>
              <div className="flex justify-center gap-4 pt-4">
                <Button asChild size="lg" className="font-black uppercase tracking-widest px-8 rounded-full h-12">
                  <Link href="/signup">Join Now</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="font-black uppercase tracking-widest px-8 border-2 rounded-full h-12">
                  <Link href="/login">Login</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
}
