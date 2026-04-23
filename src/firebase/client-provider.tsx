'use client';

import React, { useMemo, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from './init';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

/**
 * Ensures Firebase is initialized only once on the client and provides
 * service instances to the application via context.
 */
export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  // We use useMemo to ensure initialization only happens once per client-side lifecycle.
  // We import directly from ./init to avoid circular dependency via the barrel file.
  const firebaseServices = useMemo(() => {
    return initializeFirebase();
  }, []);

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
    >
      {children}
    </FirebaseProvider>
  );
}
