
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, PlaneTakeoff, BellOff } from 'lucide-react';

const monitoredItems = [
    { id: 'flaps', label: 'Flaps Retracted', phase: 'After Takeoff', status: 'pending' },
    { id: 'gear', label: 'Landing Gear Up', phase: 'After Takeoff', status: 'pending' },
    { id: 'lights', label: 'Landing Lights Off', phase: 'Climb > 10,000ft', status: 'pending' },
];

export function WatchdogMonitor() {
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
          <PlaneTakeoff className="h-6 w-6 flex-shrink-0 text-muted-foreground" />
          <div>
            <p className="font-semibold">Current Phase: Takeoff</p>
            <p className="text-sm text-muted-foreground">Monitoring for post-takeoff actions.</p>
          </div>
        </div>
        <div className="space-y-3">
            <h4 className="font-medium text-sm text-muted-foreground">Pending Items:</h4>
            {monitoredItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                    <p>{item.label}</p>
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <BellOff className="h-4 w-4" />
                        <span>Armed</span>
                    </div>
                </div>
            ))}
        </div>
         <p className="text-xs text-muted-foreground text-center pt-4">
            This is a passive monitoring tool. Alerts are delayed to avoid distraction during critical phases.
        </p>
      </CardContent>
    </Card>
  );
}
