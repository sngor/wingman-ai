
'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Camera, AlertTriangle, VideoOff } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ChartContainer, ChartConfig, BarChart as BarChartComponent, Bar, XAxis, YAxis, CartesianGrid, ChartTooltip } from '@/components/ui/chart';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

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
  const [isCameraEnabled, setIsCameraEnabled] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();
  const [chartData, setChartData] = useState(() => {
    // Initialize with a slightly decreasing trend
    let lastFocus = 95;
    return Array.from({ length: INITIAL_DATA_COUNT }, (_, i) => {
      lastFocus = Math.max(70, lastFocus - Math.random() * 2);
      return {
        time: `-${(INITIAL_DATA_COUNT - i - 1) * 2}s`,
        focus: Math.round(lastFocus),
      };
    });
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
        setIsCameraEnabled(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions to use this feature.',
        });
      }
    };

    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
            setHasCameraPermission(null);
        }
    }

    if (isCameraEnabled) {
      getCameraPermission();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    }
  }, [isCameraEnabled, toast]);

  useEffect(() => {
    const interval = setInterval(() => {
      setChartData(prevData => {
        const lastRecord = prevData[prevData.length - 1];
        const lastFocus = lastRecord ? lastRecord.focus : 85;
        
        // Simulate a more realistic decline with some variability
        const newFocus = Math.max(
          40, // Floor value
          Math.min(100, lastFocus + (Math.random() - 0.55) * 10) // More downward bias
        );

        if (newFocus < 65 && !showAlert) {
          setShowAlert(true);
        } else if (newFocus >= 70 && showAlert) {
          setShowAlert(false);
        }

        const newTime = 'Now';
        // Keep previous data points, just update their time labels
        const updatedData = prevData.map((d, i) => ({
            ...d,
            time: `-${(prevData.length - i) * 2}s`,
        }));
        
        const newData = [
          ...updatedData,
          {
            time: newTime,
            focus: Math.round(newFocus),
          },
        ].slice(-MAX_DATA_COUNT);

        return newData;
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
          <p className="max-w-3xl text-muted-foreground">
            Using your device's camera, C2P can analyze subtle changes in eye movement and blink rate. This data, optionally combined with data from a connected wearable, helps predict upcoming fatigue, allowing for proactive mitigation. Your camera feed is processed locally and never leaves your device.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
             <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                <Camera className="text-accent" /> Live Camera Feed
                </CardTitle>
                <div className="flex items-center space-x-2">
                    <Switch
                        id="camera-toggle"
                        checked={isCameraEnabled}
                        onCheckedChange={setIsCameraEnabled}
                    />
                    <Label htmlFor="camera-toggle">{isCameraEnabled ? 'On' : 'Off'}</Label>
                </div>
            </div>
            <CardDescription>Your camera is used for local analysis.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
              <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
              {!isCameraEnabled && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-muted-foreground bg-background/80">
                    <VideoOff className="h-10 w-10 mb-2"/>
                    <p>Camera is off.</p>
                </div>
              )}
              {isCameraEnabled && hasCameraPermission === false && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-muted-foreground bg-background/80">
                      <Camera className="h-10 w-10 mb-2"/>
                      <p>Camera access denied.</p>
                      <p className="text-xs">Please enable camera permissions in your browser.</p>
                  </div>
              )}
               {isCameraEnabled && hasCameraPermission === null && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-muted-foreground bg-background/80">
                      <Camera className="h-10 w-10 mb-2"/>
                      <p>Awaiting camera permission...</p>
                  </div>
              )}
            </div>
          </CardContent>
        </Card>
        
        <div className="space-y-6">
            <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                <BarChart className="text-accent" /> Cognitive Focus Trend
                </CardTitle>
                <CardDescription>Real-time analysis of your focus level.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[200px] w-full">
                <BarChartComponent data={chartData} accessibilityLayer margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
                    <XAxis dataKey="time" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(value) => {
                        if (value === 'Now' || value.endsWith('0s')) return value;
                        return '';
                    }}/>
                    <YAxis hide={true} domain={[40, 100]} />
                    <ChartTooltip
                        cursor={{ fill: 'hsl(var(--primary) / 0.1)' }}
                        content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                                return (
                                <div className="rounded-lg border bg-background/95 p-2 shadow-lg backdrop-blur">
                                    <div className="flex flex-col">
                                        <span className="text-xs uppercase text-muted-foreground">Focus Level</span>
                                        <span className="font-bold text-lg text-foreground">{payload[0].value}%</span>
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

            {showAlert && (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Cognitive Fatigue Alert</AlertTitle>
                    <AlertDescription>
                        A significant decrease in focus has been detected. Consider the following mitigation checklist:
                        <ul className="list-disc pl-5 mt-2 space-y-1">
                            <li>Perform a cognitive reset task (e.g., controlled breathing).</li>
                            <li>If on autopilot, engage in a short hand-flown segment.</li>
                            <li>Ensure you are adequately hydrated.</li>
                        </ul>
                    </AlertDescription>
                </Alert>
            )}
        </div>
      </div>
    </div>
  );
}
