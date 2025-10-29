
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2, AlertTriangle, Plane } from 'lucide-react';
import { useAviationStackApiKey } from '@/hooks/use-aviationstack-api-key';
import Link from 'next/link';
import { getFlightData } from '@/lib/services/flight-service';
import { processFlightData, type ProcessedFlightData } from '@/ai/flows/flight-tracker-flow';
import { FlightInfoCard } from '@/components/flight-tracker/flight-info-card';


export default function FlightTrackerPage() {
    const { apiKey, isApiKeySet } = useAviationStackApiKey();
    const [flightIata, setFlightIata] = useState('UA123'); // Default for demo
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [flightData, setFlightData] = useState<ProcessedFlightData | null>(null);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!flightIata) return;

        setIsLoading(true);
        setError(null);
        setFlightData(null);

        try {
            const rawData = await getFlightData(flightIata, apiKey!);
            if (rawData && rawData.data && rawData.data.length > 0) {
                const processed = await processFlightData(rawData);
                setFlightData(processed);
            } else {
                 setError(`Flight ${flightIata.toUpperCase()} not found. It may not be currently active.`);
            }
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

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
          {!isApiKeySet ? (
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
                <Button type="submit" disabled={isLoading || !flightIata}>
                    {isLoading ? <Loader2 className="animate-spin" /> : <Search />}
                    Search
                </Button>
            </form>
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
