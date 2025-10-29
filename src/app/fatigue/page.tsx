
'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Camera, AlertTriangle, VideoOff, BrainCircuit, Loader2, List, ClipboardCheck, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ChartContainer, ChartConfig, BarChart as BarChartComponent, Bar, XAxis, YAxis, CartesianGrid, ChartTooltip } from '@/components/ui/chart';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';

const chartConfig = {
  focus: {
    label: 'Focus Level',
    color: 'hsl(var(--accent))',
  },
} satisfies ChartConfig;

const MAX_DATA_COUNT = 20;
const ANALYSIS_INTERVAL = 10000; // 10 seconds

type ChartDataPoint = {
  time: string;
  focus: number;
};

type AnalysisLogEntry = { 
    focusScore: number;
    analysis: string;
    timestamp: Date 
};

export default function FatiguePage() {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isCameraEnabled, setIsCameraEnabled] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();
  
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [showAlert, setShowAlert] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<Omit<AnalysisLogEntry, 'timestamp'> | null>(null);
  const [analysisLog, setAnalysisLog] = useState<AnalysisLogEntry[]>([]);
  const [isApiAvailable, setIsApiAvailable] = useState(false); // Default to false

  useEffect(() => {
    // Since the package is removed, the API is never available.
    setIsApiAvailable(false);
  }, []);
  
  useEffect(() => {
    const getCameraPermission = async () => {
      if (!isApiAvailable) return;
      // ... camera permission logic would go here
    };

    if (isCameraEnabled) {
      getCameraPermission();
    } else if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
    }
  }, [isCameraEnabled, isApiAvailable]);
  
  const sessionSummary = (() => {
      if (analysisLog.length === 0) {
          return null;
      }
      const totalScore = analysisLog.reduce((sum, log) => sum + log.focusScore, 0);
      const averageScore = totalScore / analysisLog.length;
      const alerts = analysisLog.filter(log => log.focusScore < 65).length;
      const duration = (analysisLog.length * ANALYSIS_INTERVAL) / 1000;

      return {
          averageScore: Math.round(averageScore),
          alerts,
          duration,
      }
  })();


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Fatigue &amp; Focus Tracker</CardTitle>
          <CardDescription>
            Using non-intrusive on-device AI to predict fatigue spikes and help maintain peak cognitive performance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isApiAvailable ? (
             <Alert variant="destructive">
                <Info className="h-4 w-4" />
                <AlertTitle>On-Device AI Not Available</AlertTitle>
                <AlertDescription>
                    This feature is currently unavailable because the required on-device AI package could not be loaded. Please check for environment updates or contact support.
                </AlertDescription>
            </Alert>
          ): (
            <p className="max-w-3xl text-muted-foreground">
                This feature uses Chrome's built-in AI. Your camera feed is processed locally on your device to generate a focus score. The image data never leaves your computer, ensuring complete privacy.
            </p>
          )}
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
                        disabled={!isApiAvailable}
                    />
                    <Label htmlFor="camera-toggle">{isCameraEnabled ? 'On' : 'Off'}</Label>
                </div>
            </div>
            <CardDescription>Your camera is used for local, on-device AI analysis.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
              <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
              {!isApiAvailable ? (
                 <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-muted-foreground bg-background/80">
                    <VideoOff className="h-10 w-10 mb-2"/>
                    <p className="font-semibold">Feature Disabled</p>
                    <p className="text-sm">On-device AI is not available.</p>
                </div>
              ) : !isCameraEnabled && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-muted-foreground bg-background/80">
                    <VideoOff className="h-10 w-10 mb-2"/>
                    <p>Camera is off.</p>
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
                <CardDescription>Real-time analysis of your focus level, updated every {ANALYSIS_INTERVAL / 1000} seconds.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[200px] w-full">
                <BarChartComponent data={chartData} accessibilityLayer margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
                    <XAxis dataKey="time" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(value) => {
                        if (value === 'Now' || value.endsWith('0s')) return value;
                        return '';
                    }}/>
                    <YAxis hide={true} domain={[0, 100]} />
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

            <Card className="min-h-[140px]">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BrainCircuit className="text-accent" /> AI Analysis
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-center">
                    <p className="text-center text-muted-foreground">
                        {isApiAvailable ? 'Enable camera to begin analysis.' : 'AI Analysis is currently disabled.'}
                    </p>
                </CardContent>
            </Card>
        </div>
      </div>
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><List className="text-accent" /> Session Log</CardTitle>
                <CardDescription>A running log of all fatigue analysis events during this session.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-64 pr-4">
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                        <p>Analysis is disabled.</p>
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><ClipboardCheck className="text-accent" /> Session Summary</CardTitle>
                <CardDescription>An overview of your cognitive performance this session.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="flex h-full min-h-[150px] items-center justify-center text-muted-foreground">
                    <p>No data to summarize.</p>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
