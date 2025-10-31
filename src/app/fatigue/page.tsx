'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Camera, AlertTriangle, VideoOff, BrainCircuit, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ChartContainer, ChartConfig, BarChart as BarChartComponent, Bar, XAxis, YAxis, CartesianGrid, ChartTooltip } from '@/components/ui/chart';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { analyzeFocus } from '@/ai/flows/fatigue-analyzer-flow';
import { SessionLog } from '@/components/fatigue/session-log';
import { SessionSummary } from '@/components/fatigue/session-summary';

const chartConfig = {
  focus: {
    label: 'Focus Level',
    color: 'hsl(var(--accent))',
  },
} satisfies ChartConfig;

const MAX_DATA_COUNT = 20;
const ANALYSIS_INTERVAL = 5000; // 5 seconds

export type ChartDataPoint = {
  time: string;
  focus: number;
};

export type AnalysisLogEntry = { 
    focusScore: number;
    analysis: string;
    timestamp: Date 
};

export default function FatiguePage() {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isCameraEnabled, setIsCameraEnabled] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();
  
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [showAlert, setShowAlert] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<{ focusScore: number; analysis: string } | null>(null);
  const [analysisLog, setAnalysisLog] = useState<AnalysisLogEntry[]>([]);

  const captureFrame = (): string | null => {
    if (!videoRef.current || !canvasRef.current) return null;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    return canvas.toDataURL('image/jpeg');
  };

  const startAnalysis = () => {
    if (analysisIntervalRef.current) clearInterval(analysisIntervalRef.current);

    analysisIntervalRef.current = setInterval(async () => {
      setIsAnalyzing(true);
      const imageDataUri = captureFrame();
      if (!imageDataUri) {
        setIsAnalyzing(false);
        return;
      }

      try {
        const result = await analyzeFocus({ imageDataUri });

        let analysisText = result.analysis;
        if (result.focusScore < 65) {
          analysisText = "Significant lapse in focus detected. Consider a short break.";
          if (!showAlert) {
            setShowAlert(true);
            toast({
                variant: 'destructive',
                title: 'Cognitive Fatigue Alert',
                description: 'A significant decrease in focus has been detected.',
            });
          }
        } else {
          setShowAlert(false);
        }

        const newAnalysis = { focusScore: result.focusScore, analysis: analysisText, timestamp: new Date() };
        setLastAnalysis(newAnalysis);
        setAnalysisLog(prevLog => [newAnalysis, ...prevLog].slice(0, 100));

        setChartData((prevData) => {
          const newPoint: ChartDataPoint = {
            time: format(new Date(), 'HH:mm:ss'),
            focus: Math.round(result.focusScore),
          };
          return [...prevData.slice(Math.max(0, prevData.length - (MAX_DATA_COUNT - 1))), newPoint];
        });
      } catch (error) {
        console.error("Focus analysis failed:", error);
        toast({
          variant: 'destructive',
          title: 'Analysis Error',
          description: 'Could not analyze the image from the webcam.',
        });
      } finally {
        setIsAnalyzing(false);
      }
    }, ANALYSIS_INTERVAL);
  };

  const stopAnalysis = () => {
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }
    setIsAnalyzing(false);
  };
  
  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
           videoRef.current.onloadedmetadata = () => {
              if (isCameraEnabled) startAnalysis();
            }
        }
      } catch (err) {
        console.error('Camera error:', err);
        setHasCameraPermission(false);
        setIsCameraEnabled(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera access in your browser settings to use this feature.',
        });
      }
    };
    
    if (isCameraEnabled && !videoRef.current?.srcObject) {
      getCameraPermission();
    } else if (isCameraEnabled && videoRef.current?.srcObject) {
      startAnalysis();
    } else if (!isCameraEnabled) {
      stopAnalysis();
    }
    
    return () => {
       stopAnalysis();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCameraEnabled, toast]);


  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" />
      <Card>
        <CardHeader>
          <CardTitle>Fatigue &amp; Focus Tracker</CardTitle>
          <CardDescription>
            Using your device's camera, this feature uses AI to predict fatigue spikes and help maintain peak cognitive performance.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <p className="max-w-3xl text-muted-foreground">
                This feature uses your camera and a server-side AI model to provide privacy-preserving insights into your focus level. Snapshots are sent for analysis and are not stored.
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
            <CardDescription>Your camera feed is used for real-time AI analysis.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
              <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
              {!isCameraEnabled && hasCameraPermission !== false && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-muted-foreground bg-background/80">
                    <VideoOff className="h-10 w-10 mb-2"/>
                    <p>Camera is off.</p>
                </div>
              )}
               {hasCameraPermission === false && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-muted-foreground bg-background/80">
                        <VideoOff className="h-10 w-10 mb-2 text-destructive"/>
                        <p className="font-semibold text-destructive">Camera Access Denied</p>
                        <p className="text-sm">Enable camera access in your browser settings.</p>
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
                    <XAxis dataKey="time" tickLine={false} tickMargin={10} axisLine={false} />
                    <YAxis hide={true} domain={[0, 100]} />
                    <ChartTooltip
                        cursor={{ fill: 'hsl(var(--primary) / 0.1)' }}
                        content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                                return (
                                <div className="rounded-lg border bg-background/95 p-2 shadow-lg backdrop-blur-sm">
                                    <div className="flex flex-col">
                                        <span className="text-xs uppercase text-muted-foreground">{payload[0].payload.time}</span>
                                        <span className="font-bold text-lg text-foreground">{payload[0].value}% Focus</span>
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
                <CardContent className="flex items-center justify-center text-center">
                    {lastAnalysis ? (
                        <div className="space-y-2">
                             <p className="text-3xl font-bold">{lastAnalysis.focusScore}% Focus</p>
                             <p className="text-sm text-muted-foreground italic">"{lastAnalysis.analysis}"</p>
                        </div>
                    ) : isCameraEnabled ? (
                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <Loader2 className="animate-spin h-6 w-6" />
                            <p>{isAnalyzing ? 'Analyzing...' : 'Performing initial analysis...'}</p>
                        </div>
                    ): (
                        <p className="text-muted-foreground">
                            Enable camera to begin analysis.
                        </p>
                    )}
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
        <SessionLog analysisLog={analysisLog} isCameraEnabled={isCameraEnabled} />
        <SessionSummary analysisLog={analysisLog} analysisIntervalMs={ANALYSIS_INTERVAL} />
      </div>
    </div>
  );
}
