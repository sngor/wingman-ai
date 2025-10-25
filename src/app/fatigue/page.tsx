'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Camera, AlertTriangle, VideoOff, BrainCircuit, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ChartContainer, ChartConfig, BarChart as BarChartComponent, Bar, XAxis, YAxis, CartesianGrid, ChartTooltip } from '@/components/ui/chart';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { analyzeFatigue, type FatigueAnalysisOutput } from '@/ai/flows/fatigue-analyzer-flow';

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
  const [lastAnalysis, setLastAnalysis] = useState<FatigueAnalysisOutput | null>(null);

  const stopAnalysis = useCallback(() => {
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }
    setIsAnalyzing(false);
  }, []);

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setHasCameraPermission(null);
    }
    stopAnalysis();
  }, [stopAnalysis]);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        toast({ variant: 'destructive', title: 'Camera Not Supported' });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCameraPermission(true);
        return stream;
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        setIsCameraEnabled(false);
        toast({ variant: 'destructive', title: 'Camera Access Denied' });
        return null;
      }
    };

    if (isCameraEnabled) {
      getCameraPermission().then((stream) => {
        if (stream) {
          startAnalysis();
        }
      });
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    }
  }, [isCameraEnabled, toast, stopCamera]);
  
  const performAnalysis = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || videoRef.current.paused || videoRef.current.ended) {
      return;
    }
    setIsAnalyzing(true);
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (!context) {
        setIsAnalyzing(false);
        return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageDataUri = canvas.toDataURL('image/jpeg', 0.8);

    try {
      const result = await analyzeFatigue({ imageDataUri });
      setLastAnalysis(result);
      
      setChartData(prevData => {
        const newTime = 'Now';
        const updatedData = prevData.map((d, i) => ({
            ...d,
            time: `-${(prevData.length - i) * (ANALYSIS_INTERVAL / 1000)}s`,
        }));
        
        const newData = [
          ...updatedData,
          {
            time: newTime,
            focus: result.focusScore,
          },
        ].slice(-MAX_DATA_COUNT);

        if (result.focusScore < 65 && !showAlert) {
          setShowAlert(true);
        } else if (result.focusScore >= 70 && showAlert) {
          setShowAlert(false);
        }

        return newData;
      });

    } catch (error) {
      console.error('Fatigue analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze video frame.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, [showAlert, toast]);

  const startAnalysis = useCallback(() => {
    stopAnalysis();
    performAnalysis(); // Perform initial analysis immediately
    analysisIntervalRef.current = setInterval(performAnalysis, ANALYSIS_INTERVAL);
  }, [stopAnalysis, performAnalysis]);


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Fatigue &amp; Focus Tracker</CardTitle>
          <CardDescription>
            Using non-intrusive AI analysis to predict fatigue spikes and help maintain peak cognitive performance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="max-w-3xl text-muted-foreground">
            Using your device's camera, C2P analyzes subtle changes in eye movement and facial cues. Your camera feed is processed to generate a focus score, and the image data is not stored.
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
            <CardDescription>Your camera is used for local, real-time AI analysis.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
              <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
              <canvas ref={canvasRef} className="hidden" />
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
                    {isAnalyzing ? (
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span>Analyzing frame...</span>
                        </div>
                    ) : lastAnalysis ? (
                        <p className="text-center italic">"{lastAnalysis.analysis}"</p>
                    ) : (
                        <p className="text-center text-muted-foreground">
                            {isCameraEnabled ? 'Waiting for first analysis...' : 'Enable camera to begin analysis.'}
                        </p>
                    )}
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
