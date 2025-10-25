'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { FlightInstrument } from './flight-instrument';
import { ArrowUp, GaugeCircle, Compass, ChevronsUpDown } from 'lucide-react';

export function FlightDataDisplay() {
  const [flightData, setFlightData] = useState({
    altitude: 10000,
    speed: 250,
    heading: 180,
    vSpeed: 500,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setFlightData((prev) => ({
        altitude: Math.max(0, prev.altitude + (Math.random() - 0.5) * 100),
        speed: Math.max(100, Math.min(400, prev.speed + (Math.random() - 0.5) * 10)),
        heading: (prev.heading + (Math.random() - 0.5) * 5 + 360) % 360,
        vSpeed: (Math.random() - 0.5) * 1000,
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const mapImage = PlaceHolderImages.find((img) => img.id === 'map-background');

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle>Primary Flight Data</CardTitle>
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
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-background/50 to-transparent">
            <div className="text-center text-muted-foreground">
              <Compass className="mx-auto mb-2 h-10 w-10" />
              <p>Live Map View</p>
              <p className="text-xs">(Feature coming soon)</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
