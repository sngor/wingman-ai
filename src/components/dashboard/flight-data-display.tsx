
'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { FlightInstrument } from './flight-instrument';
import { ArrowUp, GaugeCircle, Compass, ChevronsUpDown, Info, Globe } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import Link from 'next/link';

export function FlightDataDisplay() {
  const mapImage = PlaceHolderImages.find((img) => img.id === 'map-background');

  // Static data for display purposes on the dashboard.
  const staticFlightData = {
    altitude: 10000,
    speed: 250,
    heading: 360,
    vSpeed: 0,
  };


  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Primary Flight Data</CardTitle>
        <CardDescription>Displaying static representative flight data.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <FlightInstrument
            icon={ArrowUp}
            label="Altitude"
            value={staticFlightData.altitude.toFixed(0)}
            unit="ft"
          />
          <FlightInstrument
            icon={GaugeCircle}
            label="Airspeed"
            value={staticFlightData.speed.toFixed(0)}
            unit="kts"
          />
          <FlightInstrument
            icon={Compass}
            label="Heading"
            value={staticFlightData.heading.toFixed(0)}
            unit="°"
          />
          <FlightInstrument
            icon={ChevronsUpDown}
            label="Vert. Speed"
            value={staticFlightData.vSpeed.toFixed(0)}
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
            <div className="text-center text-muted-foreground rounded-lg bg-background/80 p-6 border max-w-sm backdrop-blur-sm shadow-lg">
              <Globe className="mx-auto mb-4 h-12 w-12 text-accent" />
              <p className="font-semibold text-lg text-foreground">Track Live Flights</p>
              <p className="text-sm mt-1 mb-4">
                The dashboard shows representative data. To track a real, live flight, please use the Flight Tracker feature.
              </p>
              <Button asChild>
                <Link href="/flight-tracker">Go to Flight Tracker</Link>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
