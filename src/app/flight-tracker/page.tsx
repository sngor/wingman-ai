'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Progress } from '@/components/ui/progress';
import { PlaneTakeoff, PlaneLanding, Compass, ArrowUp, ChevronsUpDown, Gauge, Plane, Loader2, Search, AlertTriangle } from 'lucide-react';
import { FlightInstrument } from '@/components/dashboard/flight-instrument';
import { trackFlight, type TrackFlightOutput } from '@/ai/flows/flight-tracker-flow';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

// Function to calculate great-circle path interpolation
function interpolateGreatCircle(
    lat1: number, lon1: number,
    lat2: number, lon2: number,
    fraction: number
) {
    const toRadians = (deg: number) => deg * Math.PI / 180;
    const toDegrees = (rad: number) => rad * 180 / Math.PI;

    const lat1Rad = toRadians(lat1);
    const lon1Rad = toRadians(lon1);
    const lat2Rad = toRadians(lat2);
    const lon2Rad = toRadians(lon2);

    const dLon = lon2Rad - lon1Rad;

    const Bx = Math.cos(lat2Rad) * Math.cos(dLon);
    const By = Math.cos(lat2Rad) * Math.sin(dLon);
    const lat = Math.atan2(
        Math.sin(lat1Rad) + Math.sin(lat2Rad),
        Math.sqrt((Math.cos(lat1Rad) + Bx) * (Math.cos(lat1Rad) + Bx) + By * By)
    );
    const lon = lon1Rad + Math.atan2(By, Math.cos(lat1Rad) + Bx);

    // Haversine formula for distance
    const R = 3958.8; // Earth radius in miles
    const a = Math.sin((lat2Rad - lat1Rad) / 2) * Math.sin((lat2Rad - lat1Rad) / 2) +
            Math.cos(lat1Rad) * Math.cos(lat2Rad) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c;

    const f = fraction;

    const A = Math.sin((1 - f) * (d/R)) / Math.sin(d/R);
    const B = Math.sin(f * (d/R)) / Math.sin(d/R);

    const x = A * Math.cos(lat1Rad) * Math.cos(lon1Rad) + B * Math.cos(lat2Rad) * Math.cos(lon2Rad);
    const y = A * Math.cos(lat1Rad) * Math.sin(lon1Rad) + B * Math.cos(lat2Rad) * Math.sin(lon2Rad);
    const z = A * Math.sin(lat1Rad) + B * Math.sin(lat2Rad);

    const finalLat = toDegrees(Math.atan2(z, Math.sqrt(x * x + y * y)));
    const finalLon = toDegrees(Math.atan2(y, x));

    return { lat: finalLat, lon: finalLon };
}


export default function FlightTrackerPage() {
  const [flightData, setFlightData] = useState<TrackFlightOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackedFlight, setTrackedFlight] = useState<string | null>(null);
  const [flightInput, setFlightInput] = useState('UA452');

  useEffect(() => {
    if (!trackedFlight) return;

    let interval: NodeJS.Timeout;

    async function fetchFlightData() {
      if(!trackedFlight) return;
      setLoading(true);
      setError(null);
      try {
        const data = await trackFlight({ flightNumber: trackedFlight });
        if (data) {
          setFlightData(data);
        } else {
          setError(`Could not find flight data for ${trackedFlight}. Please check the flight number and try again.`);
          setFlightData(null); // Clear old data on error
        }
      } catch (error: any) {
        console.error("Failed to fetch flight data:", error);
        setError(error.message || `An error occurred while tracking ${trackedFlight}.`);
        setFlightData(null); // Clear old data on error
      } finally {
        setLoading(false);
      }
    }

    fetchFlightData();
    interval = setInterval(fetchFlightData, 60000); // Refresh every 60 seconds

    return () => clearInterval(interval);
  }, [trackedFlight]);

  const handleTrackFlight = () => {
    if (flightInput) {
      setTrackedFlight(flightInput.toUpperCase());
      setFlightData(null);
      setError(null);
    }
  };
  
  const mapImage = PlaceHolderImages.find((img) => img.id === 'flight-tracker-map');

  const renderContent = () => {
    if (loading && !flightData) {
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
    
    // Wider map bounds to show intercontinental flights
    const mapBounds = {
      lonMin: -180,
      lonMax: 180,
      latMin: -60,
      latMax: 90,
    };
    
    // Use live telemetry if available, otherwise interpolate
    const planePosition = {
        lat: telemetry.latitude !== 0 ? telemetry.latitude : interpolateGreatCircle(origin.lat, origin.lon, destination.lat, destination.lon, telemetry.progress / 100).lat,
        lon: telemetry.longitude !== 0 ? telemetry.longitude : interpolateGreatCircle(origin.lat, origin.lon, destination.lat, destination.lon, telemetry.progress / 100).lon,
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
                    <CardDescription>Tracking flight {flightData.flightNumber} from {origin.city} ({origin.code}) to {destination.city} ({destination.code})</CardDescription>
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
                    <div className="absolute inset-0" style={{ left: `${planeX}%`, top: `${planeY}%`, transform: 'translate(-50%, -50%)' }}>
                        <Plane className="h-8 w-8 text-accent drop-shadow-lg" style={{transform: `rotate(${planeRotation}deg)`}}/>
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
