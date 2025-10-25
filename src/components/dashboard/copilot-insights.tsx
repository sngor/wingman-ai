import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ShieldAlert, CloudDrizzle, Info } from 'lucide-react';

export function CopilotInsights() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>C2P Insights</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Watchdog Alert: Flaps</AlertTitle>
          <AlertDescription>
            Approach flaps not set. Altitude below 1500 ft AGL.
          </AlertDescription>
        </Alert>

        <Alert>
          <CloudDrizzle className="h-4 w-4 text-accent" />
          <AlertTitle>Weather Update</AlertTitle>
          <AlertDescription>
            Destination METAR updated. Moderate turbulence reported below 8,000 ft.
          </AlertDescription>
        </Alert>

        <Alert>
          <Info className="h-4 w-4 text-accent" />
          <AlertTitle>Procedural Reminder</AlertTitle>
          <AlertDescription>
            ILS frequency for RWY 28R at destination is 110.3 MHz.
          </AlertDescription>
        </Alert>

        <div className="pt-4 text-center text-sm text-muted-foreground">
          <p>All systems nominal. Monitoring...</p>
        </div>
      </CardContent>
    </Card>
  );
}
