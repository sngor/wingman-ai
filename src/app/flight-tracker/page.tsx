
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2, AlertTriangle, Plane, Cloud, Globe } from 'lucide-react';
import { useAviationStackApiKey } from '@/hooks/use-aviationstack-api-key';
import { useWeatherApiKey } from '@/hooks/use-weather-api-key';
import Link from 'next/link';
import { getFlightData } from '@/lib/services/flight-service';
import { processFlightData, type ProcessedFlightData } from '@/ai/flows/flight-tracker-flow';
import { FlightInfoCard } from '@/components/flight-tracker/flight-info-card';
import { getWeather } from '@/lib/services/weather-service';
import { Skeleton } from '@/components/ui/skeleton';

interface FlightDataWithWeather extends ProcessedFlightData {
    departureWeather?: string;
    arrivalWeather?: string;
}

function FlightInfoSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-8 w-20 rounded-full" />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
          <div className="flex justify-between items-center">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-5 w-24" />
          </div>
          <Skeleton className="h-4 w-full" />
          <div className="flex justify-between items-center">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="space-y-4 rounded-lg border p-4 lg:col-span-3">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-px w-full" />
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="space-y-4 rounded-lg border p-4 lg:col-span-2">
             <Skeleton className="h-6 w-40" />
             <Skeleton className="h-8 w-full" />
             <Skeleton className="h-8 w-full" />
             <Skeleton className="h-px w-full" />
             <Skeleton className="h-8 w-full" />
             <Skeleton className="h-8 w-full" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


export default function FlightTrackerPage() {
    const { apiKey: aviationStackApiKey, isApiKeySet: isAviationKeySet } = useAviationStackApiKey();
    const { apiKey: weatherApiKey, isApiKeySet: isWeatherKeySet } = useWeatherApiKey();
    const [flightIata, setFlightIata] = useState(''); // Default for demo
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [flightData, setFlightData] = useState<FlightDataWithWeather | null>(null);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!flightIata || !isAviationKeySet) return;

        setIsLoading(true);
        setError(null);
        setFlightData(null);

        try {
            // Fetch flight data
            const rawData = await getFlightData(flightIata, aviationStackApiKey!);
            if (!rawData || !rawData.data || rawData.data.length === 0) {
                 setError(`Flight ${flightIata.toUpperCase()} not found. Ensure the flight is currently active or check the IATA number.`);
                 setIsLoading(false);
                 return;
            }
            
            const processed = await processFlightData(rawData);
            let flightDataWithWeather: FlightDataWithWeather = { ...processed };

            // Fetch weather data if key is set
            if (isWeatherKeySet) {
                try {
                    const [depWeather, arrWeather] = await Promise.all([
                        getWeather([processed.departure.icao], 'metar', weatherApiKey!),
                        getWeather([processed.arrival.icao], 'metar', weatherApiKey!)
                    ]);
                    flightDataWithWeather.departureWeather = depWeather[0]?.raw_text || 'Not available';
                    flightDataWithWeather.arrivalWeather = arrWeather[0]?.raw_text || 'Not available';
                } catch (weatherError: any) {
                    console.warn("Could not fetch weather data:", weatherError);
                    // Don't block flight info if weather fails
                }
            }
            
            setFlightData(flightDataWithWeather);

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
  const isSearchDisabled = !isAviationKeySet || isLoading || !flightIata;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Real-Time Flight Tracker</CardTitle>
          <CardDescription>
            Enter a flight IATA number to track its live status, position, and details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isAviationKeySet ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-destructive/50 bg-destructive/10 p-8 text-center">
              <AlertTriangle className="h-10 w-10 text-destructive" />
              <p className="font-semibold text-destructive">AviationStack API Key Required</p>
              <p className="max-w-md text-sm text-destructive/80">
                You need to set your AviationStack API key to use the flight tracker. You can get a free key from their website.
              </p>
              <Button asChild>
                <Link href="/settings">Go to Settings</Link>
              </Button>
            </div>
          ) : (
             <form onSubmit={handleSearch} className="flex items-end gap-2">
                <div className="flex-1">
                    <label htmlFor="flight-iata" className="text-sm font-medium text-muted-foreground">Flight IATA</label>
                    <Input 
                        id="flight-iata"
                        icon={Plane}
                        value={flightIata}
                        onChange={(e) => setFlightIata(e.target.value)}
                        placeholder="e.g., UA123"
                        className="mt-1"
                    />
                </div>
                <Button type="submit" disabled={isSearchDisabled}>
                    {isLoading ? <Loader2 className="animate-spin" /> : <Search />}
                    Search
                </Button>
            </form>
          )}
           {!isWeatherKeySet && isAviationKeySet && (
                <div className="mt-4 text-sm text-muted-foreground p-3 rounded-md bg-muted/40 border border-dashed flex items-center gap-3">
                    <Cloud className="h-5 w-5 text-accent" />
                    <div>
                        <span className="font-semibold">Weather data is disabled.</span> Set your CheckWX API key in <Button variant="link" asChild className="p-0 h-auto"><Link href="/settings">Settings</Link></Button> to see live weather.
                    </div>
                </div>
            )}
        </CardContent>
      </Card>

    {isLoading && <FlightInfoSkeleton />}

    {error && (
         <Card className="border-destructive bg-destructive/10">
            <CardHeader className="flex-row gap-4 items-center">
                <AlertTriangle className="h-8 w-8 text-destructive" />
                <div>
                    <CardTitle className="text-destructive">Error</CardTitle>
                    <CardDescription className="text-destructive/80">{error}</CardDescription>
                </div>
            </CardHeader>
        </Card>
    )}
    
    {!isLoading && !flightData && !error && (
         <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 text-center text-muted-foreground">
            <Globe className="h-12 w-12" />
            <p className="mt-4 font-semibold text-lg">Track a Live Flight</p>
            <p className="mt-1 text-sm">Enter a flight's IATA number above to begin.</p>
        </div>
    )}

    {flightData && <FlightInfoCard flightData={flightData} />}

    </div>
  );
}
