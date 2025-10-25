import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Eye, Camera, Activity } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ChartContainer, ChartConfig, BarChart as BarChartComponent, Bar, XAxis, YAxis, CartesianGrid } from '@/components/ui/chart';

const chartData = [
  { time: '-30min', focus: 88 },
  { time: '-20min', focus: 85 },
  { time: '-10min', focus: 72 },
  { time: 'Now', focus: 65 },
];

const chartConfig = {
  focus: {
    label: 'Focus Level',
    color: 'hsl(var(--accent))',
  },
} satisfies ChartConfig;

export default function FatiguePage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Fatigue &amp; Focus Tracker</CardTitle>
          <CardDescription>
            This feature uses non-intrusive methods to predict fatigue spikes and helps you maintain peak cognitive performance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Using your device's camera (with your explicit permission) or data from a connected wearable, C2P can analyze subtle changes in eye movement, blink rate, and heart rate variability. This data helps predict upcoming fatigue, allowing for proactive mitigation.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart className="text-accent" /> Cognitive Focus Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <BarChartComponent data={chartData} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="time" tickLine={false} tickMargin={10} axisLine={false} />
                <YAxis hide={true} domain={[0, 100]}/>
                <Bar dataKey="focus" fill="var(--color-focus)" radius={4} />
              </BarChartComponent>
            </ChartContainer>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="text-accent" /> Data Sources
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-around">
                <div className="text-center text-muted-foreground">
                    <Eye className="h-10 w-10 mx-auto mb-2"/>
                    <p>Blink Rate Analysis</p>
                </div>
                <div className="text-center text-muted-foreground">
                    <Activity className="h-10 w-10 mx-auto mb-2"/>
                    <p>HRV from Wearable</p>
                </div>
            </CardContent>
          </Card>

           <Alert variant="destructive">
            <Eye className="h-4 w-4" />
            <AlertTitle>Fatigue Alert</AlertTitle>
            <AlertDescription>
                Decreased focus trend detected. Consider mitigation checklist:
                <ul className="list-disc pl-5 mt-2">
                    <li>Perform a cognitive reset task.</li>
                    <li>Engage in a short hand-flown segment.</li>
                    <li>Hydrate.</li>
                </ul>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
