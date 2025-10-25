
'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { TrackFlightOutput } from '@/ai/flows/flight-tracker-flow';
import { format, parseISO } from 'date-fns';
import { InfoBlock } from '../ui/info-block';
import { Plane, Tag, Clock } from 'lucide-react';

interface FlightInfoCardProps {
    flightData: TrackFlightOutput;
}

const formatTime = (time: string | null | undefined) => {
    if (!time) return 'N/A';
    try {
        return format(parseISO(time), 'HH:mm:ss');
    } catch {
        return 'N/A';
    }
}

function AirportDetailCard({ title, data }: { title: string, data: TrackFlightOutput['departure'] | TrackFlightOutput['arrival'] }) {
    return (
        <Card className="bg-muted/20 flex-1">
            <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold">{title}</CardTitle>
                <CardDescription>{data.airport} ({data.iata}/{data.icao})</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <InfoBlock label="Scheduled" value={formatTime(data.scheduled)} />
                    <InfoBlock label="Estimated" value={formatTime(data.estimated)} />
                    <InfoBlock label="Actual" value={formatTime(data.actual)} />
                    <InfoBlock label="Runway" value={data.runway || 'N/A'} />
                    <InfoBlock label="Terminal" value={data.terminal || 'N/A'} />
                    <InfoBlock label="Gate" value={data.gate || 'N/A'} />
                </div>
            </CardContent>
        </Card>
    )
}

export function FlightInfoCard({ flightData }: FlightInfoCardProps) {
    const { departure, arrival, aircraft, progress, elapsedTime } = flightData;

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{departure.iata}</span>
                    <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{elapsedTime}</span>
                    </div>
                    <span>{arrival.iata}</span>
                </div>
                <Progress value={progress} />
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                <AirportDetailCard title="Departure" data={departure} />
                <AirportDetailCard title="Arrival" data={arrival} />
            </div>

             <Card className="bg-muted/20">
                <CardHeader>
                    <CardTitle className="text-lg font-semibold">Aircraft Details</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    <InfoBlock label="Type" value={aircraft.type || 'N/A'} icon={Plane}/>
                    <InfoBlock label="Registration" value={aircraft.registration || 'N/A'} icon={Tag} />
                    <InfoBlock label="IATA" value={aircraft.iata || 'N/A'} />
                    <InfoBlock label="ICAO" value={aircraft.icao || 'N/A'} />
                    <InfoBlock label="ICAO24" value={aircraft.icao24 || 'N/A'} />
                </CardContent>
            </Card>
        </div>
    )
}
