
'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { TrackFlightOutput } from '@/ai/flows/flight-tracker-flow';
import { format, parseISO } from 'date-fns';
import { InfoBlock } from '../ui/info-block';
import { Building, Plane, Tag } from 'lucide-react';

interface FlightInfoCardProps {
    flightData: TrackFlightOutput;
}

const formatTimeWithDate = (time: string | null) => {
    if (!time) return 'N/A';
    try {
        return format(parseISO(time), 'yyyy-MM-dd HH:mm:ss');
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
                    <InfoBlock label="Scheduled" value={formatTimeWithDate(data.scheduled)} />
                    <InfoBlock label="Estimated" value={formatTimeWithDate(data.estimated)} />
                    <InfoBlock label="Actual" value={formatTimeWithDate(data.actual)} />
                    <InfoBlock label="Runway" value={data.runway || 'N/A'} />
                    <InfoBlock label="Terminal" value={data.terminal || 'N/A'} />
                    <InfoBlock label="Gate" value={data.gate || 'N/A'} />
                </div>
            </CardContent>
        </Card>
    )
}

export function FlightInfoCard({ flightData }: FlightInfoCardProps) {
    const { departure, arrival, aircraft } = flightData;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-6">
                <AirportDetailCard title="Departure" data={departure} />
                <AirportDetailCard title="Arrival" data={arrival} />
            </div>

             <Card className="bg-muted/20">
                <CardHeader>
                    <CardTitle className="text-lg font-semibold">Aircraft Details</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    <InfoBlock label="Type" value={aircraft.type} icon={Plane}/>
                    <InfoBlock label="Registration" value={aircraft.registration} icon={Tag} />
                    <InfoBlock label="IATA" value={aircraft.iata || 'N/A'} />
                    <InfoBlock label="ICAO" value={aircraft.icao || 'N/A'} />
                    <InfoBlock label="ICAO24" value={aircraft.icao24 || 'N/A'} />
                </CardContent>
            </Card>
        </div>
    )
}
