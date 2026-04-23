
'use client';

import Link from 'next/link';
import { Bike, LogIn, LogOut, History, LayoutDashboard } from 'lucide-react';
import { Button } from './ui/button';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { UserProfile } from '@/lib/types';

export function Header() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (user && firestore) {
      getDoc(doc(firestore, 'users', user.uid)).then(snap => {
        if (snap.exists()) setProfile(snap.data() as UserProfile);
      });
    } else {
      setProfile(null);
    }
  }, [user, firestore]);

  const handleSignOut = async () => {
    if (auth) {
      await auth.signOut();
      router.push('/');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background shadow-sm">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Bike className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg font-headline">ShareWheels</span>
        </Link>

        <nav className="flex items-center gap-2">
          {!isUserLoading && user ? (
            <>
              {profile?.role === 'driver' && (
                <Button asChild variant="ghost" size="sm" className="hidden md:flex font-bold uppercase text-[10px] tracking-widest">
                  <Link href="/driver/dashboard">
                    <LayoutDashboard className="mr-2 h-4 w-4" /> Driver Hub
                  </Link>
                </Button>
              )}
              <Button asChild variant="ghost" size="sm" className="font-bold uppercase text-[10px] tracking-widest">
                <Link href="/history">
                  <History className="mr-2 h-4 w-4" /> My History
                </Link>
              </Button>
              <Button variant="ghost" size="icon" onClick={handleSignOut} title="Sign Out">
                <LogOut className="h-5 w-5" />
              </Button>
            </>
          ) : (
            !isUserLoading && (
              <Button asChild size="sm">
                <Link href="/login">
                  <LogIn className="mr-2 h-4 w-4" /> Login
                </Link>
              </Button>
            )
          )}
        </nav>
      </div>
    </header>
  );
}
