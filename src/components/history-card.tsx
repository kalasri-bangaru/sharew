
'use client';
import type { Ride } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Clock, Receipt, IndianRupee, CheckCircle2, Route, Calculator, Phone, MapPin } from 'lucide-react';
import Link from 'next/link';

interface HistoryCardProps {
  ride: Ride & { role?: string };
}

export function HistoryCard({ ride }: HistoryCardProps) {
  const departureDate = ride.departureTime ? new Date(ride.departureTime) : new Date();
  const status = ride.status || 'scheduled';
  const isCompleted = status === 'completed' || status === 'settled';

  return (
    <Card className="overflow-hidden transition-all hover:shadow-md border-2 hover:border-primary/20">
      <CardContent className="p-5">
        <div className="grid gap-4 md:grid-cols-4 items-center">
          <div className="md:col-span-2 space-y-3">
             <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <Badge variant={isCompleted ? 'default' : 'secondary'} className={isCompleted ? 'bg-green-600 font-black' : 'font-black'}>
                      {status.toUpperCase()}
                  </Badge>
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">{ride.role}</span>
                </div>
                <p className="font-black text-xl tracking-tight leading-tight">{ride.startLocation} <span className="text-primary">→</span> {ride.endLocation}</p>
             </div>
             
             <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                    <span>{format(departureDate, 'MMM d, hh:mm a')}</span>
                </div>
                <div className="flex items-center gap-1">
                    <Route className="w-3.5 h-3.5 text-primary" />
                    <span>{ride.distance} km</span>
                </div>
             </div>
          </div>

          <div className="flex flex-col md:items-center">
             <p className="text-[10px] text-muted-foreground uppercase font-black mb-1">Total Trip Fuel</p>
             <div className="font-black text-3xl text-foreground flex items-center tracking-tighter">
                <IndianRupee className="h-5 w-5" /> {ride.totalCost || 0}
             </div>
          </div>

          <div className="flex justify-end">
              <Button variant="default" size="sm" className={`font-black uppercase text-[10px] tracking-widest ${isCompleted ? 'bg-green-600 hover:bg-green-700' : 'bg-primary'}`} asChild>
                <Link href={`/ride-summary/${ride.id}`}>
                  {isCompleted ? (
                    <><Calculator className="w-4 h-4 mr-2" /> View Final Split</>
                  ) : (
                    <><MapPin className="w-4 h-4 mr-2" /> Details & Contact</>
                  )}
                </Link>
              </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
