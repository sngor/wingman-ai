'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Progress } from '@/components/ui/progress';
import { PlaneTakeoff, PlaneLanding, Compass, ArrowUp, ChevronsUpDown, Gauge, Plane, Loader2, Search } from 'lucide-react';
import { FlightInstrument } from '@/components/dashboard/flight-instrument';
import { trackFlight, type TrackFlightOutput } from '@/ai/flows/flight-tracker-flow';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function FlightTrackerPage() {
  const [flightData, setFlightData] = useState<TrackFlightOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [trackedFlight, setTrackedFlight] = useState<string | null>('UA452');
  const [flightInput, setFlightInput] = useState('UA452');

  useEffect(() => {
    if (!trackedFlight) return;

    let interval: NodeJS.Timeout;

    async function fetchFlightData() {
      setLoading(true);
      try {
        const data = await trackFlight({ flightNumber: trackedFlight as string });
        setFlightData(data);
      } catch (error) {
        console.error("Failed to fetch flight data:", error);
        setFlightData(null); // Clear old data on error
      } finally {
        setLoading(false);
      }
    }

    fetchFlightData();
    interval = setInterval(fetchFlightData, 10000); // Refresh every 10 seconds

    return () => clearInterval(interval);
  }, [trackedFlight]);

  const handleTrackFlight = () => {
    if (flightInput) {
      setTrackedFlight(flightInput.toUpperCase());
    }
  };
  
  const mapImage = PlaceHolderImages.find((img) => img.id === 'flight-tracker-map');

  const renderContent = () => {
    if (loading) {
      return (
          <div className="flex h-full w-full items-center justify-center col-span-full">
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <p>Acquiring flight data link for {trackedFlight}...</p>
              </div>
          </div>
      )
    }
  
    if (!flightData) {
      return (
          <div className="flex h-full w-full items-center justify-center col-span-full">
              <p className="text-muted-foreground">Enter a flight number to begin tracking.</p>
          </div>
      )
    }

    const { origin, destination, telemetry } = flightData;
    const planeRotation = telemetry.heading - 90;

    const mapWidth = 100;
    const mapHeight = 100;
    
    const mapBounds = {
      lonMin: -125,
      lonMax: -70,
      latMin: 25,
      latMax: 50,
    };

    const planeX = ((telemetry.longitude - mapBounds.lonMin) / (mapBounds.lonMax - mapBounds.lonMin)) * mapWidth;
    const planeY = ((mapBounds.latMax - telemetry.latitude) / (mapBounds.latMax - mapBounds.latMin)) * mapHeight;

    return (
        <>
            <div className="lg:col-span-2">
                <Card className="h-full">
                <CardHeader>
                    <CardTitle>Live Flight Tracker</CardTitle>
                    <CardDescription>Tracking flight {flightData.flightNumber} from {origin.city} ({origin.code}) to {destination.city} ({destination.code})</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border">
                    {mapImage && (
                        <Image
                        src={mapImage.imageUrl}
                        alt={mapImage.description}
                        fill
                        style={{ objectFit: 'cover' }}
                        data-ai-hint={mapImage.imageHint}
                        />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent" />
                    <div className="absolute inset-0" style={{ left: `${planeX}%`, top: `${planeY}%`, transform: 'translate(-50%, -50%)' }}>
                        <Plane className="h-8 w-8 text-white drop-shadow-lg" style={{transform: `rotate(${planeRotation}deg)`}}/>
                    </div>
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
