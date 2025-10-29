
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2, AlertTriangle, Plane, Cloud } from 'lucide-react';
import { useAviationStackApiKey } from '@/hooks/use-aviationstack-api-key';
import { useWeatherApiKey } from '@/hooks/use-weather-api-key';
import Link from 'next/link';
import { getFlightData } from '@/lib/services/flight-service';
import { processFlightData, type ProcessedFlightData } from '@/ai/flows/flight-tracker-flow';
import { FlightInfoCard } from '@/components/flight-tracker/flight-info-card';
import { getWeather } from '@/lib/services/weather-service';

interface FlightDataWithWeather extends ProcessedFlightData {
    departureWeather?: string;
    arrivalWeather?: string;
}

export default function FlightTrackerPage() {
    const { apiKey: aviationStackApiKey, isApiKeySet: isAviationKeySet } = useAviationStackApiKey();
    const { apiKey: weatherApiKey, isApiKeySet: isWeatherKeySet } = useWeatherApiKey();
    const [flightIata, setFlightIata] = useState('UA123'); // Default for demo
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [flightData, setFlightData] = useState<FlightDataWithWeather | null>(null);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!flightIata) return;

        setIsLoading(true);
        setError(null);
        setFlightData(null);

        try {
            // Fetch flight data
            const rawData = await getFlightData(flightIata, aviationStackApiKey!);
            if (!rawData || !rawData.data || rawData.data.length === 0) {
                 setError(`Flight ${flightIata.toUpperCase()} not found. It may not be currently active.`);
                 setIsLoading(false);
                 return;
            }
            
            const processed = await processFlightData(rawData);
            let flightDataWithWeather: FlightDataWithWeather = { ...processed };

            // Fetch weather data if key is set
            if (isWeatherKeySet) {
                try {
                    // The weather API uses ICAO codes, but our flight data has IATA.
                    // For this app, we will use the IATA codes which CheckWX API often accepts.
                    // A production app might need a IATA-to-ICAO conversion service.
                    const [depWeather, arrWeather] = await Promise.all([
                        getWeather([processed.departure.iata], 'metar', weatherApiKey!),
                        getWeather([processed.arrival.iata], 'metar', weatherApiKey!)
                    ]);
                    flightDataWithWeather.departureWeather = depWeather[0]?.raw_text || 'Not available';
                    flightDataWithWeather.arrivalWeather = arrWeather[0]?.raw_text || 'Not available';
                } catch (weatherError) {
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

    {isLoading && (
        <div className="flex h-64 items-center justify-center rounded-lg border border-dashed">
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p>Searching for flight...</p>
            </div>
        </div>
    )}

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

    {flightData && <FlightInfoCard flightData={flightData} />}

    </div>
  );
}
