
'use client';

import { useState, useEffect } from 'react';
import { FlightDataDisplay } from '@/components/dashboard/flight-data-display';
import { WatchdogMonitor } from '@/components/dashboard/watchdog-monitor';
import { NewsFeed } from '@/components/dashboard/news-feed';
import { useAviationStackApiKey } from '@/hooks/use-aviationstack-api-key';
import { getFlightData } from '@/lib/services/flight-service';
import { processFlightData, type ProcessedFlightData } from '@/ai/flows/flight-tracker-flow';

export default function DashboardPage() {
  const { apiKey, isApiKeySet } = useAviationStackApiKey();
  const [flightData, setFlightData] = useState<ProcessedFlightData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isApiKeySet) {
      setIsLoading(false);
      return;
    }

    async function fetchLiveFlightData() {
      setIsLoading(true);
      setError(null);
      try {
        // Attempt to get a common flight, if not active or found, try another one
        const rawData = await getFlightData('AA100', apiKey!);
        if (!rawData || !rawData.data || rawData.data.length === 0 || rawData.data[0].flight_status !== 'active') {
           const backupData = await getFlightData('UA123', apiKey!);
             if (!backupData || !backupData.data || backupData.data.length === 0 || backupData.data[0].flight_status !== 'active') {
                // Instead of throwing an error, we'll just set flight data to null
                // The UI will handle showing a helpful message
                setFlightData(null);
                return;
            }
           const processed = await processFlightData(backupData);
           setFlightData(processed);
           return;
        }
        
        const processed = await processFlightData(rawData);
        setFlightData(processed);
      } catch (err: any) {
        // We catch the error but don't set a blocking error message
        // The UI will handle the 'flightData is null' case gracefully
        console.error(err);
        setFlightData(null);
      } finally {
        setIsLoading(false);
      }
    }

    fetchLiveFlightData();
  }, [isApiKeySet, apiKey]);

  return (
    <div className="grid h-full w-full grid-cols-1 items-start gap-6 lg:grid-cols-2">
      <div className="lg:col-span-2 flex flex-col gap-6">
        <FlightDataDisplay 
            flightData={flightData} 
            isLoading={isLoading} 
            isApiKeySet={isApiKeySet} 
        />
      </div>
       <div className="flex flex-col gap-6">
          <WatchdogMonitor flightData={flightData} isLoading={isLoading} />
          <NewsFeed />
        </div>
    </div>
  );
}
