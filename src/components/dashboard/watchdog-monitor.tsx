
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, PlaneTakeoff, BellOff, Bell, PlaneLanding, Plane, ArrowDown, Cruise, Loader2 } from 'lucide-react';
import type { ProcessedFlightData } from '@/ai/flows/flight-tracker-flow';
import { Skeleton } from '../ui/skeleton';

type FlightPhase = "Pre-Flight" | "Takeoff" | "Climb" | "Cruise" | "Descent" | "Landed";

interface MonitoredItem {
    id: string;
    label: string;
    status: 'pending' | 'complete';
}

const phaseConfig: Record<FlightPhase, { icon: React.ElementType, items: MonitoredItem[] }> = {
    "Pre-Flight": { icon: Plane, items: [] },
    "Takeoff": {
        icon: PlaneTakeoff,
        items: [
            { id: 'gear', label: 'Landing Gear Up', status: 'pending' },
        ]
    },
    "Climb": {
        icon: PlaneTakeoff,
        items: [
            { id: 'flaps', label: 'Flaps Retracted', status: 'pending' },
            { id: 'lights', label: 'Landing Lights Off (>10k ft)', status: 'pending' },
        ]
    },
    "Cruise": {
        icon: Cruise,
        items: [
            { id: 'fuel', label: 'Periodic Fuel Check', status: 'pending' },
            { id: 'systems', label: 'Engine Instruments Monitor', status: 'pending' },
        ]
    },
    "Descent": {
        icon: ArrowDown,
        items: [
            { id: 'briefing', label: 'Approach Briefing Complete', status: 'pending' },
            { id: 'lights_on', label: 'Landing Lights On (<10k ft)', status: 'pending' },
        ]
    },
    "Landed": {
        icon: PlaneLanding,
        items: [
            { id: 'flaps_up', label: 'Flaps Retracted', status: 'pending' },
            { id: 'strobes_off', label: 'Strobe Lights Off', status: 'pending' },
        ]
    },
};

function getFlightPhase(flightData: ProcessedFlightData | null): FlightPhase {
    if (!flightData || !flightData.live) return "Pre-Flight";

    const { altitude, is_ground } = flightData.live;

    if (is_ground) {
        if (flightData.flight.status === 'landed') return "Landed";
        return "Pre-Flight";
    }

    // Crude vertical speed detection - not available from API, so we'll simulate based on altitude bands
    if (altitude < 3000) return "Takeoff";
    if (altitude >= 3000 && altitude < 15000) return "Climb";
    if (altitude >= 15000) return "Cruise"; // Assume cruise above 15,000ft for demo
    
    // Descent logic would be more complex, relying on change in altitude
    // For now, this is a simplified demonstration
    return "Cruise";
}


interface WatchdogMonitorProps {
    flightData: ProcessedFlightData | null;
    isLoading: boolean;
}

export function WatchdogMonitor({ flightData, isLoading }: WatchdogMonitorProps) {
    const flightPhase = getFlightPhase(flightData);
    const config = phaseConfig[flightPhase];
    const PhaseIcon = config.icon;

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ShieldCheck className="text-accent" />
                        Watchdog Monitor
                    </CardTitle>
                    <CardDescription>Monitors for missed critical flight parameters.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="flex items-center justify-center h-24">
                        <Loader2 className="animate-spin text-muted-foreground" />
                     </div>
                </CardContent>
            </Card>
        )
    }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="text-accent" />
            Watchdog Monitor
        </CardTitle>
        <CardDescription>Monitors for missed critical flight parameters.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3 rounded-lg bg-secondary/50 p-3">
          <PhaseIcon className="h-6 w-6 flex-shrink-0 text-muted-foreground" />
          <div>
            <p className="font-semibold">Current Phase: {flightPhase}</p>
            <p className="text-sm text-muted-foreground">Monitoring for {flightPhase.toLowerCase()} actions.</p>
          </div>
        </div>
        
        {config.items.length > 0 ? (
            <div className="space-y-3">
                <h4 className="font-medium text-sm text-muted-foreground">Pending Items:</h4>
                {config.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                        <p>{item.label}</p>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            {item.status === 'pending' ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4 text-accent" />}
                            <span>{item.status === 'pending' ? 'Armed' : 'Notified'}</span>
                        </div>
                    </div>
                ))}
            </div>
        ) : (
             <div className="text-sm text-center text-muted-foreground py-4">
                No critical items to monitor for this phase.
            </div>
        )}

         <p className="text-xs text-muted-foreground text-center pt-4">
            This is a passive monitoring tool. Alerts are delayed to avoid distraction during critical phases.
        </p>
      </CardContent>
    </Card>
  );
}
