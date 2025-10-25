'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Progress } from '@/components/ui/progress';
import { PlaneTakeoff, PlaneLanding, Clock, Gauge, Compass, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { FlightInstrument } from '@/components/dashboard/flight-instrument';

const FLIGHT_DURATION = 8 * 60 * 60; // 8 hours in seconds

export default function FlightTrackerPage() {
  const [flightData, setFlightData] = useState({
    altitude: 35000,
    speed: 450,
    heading: 270,
    vSpeed: 0,
    progress: 25,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setFlightData((prev) => {
        const newAltitude = Math.max(0, prev.altitude + (Math.random() - 0.5) * 50);
        const newSpeed = Math.max(100, Math.min(550, prev.speed + (Math.random() - 0.5) * 5));
        const newHeading = (prev.heading + (Math.random() - 0.5) * 2 + 360) % 360;
        const newVSpeed = prev.vSpeed + (Math.random() - 0.5) * 50;
        const newProgress = Math.min(100, prev.progress + (1 / FLIGHT_DURATION) * 100 * 2);

        return {
          altitude: newAltitude,
          speed: newSpeed,
          heading: newHeading,
          vSpeed: newVSpeed,
          progress: newProgress,
        };
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const mapImage = PlaceHolderImages.find((img) => img.id === 'flight-tracker-map');
  
  const secondsElapsed = (flightData.progress / 100) * FLIGHT_DURATION;
  const hoursElapsed = Math.floor(secondsElapsed / 3600);
  const minutesElapsed = Math.floor((secondsElapsed % 3600) / 60);

  const secondsRemaining = FLIGHT_DURATION - secondsElapsed;
  const hoursRemaining = Math.floor(secondsRemaining / 3600);
  const minutesRemaining = Math.floor((secondsRemaining % 3600) / 60);


  return (
    <div className="grid h-full w-full grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>Live Flight Tracker</CardTitle>
            <CardDescription>Tracking flight UA452 from KSEA to KJFK</CardDescription>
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
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="flex flex-col items-center text-white">
                  <PlaneTakeoff className="h-12 w-12 text-white drop-shadow-lg" style={{transform: `rotate(${flightData.heading - 90}deg)`}}/>
                </div>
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
                      <span>KSEA</span>
                  </div>
                  <div className="flex items-center gap-2">
                      <PlaneLanding className="h-4 w-4" />
                      <span>KJFK</span>
                  </div>
              </div>
              <Progress value={flightData.progress} />
              <div className="flex justify-between text-sm font-medium">
                  <span>Elapsed: {hoursElapsed}h {minutesElapsed}m</span>
                  <span>ETA: {hoursRemaining}h {minutesRemaining}m</span>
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
                        value={flightData.altitude.toFixed(0)}
                        unit="ft"
                    />
                    <FlightInstrument
                        icon={Gauge}
                        label="Ground Speed"
                        value={flightData.speed.toFixed(0)}
                        unit="kts"
                    />
                    <FlightInstrument
                        icon={Compass}
                        label="Heading"
                        value={flightData.heading.toFixed(0)}
                        unit="°"
                    />
                    <FlightInstrument
                        icon={ChevronsUpDown}
                        label="Vert. Speed"
                        value={flightData.vSpeed.toFixed(0)}
                        unit="ft/min"
                    />
                </div>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
