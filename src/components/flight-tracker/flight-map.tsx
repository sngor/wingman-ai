
'use client';

import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { TrackFlightOutput } from '@/ai/flows/flight-tracker-flow';
import { Plane, MapPin } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

interface FlightMapProps {
  flightData: TrackFlightOutput;
}

// Function to convert longitude to X coordinate
const lonToX = (lon: number, width: number) => ((lon + 180) / 360) * width;

// Mercator projection for latitude to Y coordinate
const latToY = (lat: number, height: number) => {
  const mercatorN = Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 180 / 2));
  return height / 2 - (mercatorN * height) / (2 * Math.PI);
};

export function FlightMap({ flightData }: FlightMapProps) {
  const mapImage = PlaceHolderImages.find((img) => img.id === 'flight-tracker-map');

  const { departure, arrival, live } = flightData;
  const planeRotation = live.direction - 90;

  const width = 800; // Intrinsic width of the SVG
  const height = 400; // Intrinsic height of the SVG

  const startX = lonToX(departure.lon, width);
  const startY = latToY(departure.lat, height);
  const endX = lonToX(arrival.lon, width);
  const endY = latToY(arrival.lat, height);

  const planeX = lonToX(live.longitude, width);
  const planeY = latToY(live.latitude, height);

  // Great-circle path calculation (simplified for SVG)
  const dx = endX - startX;
  const dy = endY - startY;
  const controlX = (startX + endX) / 2 + dy * 0.2;
  const controlY = (startY + endY) / 2 - dx * 0.2;
  const pathData = `M${startX},${startY} Q${controlX},${controlY} ${endX},${endY}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aircraft Location</CardTitle>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
            <div className="relative aspect-[2/1] w-full overflow-hidden rounded-lg border bg-blue-900/20">
                {mapImage && (
                    <Image
                    src={mapImage.imageUrl}
                    alt={mapImage.description}
                    fill
                    style={{ objectFit: 'cover' }}
                    className="opacity-30"
                    data-ai-hint={mapImage.imageHint}
                    priority
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent" />
                <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 h-full w-full">
                    {/* Flight Path */}
                    <path d={pathData} stroke="hsl(var(--primary))" strokeWidth="2" fill="none" strokeDasharray="4 6" />

                    {/* Departure Pin */}
                    <Tooltip>
                    <TooltipTrigger asChild>
                        <g transform={`translate(${startX}, ${startY})`} className="cursor-pointer">
                        <MapPin className="h-6 w-6 text-foreground drop-shadow-md" fill="hsl(var(--secondary))" strokeWidth={1.5}/>
                        </g>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{departure.airport} ({departure.iata})</p>
                    </TooltipContent>
                    </Tooltip>

                    {/* Arrival Pin */}
                    <Tooltip>
                    <TooltipTrigger asChild>
                        <g transform={`translate(${endX}, ${endY})`} className="cursor-pointer">
                        <MapPin className="h-6 w-6 text-foreground drop-shadow-md" fill="hsl(var(--primary))" strokeWidth={1.5}/>
                        </g>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{arrival.airport} ({arrival.iata})</p>
                    </TooltipContent>
                    </Tooltip>


                    {/* Plane Icon */}
                    {live.latitude && live.longitude && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                        <g transform={`translate(${planeX}, ${planeY})`}>
                            <Plane
                            className="h-8 w-8 text-accent drop-shadow-lg transition-all duration-1000 ease-linear"
                            style={{ transform: `rotate(${planeRotation}deg) translate(-16px, -16px)` }}
                            strokeWidth={2}
                            />
                        </g>
                        </TooltipTrigger>
                        <TooltipContent>
                        <p>{flightData.status} - {(live.altitude * 3.28084).toFixed(0)} ft</p>
                        </TooltipContent>
                    </Tooltip>
                    )}
                </svg>
            </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
