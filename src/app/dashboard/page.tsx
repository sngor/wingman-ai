'use client';

import { FlightDataDisplay } from '@/components/dashboard/flight-data-display';
import { CopilotInsights } from '@/components/dashboard/copilot-insights';
import { WatchdogMonitor } from '@/components/dashboard/watchdog-monitor';

export default function DashboardPage() {
  return (
    <div className="grid h-full w-full grid-cols-1 gap-6 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <FlightDataDisplay />
      </div>
      <div className="lg:col-span-2 flex flex-col gap-6">
        <CopilotInsights />
        <WatchdogMonitor />
      </div>
    </div>
  );
}
