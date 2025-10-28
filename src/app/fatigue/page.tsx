
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  createPrompt,
  isPromptAPIAvailable,
  PromptSession,
} from '@google-ai/prompt-api';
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const sessionRef = useRef<PromptSession | null>(null);
  const { toast } = useToast();
  
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [showAlert, setShowAlert] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<Omit<AnalysisLogEntry, 'timestamp'> | null>(null);
  const [analysisLog, setAnalysisLog] = useState<AnalysisLogEntry[]>([]);
  const [isApiAvailable, setIsApiAvailable] = useState(true);

  useEffect(() => {
    if (!isPromptAPIAvailable()) {
      setIsApiAvailable(false);
    }
  }, []);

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
    }
    stopAnalysis();
  }, [stopAnalysis]);
  
  const performAnalysis = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || videoRef.current.paused || videoRef.current.ended || videoRef.current.videoWidth === 0 || !sessionRef.current) {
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
       const prompt =
        'Analyze the provided image of a pilot. Look for indicators like eye closure (PERCLOS), blink rate, head position, and yawning. Based on your analysis, provide a "focusScore" from 0 (very fatigued) to 100 (fully alert), and a brief, one-sentence "analysis" summarizing your key observation. Return only a JSON object with `focusScore` and `analysis` keys.';

      const result = await sessionRef.current.prompt(prompt, { image: imageDataUri });
      const jsonResult = JSON.parse(result.replace(/```json\n?/, '').replace(/```$/, ''));
      
      const analysisResult = {
          focusScore: Number(jsonResult.focusScore),
          analysis: String(jsonResult.analysis),
      };

      const timestamp = new Date();
      setLastAnalysis(analysisResult);
      setAnalysisLog(prev => [...prev, { ...analysisResult, timestamp }]);
      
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
            focus: analysisResult.focusScore,
          },
        ].slice(-MAX_DATA_COUNT);

        if (analysisResult.focusScore < 65 && !showAlert) {
          setShowAlert(true);
        } else if (analysisResult.focusScore >= 70 && showAlert) {
          setShowAlert(false);
        }

        return newData;
      });

    } catch (error) {
      console.error('Fatigue analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze video frame. The on-device model may have been unloaded.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, [showAlert, toast]);

  const startAnalysis = useCallback(() => {
    stopAnalysis();
    performAnalysis(); 
    analysisIntervalRef.current = setInterval(performAnalysis, ANALYSIS_INTERVAL);
  }, [stopAnalysis, performAnalysis]);

  useEffect(() => {
    const initSession = async () => {
        try {
            sessionRef.current = await createPrompt();
        } catch(e) {
            setIsApiAvailable(false);
            console.error(e);
        }
    }
    
    if (isApiAvailable && !sessionRef.current) {
        initSession();
    }
    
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
        setAnalysisLog([]); // Reset logs
        setChartData([]);
        setLastAnalysis(null);
        if (sessionRef.current) {
            startAnalysis();
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        setIsCameraEnabled(false);
        toast({ variant: 'destructive', title: 'Camera Access Denied' });
      }
    };

    if (isCameraEnabled) {
      getCameraPermission();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    }
  }, [isCameraEnabled, toast, stopCamera, startAnalysis, isApiAvailable]);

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
                    This feature requires a browser with built-in AI capabilities, like the latest version of Chrome. Please update your browser or check your settings.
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
                    {analysisLog.length > 0 ? (
                        <div className="space-y-4">
                            {analysisLog.slice().reverse().map((log, index) => (
                                <div key={index} className="flex gap-4 text-sm">
                                    <div className="font-mono text-muted-foreground">{format(log.timestamp, 'HH:mm:ss')}</div>
                                    <div className="flex-1 space-y-1">
                                        <p>Focus Score: <span className="font-semibold">{log.focusScore}%</span></p>
                                        <p className="text-muted-foreground italic">"{log.analysis}"</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground">
                            <p>{isCameraEnabled ? 'Waiting for first analysis...' : 'Enable camera to start logging.'}</p>
                        </div>
                    )}
                </ScrollArea>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><ClipboardCheck className="text-accent" /> Session Summary</CardTitle>
                <CardDescription>An overview of your cognitive performance this session.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {sessionSummary ? (
                    <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-lg border p-4 text-center">
                            <p className="text-2xl font-bold">{sessionSummary.averageScore}%</p>
                            <p className="text-sm text-muted-foreground">Avg. Focus</p>
                        </div>
                         <div className="rounded-lg border p-4 text-center">
                            <p className="text-2xl font-bold">{sessionSummary.alerts}</p>
                            <p className="text-sm text-muted-foreground">Fatigue Alerts</p>
                        </div>
                         <div className="rounded-lg border p-4 text-center col-span-2">
                            <p className="text-2xl font-bold">{Math.floor(sessionSummary.duration / 60)}m {sessionSummary.duration % 60}s</p>
                            <p className="text-sm text-muted-foreground">Analysis Duration</p>
                        </div>
                    </div>
                ) : (
                    <div className="flex h-full min-h-[150px] items-center justify-center text-muted-foreground">
                        <p>{isCameraEnabled ? 'Waiting for data...' : 'Enable camera to get a summary.'}</p>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

    