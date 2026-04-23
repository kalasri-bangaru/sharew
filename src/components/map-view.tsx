'use client';

import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface MapViewProps {
  origin?: string;
  destination?: string;
  className?: string;
}

/**
 * MapView component using Google Maps Embed API.
 * Returns null if no API key or route is provided to keep the UI clean.
 */
export function MapView({ origin, destination, className }: MapViewProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
  let embedUrl = '';

  const hasRoute = (origin && origin.length > 2) && (destination && destination.length > 2);

  if (hasRoute && apiKey && !apiKey.includes('YOUR_')) {
    embedUrl = `https://www.google.com/maps/embed/v1/directions?key=${apiKey}&origin=${encodeURIComponent(origin!)}&destination=${encodeURIComponent(destination!)}&mode=driving`;
  }

  if (!embedUrl) return null;

  return (
    <Card className={cn("relative overflow-hidden bg-muted flex items-center justify-center min-h-[300px]", className)}>
      <iframe
        width="100%"
        height="100%"
        style={{ border: 0 }}
        src={embedUrl}
        allowFullScreen
        loading="lazy"
        title="Route Map"
      />
    </Card>
  );
}
