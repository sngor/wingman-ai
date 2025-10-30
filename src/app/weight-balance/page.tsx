
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  calculateWeightAndBalance,
  type WeightBalanceOutput,
} from '@/ai/flows/weight-balance-flow';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Check, X, BrainCircuit, Scale, Plane, BaggageClaim, Fuel, User, Users, Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  frontSeats: z.object({
    pilot: z.coerce.number().min(0, 'Weight must be positive'),
    passenger: z.coerce.number().min(0, 'Weight must be positive'),
  }),
  rearSeats: z.coerce.number().min(0, 'Weight must be positive'),
  baggage: z.object({
    area1: z.coerce.number().min(0, 'Weight must be positive'),
    area2: z.coerce.number().min(0, 'Weight must be positive'),
  }),
  fuel: z.coerce.number().min(0, 'Fuel must be positive').max(53, 'Max usable fuel is 53 gallons'),
});

type FormData = z.infer<typeof formSchema>;

export default function WeightBalancePage() {
  const [result, setResult] = useState<WeightBalanceOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      frontSeats: {
        pilot: 180,
        passenger: 0,
      },
      rearSeats: 0,
      baggage: {
        area1: 0,
        area2: 0,
      },
      fuel: 53, // Full tanks
    },
  });

  async function onSubmit(values: FormData) {
    setIsLoading(true);
    setResult(null);

    try {
      const response = await calculateWeightAndBalance({
        aircraftModel: 'Cessna 172S',
        ...values,
      });
      setResult(response);
    } catch (error) {
      console.error('Error calculating weight and balance:', error);
      toast({
        variant: 'destructive',
        title: 'Calculation Failed',
        description: 'Could not calculate weight & balance at this time.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const envelopePoints = [
    { weight: 1950, cg: 35.0 },
    { weight: 2550, cg: 38.5 },
    { weight: 2550, cg: 47.3 },
    { weight: 1950, cg: 47.3 },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI-Powered Weight & Balance</CardTitle>
          <CardDescription>Calculate your aircraft's weight and center of gravity and get AI-powered loading recommendations.</CardDescription>
        </CardHeader>
      </Card>
      
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-xl"><Plane className="text-accent" />Cessna 172S</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Front Seats */}
                            <div className="space-y-2">
                                <FormLabel className="flex items-center gap-2"><User />Front Seats (lbs)</FormLabel>
                                <div className="grid grid-cols-2 gap-4">
                                     <FormField control={form.control} name="frontSeats.pilot" render={({ field }) => (
                                        <FormItem><FormLabel className="text-xs text-muted-foreground">Pilot</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                     )} />
                                     <FormField control={form.control} name="frontSeats.passenger" render={({ field }) => (
                                        <FormItem><FormLabel className="text-xs text-muted-foreground">Passenger</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                     )} />
                                </div>
                            </div>
                            <Separator />
                            {/* Rear Seats */}
                            <FormField control={form.control} name="rearSeats" render={({ field }) => (
                                <FormItem><FormLabel className="flex items-center gap-2"><Users />Rear Seats (lbs)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                             <Separator />
                            {/* Baggage */}
                             <div className="space-y-2">
                                <FormLabel className="flex items-center gap-2"><BaggageClaim />Baggage (lbs)</FormLabel>
                                <div className="grid grid-cols-2 gap-4">
                                     <FormField control={form.control} name="baggage.area1" render={({ field }) => (
                                        <FormItem><FormLabel className="text-xs text-muted-foreground">Area 1 (Max 120)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                     )} />
                                     <FormField control={form.control} name="baggage.area2" render={({ field }) => (
                                        <FormItem><FormLabel className="text-xs text-muted-foreground">Area 2 (Max 50)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                     )} />
                                </div>
                            </div>
                            <Separator />
                            {/* Fuel */}
                            <FormField control={form.control} name="fuel" render={({ field }) => (
                                <FormItem><FormLabel className="flex items-center gap-2"><Fuel />Usable Fuel (gal)</FormLabel><FormControl><Input type="number" step="0.1" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                        </CardContent>
                    </Card>

                    <Button type="submit" disabled={isLoading} className={cn('w-full btn-ai', isLoading && 'loading')}>
                         <span className="shine-effect" />
                        {isLoading ? <Loader2 className="animate-spin" /> : <Scale />}
                        {isLoading ? 'Calculating...' : 'Calculate Weight & Balance'}
                    </Button>
                </form>
            </Form>
        </div>

        <div className="lg:col-span-3 space-y-6">
            {isLoading && (
                 <div className="space-y-6">
                    <Card className="skeleton-ai-gradient"><CardHeader><Skeleton className="h-6 w-3/4 bg-background/30" /></CardHeader><CardContent className="h-24" /></Card>
                    <Card className="skeleton-ai-gradient"><CardHeader><Skeleton className="h-6 w-1/2 bg-background/30" /></CardHeader><CardContent className="h-48" /></Card>
                </div>
            )}
            {!isLoading && !result && (
                <div className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 text-center text-muted-foreground p-8">
                    <Scale className="h-12 w-12" />
                    <p className="mt-4 font-semibold text-lg">Results will appear here</p>
                    <p className="mt-1 text-sm">Fill out the form and click "Calculate" to see the results.</p>
                </div>
            )}
            {result && (
                <>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">Results</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4">
                        <div className={cn("rounded-lg border p-4", result.calculations.totalWeight > result.limits.maxWeight ? "border-destructive bg-destructive/10" : "border-green-500 bg-green-500/10")}>
                            <div className="text-xs text-muted-foreground">Total Weight</div>
                            <div className="text-2xl font-bold">{result.calculations.totalWeight.toFixed(1)} lbs</div>
                            <div className="text-xs text-muted-foreground">Max: {result.limits.maxWeight} lbs</div>
                        </div>
                        <div className={cn("rounded-lg border p-4", (result.calculations.cg < result.limits.cgLimits.min || result.calculations.cg > result.limits.cgLimits.max) ? "border-destructive bg-destructive/10" : "border-green-500 bg-green-500/10")}>
                            <div className="text-xs text-muted-foreground">Center of Gravity</div>
                            <div className="text-2xl font-bold">{result.calculations.cg.toFixed(2)}"</div>
                            <div className="text-xs text-muted-foreground">Limits: {result.limits.cgLimits.min}" - {result.limits.cgLimits.max}"</div>
                        </div>
                    </CardContent>
                </Card>

                <Alert variant={result.isWithinLimits ? 'default' : 'destructive'} className={cn(result.isWithinLimits && 'border-green-500/50 bg-green-500/10 text-green-400')}>
                    {result.isWithinLimits ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                    <AlertTitle className="flex items-center gap-2"><BrainCircuit /> AI Recommendation</AlertTitle>
                    <AlertDescription>
                        {result.aiRecommendation}
                    </AlertDescription>
                </Alert>
                
                <Card>
                    <CardHeader>
                        <CardTitle>CG Envelope</CardTitle>
                        <CardDescription>Visual representation of your aircraft's CG.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="relative h-64 w-full rounded-lg bg-muted/50 p-4 border">
                            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                                {/* Envelope */}
                                <polygon
                                    points={envelopePoints.map(p => `${((p.cg - 34) / 14) * 100},${100 - ((p.weight - 1900) / 700) * 100}`).join(' ')}
                                    className="fill-green-500/10 stroke-green-500/50"
                                    strokeWidth="0.5"
                                />
                                {/* Current CG */}
                                <circle 
                                    cx={`${((result.calculations.cg - 34) / 14) * 100}%`} 
                                    cy={`${100 - ((result.calculations.totalWeight - 1900) / 700) * 100}%`}
                                    r="2" 
                                    className={result.isWithinLimits ? "fill-accent" : "fill-destructive"}
                                />
                                {/* Labels */}
                                <text x="0" y="100" className="text-[8px] fill-muted-foreground" dy="4">1900 lbs</text>
                                <text x="0" y="0" className="text-[8px] fill-muted-foreground">2600 lbs</text>
                                <text x="0" y="100" className="text-[8px] fill-muted-foreground" dy="12">35 in.</text>
                                <text x="100" y="100" className="text-[8px] fill-muted-foreground" textAnchor="end" dy="12">47.3 in.</text>
                            </svg>
                             <div className="text-xs text-muted-foreground text-center mt-2">Weight vs. CG (in. aft of datum)</div>
                        </div>
                    </CardContent>
                </Card>
                </>
            )}
        </div>
      </div>
    </div>
  );
}

    
