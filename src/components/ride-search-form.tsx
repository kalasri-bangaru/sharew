
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { format } from 'date-fns';
import { CalendarIcon, MapPin, Search, XCircle } from 'lucide-react';
import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  startLocation: z.string().optional(),
  endLocation: z.string().optional(),
  date: z.date().optional(),
});

export function RideSearchForm() {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      startLocation: searchParams.get('from') || '',
      endLocation: searchParams.get('to') || '',
      date: searchParams.get('date') ? new Date(searchParams.get('date')!) : undefined,
    },
  });

  const hasActiveFilters = searchParams.get('from') || searchParams.get('to') || searchParams.get('date');

  function onSubmit(values: z.infer<typeof formSchema>) {
    const params = new URLSearchParams();
    if (values.startLocation) params.set('from', values.startLocation.trim());
    if (values.endLocation) params.set('to', values.endLocation.trim());
    if (values.date) params.set('date', values.date.toISOString());

    router.push(`/?${params.toString()}`);
    
    toast({
      title: "Applying filters...",
      description: "Updating discovery results.",
    });
  }

  function handleClearFilters() {
    form.reset({
      startLocation: '',
      endLocation: '',
      date: undefined,
    });
    router.push('/');
    toast({
      title: "Filters Cleared",
      description: "Showing all upcoming journeys.",
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="font-black text-xs uppercase tracking-widest text-primary">Refine Discovery</h3>
            <p className="text-[10px] font-bold text-muted-foreground uppercase leading-none">Find your next journey</p>
          </div>
          {hasActiveFilters && (
            <Button 
              type="button" 
              variant="ghost" 
              size="sm" 
              onClick={handleClearFilters}
              className="h-7 px-2 text-[9px] font-black uppercase tracking-widest text-destructive hover:bg-destructive/10"
            >
              <XCircle className="mr-1 h-3 w-3" /> Clear
            </Button>
          )}
        </div>

        <FormField
          control={form.control}
          name="startLocation"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[10px] font-black uppercase tracking-tighter">From</FormLabel>
              <FormControl>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                  <Input placeholder="City or Area" {...field} className="pl-9 font-bold" />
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
              <FormLabel className="text-[10px] font-black uppercase tracking-tighter">To</FormLabel>
              <FormControl>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-accent" />
                  <Input placeholder="Destination" {...field} className="pl-9 font-bold" />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel className="text-[10px] font-black uppercase tracking-tighter">Travel Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full pl-3 text-left font-bold',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      {field.value ? (
                        format(field.value, 'PPP')
                      ) : (
                        <span className="opacity-50 italic font-medium">Select Date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50 text-primary" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full h-11 font-black uppercase text-xs tracking-widest shadow-lg shadow-primary/10">
          <Search className="mr-2 h-4 w-4" /> Search Rides
        </Button>
      </form>
    </Form>
  );
}
