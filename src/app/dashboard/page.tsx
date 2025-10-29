
'use client';

import { FlightDataDisplay } from '@/components/dashboard/flight-data-display';
import { CopilotInsights } from '@/components/dashboard/copilot-insights';
import { WatchdogMonitor } from '@/components/dashboard/watchdog-monitor';
import { FlightDataProvider } from '@/lib/flight-data-provider';

export default function DashboardPage() {
  return (
    <FlightDataProvider>
      <div className="grid h-full w-full grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FlightDataDisplay />
        </div>
        <div className="lg:col-span-1 flex flex-col gap-6">
          <CopilotInsights />
          <WatchdogMonitor />
        </div>
      </div>
    </FlightDataProvider>
  );
}
