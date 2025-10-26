
'use client';

import { Progress } from '@/components/ui/progress';
import { PlaneTakeoff, PlaneLanding, Clock, Hourglass } from 'lucide-react';
import { formatDuration, intervalToDuration } from 'date-fns';

interface FlightProgressProps {
  progressPercentage: number;
  elapsed: number;
  total: number;
}

export function FlightProgress({ progressPercentage, elapsed, total }: FlightProgressProps) {
    const formatMinutes = (minutes: number) => {
        if (minutes < 0) return '0h 0m';
        const duration = intervalToDuration({ start: 0, end: minutes * 60 * 1000 });
        return formatDuration(duration, { format: ['hours', 'minutes'] });
    }
  return (
    <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
        <div className="flex justify-between items-center text-sm font-medium">
            <div className="flex items-center gap-2">
                <PlaneTakeoff className="h-5 w-5 text-muted-foreground" />
                <span>Departure</span>
            </div>
            <div className="flex items-center gap-2">
                <span>Arrival</span>
                <PlaneLanding className="h-5 w-5 text-muted-foreground" />
            </div>
        </div>
      <Progress value={progressPercentage} />
      <div className="flex justify-between items-center text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            <span>Elapsed: {formatMinutes(elapsed)}</span>
        </div>
         <div className="flex items-center gap-1.5">
            <Hourglass className="h-3.5 w-3.5" />
            <span>Total Flight: {formatMinutes(total)}</span>
        </div>
      </div>
    </div>
  );
}
