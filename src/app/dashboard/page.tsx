
'use client';

import { FlightDataDisplay } from '@/components/dashboard/flight-data-display';
import { WatchdogMonitor } from '@/components/dashboard/watchdog-monitor';
import { NewsFeed } from '@/components/dashboard/news-feed';

export default function DashboardPage() {
  return (
    <div className="grid h-full w-full grid-cols-1 items-start gap-6 lg:grid-cols-2">
      <div className="lg:col-span-2 flex flex-col gap-6">
        <FlightDataDisplay />
      </div>
       <div className="flex flex-col gap-6">
          <WatchdogMonitor />
          <NewsFeed />
        </div>
    </div>
  );
}
