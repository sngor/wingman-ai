
'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { TrackFlightOutput } from '@/ai/flows/flight-tracker-flow';
import { Plane, Calendar, Clock, Info, Tag } from 'lucide-react';
import { format, parseISO } from 'date-fns';

interface FlightInfoCardProps {
    flightData: TrackFlightOutput;
}

const formatTime = (time: string | null, timezone: string) => {
    if (!time) return 'N/A';
    try {
        return format(parseISO(time), 'p') + ` (${timezone.split('/')[1].replace('_', ' ')})`;
    } catch {
        return 'N/A';
    }
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string | React.ReactNode }) {
    return (
        <div className="flex justify-between items-center text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
                <Icon className="h-4 w-4" />
                <span>{label}</span>
            </div>
            <span className="font-semibold text-right">{value}</span>
        </div>
    );
}

function AirportDetailCard({ title, data }: { title: string, data: TrackFlightOutput['departure'] | TrackFlightOutput['arrival'] }) {
    return (
        <Card className="bg-muted/30">
            <CardHeader className="pb-4">
                <CardTitle className="text-base">{title}</CardTitle>
                <CardDescription>{data.airportName}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                <InfoRow icon={Clock} label="Scheduled" value={formatTime(data.scheduledTime, data.timezone)} />
                <InfoRow icon={Clock} label="Actual" value={formatTime(data.actualTime, data.timezone)} />
            </CardContent>
        </Card>
    )
}

export function FlightInfoCard({ flightData }: FlightInfoCardProps) {
    const { flightNumber, airline, aircraft, departure, arrival } = flightData;

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{airline} {flightNumber}</CardTitle>
                    <CardDescription>Flight & Aircraft Details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <InfoRow icon={Plane} label="Aircraft" value={aircraft.type} />
                    <InfoRow icon={Tag} label="Registration" value={aircraft.registration} />
                </CardContent>
            </Card>

            <AirportDetailCard title="Departure" data={departure} />
            <AirportDetailCard title="Arrival" data={arrival} />
        </div>
    )
}
