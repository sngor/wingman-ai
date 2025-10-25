'use client';

import { FlightDataDisplay } from '@/components/dashboard/flight-data-display';
import { CopilotInsights } from '@/components/dashboard/copilot-insights';
import { WatchdogMonitor } from '@/components/dashboard/watchdog-monitor';

export default function DashboardPage() {
  return (
    <div className="grid h-full w-full grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <FlightDataDisplay />
      </div>
      <div className="lg:col-span-1 flex flex-col gap-6">
        <CopilotInsights />
      </div>
      <div className="lg:col-span-1 flex flex-col gap-6">
        <WatchdogMonitor />
      </div>
    </div>
  );
}
