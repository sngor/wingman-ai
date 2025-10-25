
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2, Search, AlertTriangle, Settings, PlaneTakeoff, PlaneLanding } from 'lucide-react';
import { processFlightData, type TrackFlightOutput } from '@/ai/flows/flight-tracker-flow';
import { getFlightData } from '@/lib/services/flight-service';
import { useAviationStackApiKey } from '@/hooks/use-aviationstack-api-key';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FlightMap } from '@/components/flight-tracker/flight-map';
import { FlightInfoCard } from '@/components/flight-tracker/flight-info-card';
import { FlightTelemetry } from '@/components/flight-tracker/flight-telemetry';

// Function to calculate flight progress
function calculateProgress(flightData: any): number {
    if (flightData.flight_status === 'landed') return 100;
    if (flightData.flight_status === 'scheduled') return 0;

    const departureTime = flightData.departure?.actual ? Date.parse(flightData.departure.actual) : Date.parse(flightData.departure.scheduled);
    const arrivalTime = flightData.arrival?.estimated ? Date.parse(flightData.arrival.estimated) : Date.parse(flightData.arrival.scheduled);

    if (!departureTime || !arrivalTime) return 0;
    
    const now = Date.now();
    if (now < departureTime) return 0;
    if (now >= arrivalTime) return 100;

    const totalDuration = arrivalTime - departureTime;
    const elapsedDuration = now - departureTime;

    if (totalDuration <= 0) return 0;

    return Math.min(100, Math.max(0, (elapsedDuration / totalDuration) * 100));
}

export default function FlightTrackerPage() {
  const [processedFlightData, setProcessedFlightData] = useState<TrackFlightOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackedFlight, setTrackedFlight] = useState<string | null>(null);
  const [flightInput, setFlightInput] = useState('BA2490');
  const { apiKey } = useAviationStackApiKey();

  useEffect(() => {
    if (!trackedFlight || !apiKey) return;

    let interval: NodeJS.Timeout;

    async function fetchAndProcessFlightData() {
      if(!trackedFlight || !apiKey) return;
      setLoading(true);
      setError(null);
      try {
        const rawData = await getFlightData(trackedFlight, apiKey);
        if (rawData) {
          const progress = calculateProgress(rawData);
          const processed = await processFlightData(rawData, progress);
          if (processed) {
              setProcessedFlightData(processed);
          } else {
              setError(`Could not process flight data for ${trackedFlight}. The flight may have already been completed.`);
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
  
  const renderContent = () => {
    if (!apiKey) {
        return (
            <div className="flex h-full w-full items-center justify-center col-span-full">
                <Card className="border-accent bg-accent/10 text-center">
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
                  <p>Searching for flight {trackedFlight}...</p>
              </div>
          </div>
      )
    }
  
    if (error) {
        return (
            <div className="flex h-full w-full items-center justify-center col-span-full">
                <Card className="border-destructive bg-destructive/10">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><AlertTriangle className="text-destructive"/> Flight Not Found</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>{error}</p>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (!processedFlightData) {
      return (
          <div className="flex h-full w-full items-center justify-center col-span-full">
              <p className="text-muted-foreground">Enter a flight number to begin tracking.</p>
          </div>
      )
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>Live Flight Progress</span>
                            {loading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <FlightMap flightData={processedFlightData} />
                            <Progress value={processedFlightData.telemetry.progress} />
                            <div className="flex justify-between text-sm font-medium">
                                <div className="flex items-center gap-2">
                                    <PlaneTakeoff className="h-4 w-4" />
                                    <span>{processedFlightData.departure.code}</span>
                                </div>
                                <div className="flex-grow text-center text-muted-foreground">
                                    Status: <span className="font-semibold text-foreground">{processedFlightData.status}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span>{processedFlightData.arrival.code}</span>
                                    <PlaneLanding className="h-4 w-4" />
                                </div>
                            </div>
                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>Elapsed: {processedFlightData.telemetry.elapsedTime}</span>
                                <span>ETA: {processedFlightData.telemetry.eta}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <FlightTelemetry telemetry={processedFlightData.telemetry} />
            </div>
            <div className="space-y-6 lg:col-span-1">
               <FlightInfoCard flightData={processedFlightData} />
            </div>
        </div>
    )
  }

  return (
    <div className="flex flex-col h-full w-full gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Track a Flight</CardTitle>
                <CardDescription>Enter a flight number to start tracking its live progress and telemetry.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex w-full max-w-sm items-center space-x-2">
                    <Input 
                        type="text" 
                        placeholder="e.g., BA2490" 
                        value={flightInput}
                        onChange={(e) => setFlightInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleTrackFlight()}
                    />
                    <Button onClick={handleTrackFlight} disabled={loading || !flightInput}>
                        <Search className="mr-2" />
                        Track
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

