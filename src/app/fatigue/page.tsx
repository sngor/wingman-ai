'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Camera, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ChartContainer, ChartConfig, BarChart as BarChartComponent, Bar, XAxis, YAxis, CartesianGrid, ChartTooltip } from '@/components/ui/chart';
import { useToast } from '@/hooks/use-toast';

const chartConfig = {
  focus: {
    label: 'Focus Level',
    color: 'hsl(var(--accent))',
  },
} satisfies ChartConfig;

const INITIAL_DATA_COUNT = 10;
const MAX_DATA_COUNT = 20;

export default function FatiguePage() {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();
  const [chartData, setChartData] = useState(() => {
    return Array.from({ length: INITIAL_DATA_COUNT }, (_, i) => ({
      time: `-${(INITIAL_DATA_COUNT - i - 1) * 2}s`,
      focus: Math.floor(Math.random() * 20) + 75,
    }));
  });
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error('Camera API not available in this browser.');
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Not Supported',
          description: 'Your browser does not support camera access.',
        });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCameraPermission(true);
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions to use this feature.',
        });
      }
    };

    getCameraPermission();

    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [toast]);

  useEffect(() => {
    const interval = setInterval(() => {
      setChartData(prevData => {
        const lastRecord = prevData[prevData.length - 1];
        const lastFocus = lastRecord ? lastRecord.focus : 75;
        const newFocus = Math.max(
          40,
          Math.min(100, lastFocus + (Math.random() - 0.55) * 15)
        );

        if (newFocus < 65 && !showAlert) {
          setShowAlert(true);
        } else if (newFocus >= 70 && showAlert) {
          setShowAlert(false);
        }

        const newTime = 'Now';
        const updatedData = prevData.map(d => ({ ...d, time: d.time.startsWith('Now') ? '' : d.time }));
        
        const newData = [
          ...updatedData,
          {
            time: newTime,
            focus: Math.round(newFocus),
          },
        ].slice(-MAX_DATA_COUNT);

        return newData.map((d, i) => {
            if (d.time === 'Now') return d;
            const secondsAgo = (newData.length - 1 - i) * 2;
            return { ...d, time: `-${secondsAgo}s` };
        });

      });
    }, 2000);

    return () => clearInterval(interval);
  }, [showAlert]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Fatigue &amp; Focus Tracker</CardTitle>
          <CardDescription>
            Using non-intrusive methods to predict fatigue spikes and help maintain peak cognitive performance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="max-w-3xl">
            Using your device's camera, C2P can analyze subtle changes in eye movement and blink rate. This data, optionally combined with data from a connected wearable, helps predict upcoming fatigue, allowing for proactive mitigation. Your camera feed is processed locally and never leaves your device.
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
              <BarChartComponent data={chartData} accessibilityLayer margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
                <XAxis dataKey="time" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(value, index) => {
                    if (value === 'Now' || index % 2 === 0) return value;
                    return '';
                }}/>
                <YAxis hide={true} domain={[40, 100]} />
                 <ChartTooltip
                    cursor={{ fill: 'hsl(var(--primary) / 0.1)' }}
                    content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                            return (
                            <div className="rounded-lg border bg-background/90 backdrop-blur-sm p-2 shadow-lg">
                                <div className="grid grid-cols-2 gap-2">
                                <div className="flex flex-col">
                                    <span className="text-[0.70rem] uppercase text-muted-foreground">Focus</span>
                                    <span className="font-bold text-foreground">{payload[0].value}%</span>
                                </div>
                                </div>
                            </div>
                            )
                        }
                        return null
                    }}
                />
                <Bar dataKey="focus" fill="var(--color-focus)" radius={4} />
              </BarChartComponent>
            </ChartContainer>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="text-accent" /> Live Camera Feed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
                <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
                {hasCameraPermission === false && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-muted-foreground bg-background/80">
                        <Camera className="h-10 w-10 mb-2"/>
                        <p>Camera access denied.</p>
                        <p className="text-xs">Please enable camera permissions in your browser.</p>
                    </div>
                )}
                 {hasCameraPermission === null && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-muted-foreground bg-background/80">
                        <Camera className="h-10 w-10 mb-2"/>
                        <p>Awaiting camera permission...</p>
                    </div>
                )}
              </div>
            </CardContent>
          </Card>
          
          {showAlert && (
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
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
          )}

        </div>
      </div>
    </div>
  );
}
