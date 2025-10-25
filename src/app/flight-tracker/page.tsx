'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Progress } from '@/components/ui/progress';
import { PlaneTakeoff, PlaneLanding, Compass, ArrowUp, ChevronsUpDown, Gauge, Plane, Loader2 } from 'lucide-react';
import { FlightInstrument } from '@/components/dashboard/flight-instrument';
import { trackFlight, type TrackFlightOutput } from '@/ai/flows/flight-tracker-flow';

export default function FlightTrackerPage() {
  const [flightData, setFlightData] = useState<TrackFlightOutput | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFlightData() {
      try {
        const data = await trackFlight({ flightNumber: 'UA452' });
        setFlightData(data);
      } catch (error) {
        console.error("Failed to fetch flight data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchFlightData();
    const interval = setInterval(fetchFlightData, 5000); // Refresh every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const mapImage = PlaceHolderImages.find((img) => img.id === 'flight-tracker-map');

  if (loading) {
    return (
        <div className="flex h-full w-full items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p>Acquiring flight data link...</p>
            </div>
        </div>
    )
  }

  if (!flightData) {
    return (
        <div className="flex h-full w-full items-center justify-center">
            <p className="text-destructive">Could not load flight data.</p>
        </div>
    )
  }

  const { origin, destination, telemetry } = flightData;
  const planeRotation = telemetry.heading - 90;

  // Calculate plane's position on the map image as a percentage
  const mapWidth = 100; // viewbox width
  const mapHeight = 100; // viewbox height
  
  // A rough approximation of map bounds for the US
  const mapBounds = {
    lonMin: -125,
    lonMax: -70,
    latMin: 25,
    latMax: 50,
  };

  const planeX = ((telemetry.longitude - mapBounds.lonMin) / (mapBounds.lonMax - mapBounds.lonMin)) * mapWidth;
  const planeY = ((mapBounds.latMax - telemetry.latitude) / (mapBounds.latMax - mapBounds.latMin)) * mapHeight;


  return (
    <div className="grid h-full w-full grid-cols-1 gap-6 lg:grid-cols-3">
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
    </div>
  );
}
