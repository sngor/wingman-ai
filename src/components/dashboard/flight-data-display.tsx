
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { FlightInstrument } from './flight-instrument';
import { ArrowUp, GaugeCircle, Compass, ChevronsUpDown, AlertTriangle, Globe } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import Link from 'next/link';
import { useAviationStackApiKey } from '@/hooks/use-aviationstack-api-key';
import { getFlightData } from '@/lib/services/flight-service';
import { processFlightData, type ProcessedFlightData } from '@/ai/flows/flight-tracker-flow';
import { FlightMap } from './flight-map';

export function FlightDataDisplay() {
  const { apiKey, isApiKeySet } = useAviationStackApiKey();
  const [flightData, setFlightData] = useState<ProcessedFlightData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isApiKeySet) {
      setIsLoading(false);
      return;
    }

    async function fetchLiveFlightData() {
      setIsLoading(true);
      setError(null);
      try {
        const rawData = await getFlightData('UA123', apiKey!);
         if (!rawData || !rawData.data || rawData.data.length === 0 || rawData.data[0].flight_status === 'scheduled') {
            const backupData = await getFlightData('AA100', apiKey!);
            if (!backupData || !backupData.data || backupData.data.length === 0) {
                 throw new Error('Could not find a currently active flight for demonstration.');
            }
             const processed = await processFlightData(backupData);
             setFlightData(processed);
             return;
        }

        const processed = await processFlightData(rawData);
        setFlightData(processed);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Failed to fetch live flight data.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchLiveFlightData();
  }, [isApiKeySet, apiKey]);

  const liveData = flightData?.live;
  const flightName = flightData ? `${flightData.airline.name} (${flightData.flight.iata})` : 'Live Flight Data';
  const description = flightData ? `${flightData.departure.airport} to ${flightData.arrival.airport}` : 'Displaying live data for a sample flight.';

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>{isLoading ? <Skeleton className="h-7 w-64" /> : flightName}</CardTitle>
        {isLoading ? (
          <Skeleton className="h-4 w-80" />
        ) : (
          <CardDescription>{description}</CardDescription>
        )}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <FlightInstrument
            icon={ArrowUp}
            label="Altitude"
            value={liveData?.altitude.toFixed(0)}
            unit="ft"
            isLoading={isLoading}
          />
          <FlightInstrument
            icon={GaugeCircle}
            label="Airspeed"
            value={liveData?.speed_horizontal.toFixed(0)}
            unit="kts"
            isLoading={isLoading}
          />
          <FlightInstrument
            icon={Compass}
            label="Heading"
            value={liveData?.direction.toFixed(0)}
            unit="°"
            isLoading={isLoading}
          />
          <FlightInstrument
            icon={ChevronsUpDown}
            label="Vert. Speed"
            value={liveData?.is_ground ? '0' : 'N/A'} // vSpeed not available from API
            unit="ft/min"
            isLoading={isLoading}
          />
        </div>
        
        <div className="relative flex-1 overflow-hidden rounded-lg border">
          {!isApiKeySet ? (
             <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 p-4">
                <div className="text-center text-muted-foreground rounded-lg bg-background/80 p-6 border border-dashed border-destructive/50 max-w-sm">
                    <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-destructive" />
                    <p className="font-semibold text-lg text-foreground">API Key Required</p>
                    <p className="text-sm mt-1 mb-4">
                        To see live flight data on the dashboard, please set your AviationStack API key in the settings.
                    </p>
                    <Button asChild>
                        <Link href="/settings">Go to Settings</Link>
                    </Button>
                </div>
            </div>
          ) : error ? (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 p-4">
                <div className="text-center text-muted-foreground rounded-lg bg-background/80 p-6 border border-dashed border-destructive/50 max-w-sm">
                    <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-destructive" />
                    <p className="font-semibold text-lg text-foreground">Failed to Load Data</p>
                    <p className="text-sm mt-1 mb-4">
                        {error}
                    </p>
                     <Button asChild>
                        <Link href="/flight-tracker">Try Flight Tracker</Link>
                    </Button>
                </div>
            </div>
          ) : (
             <FlightMap 
                isLoading={isLoading}
                latitude={liveData?.latitude}
                longitude={liveData?.longitude}
             />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
