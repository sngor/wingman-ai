
'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { TrackFlightOutput } from '@/ai/flows/flight-tracker-flow';
import { InfoBlock } from '../ui/info-block';

interface FlightTelemetryProps {
    flightData: TrackFlightOutput;
}

export function FlightTelemetry({ flightData }: FlightTelemetryProps) {
    const { live } = flightData;
    // Conversions
    const altitudeFt = (live.altitude || 0) * 3.28084;
    const speedKts = (live.speed_horizontal || 0) * 0.54;
    const vSpeedFpm = (live.speed_vertical || 0) * 196.85;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Aircraft Location</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                    <InfoBlock label="Latitude" value={live.latitude.toFixed(4)} />
                    <InfoBlock label="Longitude" value={live.longitude.toFixed(4)} />
                    <InfoBlock label="Altitude" value={`${altitudeFt.toFixed(0)} ft`} />
                    <InfoBlock label="Direction" value={`${(live.direction || 0).toFixed(0)}°`} />
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Aircraft Speed</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                    <InfoBlock label="Horizontal" value={`${speedKts.toFixed(0)} kts`} />
                    <InfoBlock label="Vertical" value={`${vSpeedFpm.toFixed(0)} ft/min`} />
                </CardContent>
            </Card>
        </div>
    )
}
