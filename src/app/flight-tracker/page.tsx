
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2, Search, AlertTriangle, Settings, Plane } from 'lucide-react';
import { processFlightData, type TrackFlightOutput } from '@/ai/flows/flight-tracker-flow';
import { getFlightData } from '@/lib/services/flight-service';
import { useAviationStackApiKey } from '@/hooks/use-aviationstack-api-key';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FlightInfoCard } from '@/components/flight-tracker/flight-info-card';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';


export default function FlightTrackerPage() {
  const [processedFlightData, setProcessedFlightData] = useState<TrackFlightOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackedFlight, setTrackedFlight] = useState<string | null>(null);
  
  const [flightInput, setFlightInput] = useState('UA2402');

  const { apiKey } = useAviationStackApiKey();

  useEffect(() => {
    if (!trackedFlight || !apiKey) return;

    let interval: NodeJS.Timeout;

    async function fetchAndProcessFlightData() {
      if(!trackedFlight || !apiKey) return;
      setLoading(true);
      setError(null);
      try {
        const rawData = await getFlightData({
            flightNumber: trackedFlight, 
            apiKey,
        });

        if (rawData) {
          const processed = await processFlightData(rawData);
          if (processed) {
              setProcessedFlightData(processed);
          } else {
              setError(`Could not process flight data for ${trackedFlight}. The flight may have already been completed, or live data is unavailable.`);
              setProcessedFlightData(null);
          }
        } else {
          setError(`Could not find flight data for ${trackedFlight}. Please check the flight number and try again.`);
          setProcessedFlightData(null);
        }
      } catch (error: any) {
        console.error("Failed to fetch or process flight data:", error);
        setError(error.message || `An error occurred while tracking ${trackedFlight}.`);
        setProcessedFlightData(null);
      } finally {
        setLoading(false);
      }
    }

    fetchAndProcessFlightData();
    interval = setInterval(fetchAndProcessFlightData, 60000); // Refresh every 60 seconds

    return () => clearInterval(interval);
  }, [trackedFlight, apiKey]);

  const handleTrackFlight = () => {
    if (flightInput) {
      setTrackedFlight(flightInput.toUpperCase());
      setProcessedFlightData(null);
      setError(null);
    }
  };
  
  const getStatusBadgeVariant = (status: string | undefined) => {
    if (!status) return 'secondary';
    const lowerStatus = status.toLowerCase();
    if (lowerStatus.includes('landed')) return 'default';
    if (lowerStatus.includes('en-route') || lowerStatus.includes('airborne')) return 'destructive'; // Using destructive for green-like in dark mode
    if (lowerStatus.includes('scheduled')) return 'secondary';
    if (lowerStatus.includes('delayed')) return 'outline';
    return 'secondary';
  }


  const renderContent = () => {
    if (!apiKey) {
        return (
            <div className="flex h-full w-full items-center justify-center col-span-full">
                <Card className="border-accent bg-accent/10 text-center max-w-md">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 justify-center"><Settings className="text-accent"/> API Key Required</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Please add your AviationStack API key in the settings page to use the flight tracker.</p>
                        <Button asChild className="mt-4">
                            <Link href="/settings">Go to Settings</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (loading && !processedFlightData) {
      return (
          <div className="flex h-full w-full items-center justify-center col-span-full">
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <p>Searching for flight {flightInput}...</p>
              </div>
          </div>
      )
    }
  
    if (error) {
        return (
            <div className="flex h-full w-full items-center justify-center col-span-full">
                <Card className="border-destructive bg-destructive/10 text-center max-w-md">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 justify-center"><AlertTriangle className="text-destructive"/> An Error Occurred</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>{error}</p>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (!processedFlightData) {
      return null;
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="flex-shrink-0">
                            <p className="text-xl sm:text-2xl font-bold">{processedFlightData.flightIata}</p>
                            <p className="text-sm text-muted-foreground">{processedFlightData.airline}</p>
                        </div>
                        <div className="hidden sm:flex items-center gap-2 text-muted-foreground">
                           <p className="text-lg font-semibold">{processedFlightData.departure.iata}</p>
                           <Plane className="h-5 w-5"/>
                           <p className="text-lg font-semibold">{processedFlightData.arrival.iata}</p>
                        </div>
                    </div>
                     <div className="flex items-center gap-2">
                        {loading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
                        <Badge className={cn("text-lg py-2 px-4 w-full sm:w-auto justify-center", 
                            getStatusBadgeVariant(processedFlightData.status) === 'destructive' && "bg-green-600 hover:bg-green-700 text-white"
                            )} 
                            variant={getStatusBadgeVariant(processedFlightData.status)}>
                            {processedFlightData.status}
                        </Badge>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                <FlightInfoCard flightData={processedFlightData} />
            </CardContent>
             <CardFooter className="text-xs text-muted-foreground justify-center">
                <p>Departure Timezone: {processedFlightData.departure.timezone}</p>
                <span className="mx-2">•</span>
                <p>Arrival Timezone: {processedFlightData.arrival.timezone}</p>
            </CardFooter>
        </Card>
    )
  }

  return (
    <div className="flex flex-col h-full w-full gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Track a Flight</CardTitle>
                <CardDescription>Enter a real-time flight number to start tracking.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col sm:flex-row gap-4 items-end">
                    <div className="space-y-2 flex-1">
                        <Label htmlFor="flight-input">Flight Number (e.g. UA2402)</Label>
                        <Input id="flight-input" icon={Plane} placeholder="Flight Number" value={flightInput} onChange={(e) => setFlightInput(e.target.value)} />
                    </div>
                    <Button onClick={handleTrackFlight} disabled={loading || !flightInput} className="w-full sm:w-auto">
                        <Search className="mr-2 h-4 w-4" />
                        Search Flight
                    </Button>
                </div>
            </CardContent>
        </Card>
        <div className="flex-1">
            {renderContent()}
        </div>
    </div>
  );
}
