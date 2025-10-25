'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Progress } from '@/components/ui/progress';
import { PlaneTakeoff, PlaneLanding, Compass, ArrowUp, ChevronsUpDown, Gauge, Plane, Loader2, Search, AlertTriangle, Settings } from 'lucide-react';
import { FlightInstrument } from '@/components/dashboard/flight-instrument';
import { processFlightData, type TrackFlightOutput } from '@/ai/flows/flight-tracker-flow';
import { getFlightData } from '@/lib/services/flight-service';
import { useAviationStackApiKey } from '@/hooks/use-aviationstack-api-key';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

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
  const [flightInput, setFlightInput] = useState('UA452');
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
              setError(`Could not process flight data for ${trackedFlight}.`);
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
  
  const mapImage = PlaceHolderImages.find((img) => img.id === 'flight-tracker-map');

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

    const { origin, destination, telemetry } = processedFlightData;
    const planeRotation = telemetry.heading - 90;

    const mapWidth = 100;
    const mapHeight = 100;
    
    // Wider map bounds to show intercontinental flights
    const mapBounds = {
      lonMin: -180,
      lonMax: 180,
      latMin: -60,
      latMax: 90,
    };
    
    // Use live telemetry if available, otherwise use origin
    const planePosition = {
        lat: telemetry.latitude ?? origin.lat,
        lon: telemetry.longitude ?? origin.lon,
    }

    const planeX = ((planePosition.lon - mapBounds.lonMin) / (mapBounds.lonMax - mapBounds.lonMin)) * mapWidth;
    const planeY = ((mapBounds.latMax - planePosition.lat) / (mapBounds.latMax - mapBounds.latMin)) * mapHeight;


    return (
        <>
            <div className="lg:col-span-2">
                <Card className="h-full">
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Live Flight Tracker</span>
                      {loading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
                    </CardTitle>
                    <CardDescription>Tracking flight {processedFlightData.flightNumber} from {origin.city} ({origin.code}) to {destination.city} ({destination.code})</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border bg-blue-900/20">
                    {mapImage && (
                        <Image
                        src={mapImage.imageUrl}
                        alt={mapImage.description}
                        fill
                        style={{ objectFit: 'cover' }}
                        className="opacity-30"
                        data-ai-hint={mapImage.imageHint}
                        />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent" />
                    { telemetry.latitude && telemetry.longitude &&
                        <div className="absolute inset-0" style={{ left: `${planeX}%`, top: `${planeY}%`, transform: 'translate(-50%, -50%)' }}>
                            <Plane className="h-8 w-8 text-accent drop-shadow-lg" style={{transform: `rotate(${planeRotation}deg)`}}/>
                        </div>
                    }
                    </div>
                </CardContent>
                </Card>
            </div>
            <div className="space-y-6">
                <Card>
                <CardHeader>
                    <CardTitle>Flight Progress</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                    <div className="flex justify-between text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <PlaneTakeoff className="h-4 w-4" />
                            <span>{origin.code}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <PlaneLanding className="h-4 w-4" />
                            <span>{destination.code}</span>
                        </div>
                    </div>
                    <Progress value={telemetry.progress} />
                    <div className="flex justify-between text-sm font-medium">
                        <span>Elapsed: {telemetry.elapsedTime}</span>
                        <span>ETA: {telemetry.eta}</span>
                    </div>
                    </div>
                </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Telemetry</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                            <FlightInstrument
                                icon={ArrowUp}
                                label="Altitude"
                                value={telemetry.altitude.toFixed(0)}
                                unit="ft"
                            />
                            <FlightInstrument
                                icon={Gauge}
                                label="Ground Speed"
                                value={telemetry.speed.toFixed(0)}
                                unit="kts"
                            />
                            <FlightInstrument
                                icon={Compass}
                                label="Heading"
                                value={telemetry.heading.toFixed(0)}
                                unit="°"
                            />
                            <FlightInstrument
                                icon={ChevronsUpDown}
                                label="Vert. Speed"
                                value={telemetry.vSpeed.toFixed(0)}
                                unit="ft/min"
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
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
                        placeholder="e.g., UA452" 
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
        <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-3">
            {renderContent()}
        </div>
    </div>
  );
}
