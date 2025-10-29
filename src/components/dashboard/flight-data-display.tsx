
'use client';

import { useContext } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { FlightInstrument } from './flight-instrument';
import { ArrowUp, GaugeCircle, Compass, ChevronsUpDown, Info } from 'lucide-react';
import { FlightDataContext } from '@/lib/flight-data-provider';
import { Skeleton } from '../ui/skeleton';

export function FlightDataDisplay() {
  const flightData = useContext(FlightDataContext);
  const mapImage = PlaceHolderImages.find((img) => img.id === 'map-background');

  if (!flightData) {
    return (
        <Card className="flex h-full flex-col">
          <CardHeader>
             <CardTitle>Primary Flight Data</CardTitle>
             <CardDescription>Live data from your connected aircraft will be displayed here.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-6">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <Skeleton className="h-[96px] w-full" />
                <Skeleton className="h-[96px] w-full" />
                <Skeleton className="h-[96px] w-full" />
                <Skeleton className="h-[96px] w-full" />
            </div>
             <div className="relative flex-1 overflow-hidden rounded-lg border">
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-background/50 to-transparent">
                    <div className="text-center text-muted-foreground">
                    <Info className="mx-auto mb-2 h-10 w-10" />
                    <p>Initializing live flight data simulation...</p>
                    </div>
                </div>
            </div>
          </CardContent>
        </Card>
    );
  }

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Primary Flight Data</CardTitle>
        <CardDescription>Displaying simulated live flight data.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <FlightInstrument
            icon={ArrowUp}
            label="Altitude"
            value={flightData.altitude.toFixed(0)}
            unit="ft"
          />
          <FlightInstrument
            icon={GaugeCircle}
            label="Airspeed"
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
        <div className="relative flex-1 overflow-hidden rounded-lg border">
          {mapImage && (
            <Image
              src={mapImage.imageUrl}
              alt={mapImage.description}
              fill
              style={{ objectFit: 'cover' }}
              className="opacity-15"
              data-ai-hint={mapImage.imageHint}
              priority
            />
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-background/50 to-transparent p-4">
            <div className="text-center text-muted-foreground rounded-lg bg-background/80 p-4 border max-w-sm backdrop-blur-sm">
              <Info className="mx-auto mb-2 h-10 w-10" />
              <p className="font-semibold">Flight Simulation Active</p>
              <p className="text-xs">Latitude: {flightData.latitude.toFixed(4)}</p>
              <p className="text-xs">Longitude: {flightData.longitude.toFixed(4)}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
