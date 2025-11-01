
'use client';

import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Skeleton } from '../ui/skeleton';
import { Plane, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import Link from 'next/link';

interface FlightMapProps {
    isLoading: boolean;
    latitude?: number | null;
    longitude?: number | null;
}

export function FlightMap({ isLoading, latitude, longitude }: FlightMapProps) {
    const mapImage = PlaceHolderImages.find((img) => img.id === 'map-background');

    const positionX = longitude ? (longitude + 180) / 360 * 100 : 50;
    const positionY = latitude ? (90 - latitude) / 180 * 100 : 50;

    if (isLoading) {
        return <Skeleton className="w-full h-full" />;
    }

    return (
        <>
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
            
            {latitude && longitude ? (
                 <div
                    className="absolute transition-all duration-1000 ease-linear"
                    style={{
                        left: `${positionX}%`,
                        top: `${positionY}%`,
                        transform: 'translate(-50%, -50%)',
                    }}
                >
                    <Plane className="w-6 h-6 text-accent animate-pulse" />
                </div>
            ): (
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
            )}
        </>
    );
}
