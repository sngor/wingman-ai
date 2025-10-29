
'use client';

import { FlightDataDisplay } from '@/components/dashboard/flight-data-display';
import { CopilotInsights } from '@/components/dashboard/copilot-insights';
import { WatchdogMonitor } from '@/components/dashboard/watchdog-monitor';
import { NewsFeed } from '@/components/dashboard/news-feed';

export default function DashboardPage() {
  return (
    <div className="grid h-full w-full grid-cols-1 items-start gap-6 lg:grid-cols-3 xl:grid-cols-4">
      <div className="lg:col-span-2 xl:col-span-3">
        <FlightDataDisplay />
      </div>
      <div className="lg:col-span-1 xl:col-span-1 flex flex-col gap-6">
        <CopilotInsights />
      </div>
      <div className="lg:col-span-3 xl:col-span-4 grid grid-cols-1 md:grid-cols-2 gap-6">
        <WatchdogMonitor />
        <NewsFeed />
      </div>
    </div>
  );
}
