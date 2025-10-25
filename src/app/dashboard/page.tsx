import { FlightDataDisplay } from '@/components/dashboard/flight-data-display';
import { CopilotInsights } from '@/components/dashboard/copilot-insights';

export default function DashboardPage() {
  return (
    <div className="grid h-full w-full grid-cols-1 gap-6 lg:grid-cols-2">
      <FlightDataDisplay />
      <CopilotInsights />
    </div>
  );
}
