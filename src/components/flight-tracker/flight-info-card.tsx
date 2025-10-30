
'use client';

import type { ProcessedFlightData } from '@/ai/flows/flight-tracker-flow';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { InfoBlock } from '@/components/ui/info-block';
import { FlightProgress } from './flight-progress';
import {
  Plane,
  PlaneTakeoff,
  PlaneLanding,
  GaugeCircle,
  TrendingUp,
  MapPin,
  Compass,
  Cloud,
  Tag,
  Hash,
  DoorOpen,
} from 'lucide-react';

interface FlightDataWithWeather extends ProcessedFlightData {
    departureWeather?: string;
    arrivalWeather?: string;
}

interface FlightInfoCardProps {
  flightData: FlightDataWithWeather;
}

export function FlightInfoCard({ flightData }: FlightInfoCardProps) {

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'landed':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'active':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'scheduled':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default:
        return 'secondary';
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
                <Plane className="text-accent" />
                {flightData.airline.name} ({flightData.flight.iata})
            </CardTitle>
            <Badge className={getStatusVariant(flightData.flight.status)}>
                {flightData.flight.status.charAt(0).toUpperCase() + flightData.flight.status.slice(1)}
            </Badge>
        </div>
        <CardDescription>
          {flightData.departure.airport} ({flightData.departure.icao}) to {flightData.arrival.airport} ({flightData.arrival.icao})
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {flightData.progress && flightData.flight.status === 'active' && (
            <FlightProgress 
                progressPercentage={flightData.progress.percentage} 
                elapsed={flightData.progress.elapsedMinutes} 
                total={flightData.progress.totalMinutes} 
            />
        )}
        
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Departure & Arrival */}
          <div className="space-y-4 rounded-lg border p-4 lg:col-span-3">
             <div className="flex items-start gap-4">
              <PlaneTakeoff className="h-6 w-6 text-accent mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold">Departure</h4>
                <p className="text-sm text-muted-foreground">{flightData.departure.airport} ({flightData.departure.iata})</p>
              </div>
            </div>
             <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
                <InfoBlock label="Scheduled" value={flightData.departure.scheduled} />
                <InfoBlock label="Actual" value={flightData.departure.actual || 'N/A'} />
                <InfoBlock icon={DoorOpen} label="Gate" value={flightData.departure.gate || 'N/A'} />
             </div>
             {flightData.departureWeather && (
                <InfoBlock icon={Cloud} label="METAR" value={<span className="font-mono">{flightData.departureWeather}</span>} />
             )}
             <Separator />
             <div className="flex items-start gap-4">
              <PlaneLanding className="h-6 w-6 text-accent mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold">Arrival</h4>
                <p className="text-sm text-muted-foreground">{flightData.arrival.airport} ({flightData.arrival.iata})</p>
              </div>
            </div>
             <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
                <InfoBlock label="Scheduled" value={flightData.arrival.scheduled} />
                <InfoBlock label="Estimated" value={flightData.arrival.estimated || 'N/A'} />
                <InfoBlock icon={DoorOpen} label="Gate" value={flightData.arrival.gate || 'N/A'} />
             </div>
              {flightData.arrivalWeather && (
                <InfoBlock icon={Cloud} label="METAR" value={<span className="font-mono">{flightData.arrivalWeather}</span>} />
              )}
          </div>
          
          {/* Live Data & Aircraft */}
          <div className="space-y-4 rounded-lg border p-4 lg:col-span-2">
            <h4 className="font-semibold">Aircraft & Live Data</h4>
            <div className="grid grid-cols-1 gap-2">
                <InfoBlock icon={Tag} label="Type" value={flightData.aircraft.type} />
                <InfoBlock icon={Hash} label="Registration" value={flightData.aircraft.registration} />
            </div>
            <Separator />
            {flightData.live ? (
                 <div className="grid grid-cols-1 gap-2">
                    <InfoBlock icon={TrendingUp} label="Altitude" value={`${flightData.live.altitude.toFixed(0)} ft`} />
                    <InfoBlock icon={GaugeCircle} label="Ground Speed" value={`${flightData.live.speed_horizontal.toFixed(0)} kts`} />
                    <InfoBlock icon={Compass} label="Heading" value={`${flightData.live.direction.toFixed(0)}°`} />
                    <InfoBlock icon={MapPin} label="Position" value={`${flightData.live.latitude.toFixed(4)}, ${flightData.live.longitude.toFixed(4)}`} />
                </div>
            ) : (
                <div className="flex h-full items-center justify-center rounded-md bg-muted/50 p-4 text-sm text-muted-foreground">
                    <p>No live data available for this flight.</p>
                </div>
            )}
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
