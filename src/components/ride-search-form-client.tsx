'use client';

import dynamic from 'next/dynamic';

const RideSearchForm = dynamic(
    () => import('./ride-search-form').then(mod => mod.RideSearchForm),
    { ssr: false }
);

export function RideSearchFormClient() {
  return <RideSearchForm />;
}
