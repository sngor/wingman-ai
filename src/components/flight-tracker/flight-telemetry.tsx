
'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FlightInstrument } from '@/components/dashboard/flight-instrument';
import type { TrackFlightOutput } from '@/ai/flows/flight-tracker-flow';
import { ArrowUp, Gauge, Compass, ChevronsUpDown } from 'lucide-react';

interface FlightTelemetryProps {
    telemetry: TrackFlightOutput['telemetry'];
}

export function FlightTelemetry({ telemetry }: FlightTelemetryProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Live Telemetry</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-2 gap-4">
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
    )
}
