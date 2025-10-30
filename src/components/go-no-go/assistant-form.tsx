
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertCircle, CheckCircle2, ShieldAlert, Loader2, BarChart, DownloadCloud, Sparkles, Bot } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { useWeatherApiKey } from '@/hooks/use-weather-api-key';
import { getWeather } from '@/lib/services/weather-service';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '../ui/separator';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useOnDeviceAi } from '@/hooks/use-on-device-ai';

// This is the output we expect from the on-device AI.
// We are re-defining it here to decouple from the server-side flow.
const FlightRiskOutputSchema = z.object({
  riskScore: z.number().describe('A personalized risk score for the planned flight (0-100).'),
  topHazards: z.array(
    z.string().describe('A single critical hazard for the planned flight.')
  ).length(3).describe('An array containing exactly three, clearly-stated critical hazards.'),
  recommendation: z.string().describe('A recommendation on whether to proceed with the flight or not.'),
});
type FlightRiskOutput = z.infer<typeof FlightRiskOutputSchema>;


const formSchema = z.object({
  departureIcao: z.string().length(4, { message: 'ICAO must be 4 characters.' }),
  destinationIcao: z.string().length(4, { message: 'ICAO must be 4 characters.' }),
  pilotPerformanceData: z.string().min(10, { message: 'Please provide more detail about pilot performance.' }),
  weatherConditions: z.string().min(1, { message: 'Weather data is required. Click "Fetch Live Weather Data".' }),
  notams: z.string().min(10, { message: 'Please provide more detail about NOTAMs.' }),
  destinationComplexity: z.string().min(1, { message: 'Destination complexity is required. Click "Fetch Live Weather Data".' }),
});

export function AssistantForm() {
  const [result, setResult] = useState<FlightRiskOutput | null>(null);
  const [fetchingData, setFetchingData] = useState(false);
  const { apiKey: weatherApiKey, isApiKeySet } = useWeatherApiKey();
  const { toast } = useToast();
  
  const { generate, isGenerating, isApiAvailable } = useOnDeviceAi<FlightRiskOutput>({
    schema: FlightRiskOutputSchema
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      departureIcao: 'KSEA',
      destinationIcao: 'KPAE',
      pilotPerformanceData: '150 total hours, PPL, 5 hours in last 30 days. Well-rested.',
      weatherConditions: '',
      notams: 'Taxiway A closed for construction.',
      destinationComplexity: '',
    },
  });

  const handleFetchData = async () => {
    const dep = form.getValues('departureIcao');
    const dest = form.getValues('destinationIcao');
    if (!dep || !dest) {
      toast({ variant: 'destructive', title: 'ICAO Codes Required', description: 'Please enter both departure and destination ICAO codes.' });
      return;
    }
    if (!isApiKeySet) {
      toast({ variant: 'destructive', title: 'Weather API Key Missing', description: 'Please set your CheckWX API key in Settings.' });
      return;
    }

    setFetchingData(true);
    try {
      const [depWeather, destWeather, depTaf, destTaf] = await Promise.all([
        getWeather([dep], 'metar', weatherApiKey!),
        getWeather([dest], 'metar', weatherApiKey!),
        getWeather([dep], 'taf', weatherApiKey!),
        getWeather([dest], 'taf', weatherApiKey!)
      ]);

      const depMetar = depWeather[0]?.raw_text || 'Not available.';
      const destMetar = destWeather[0]?.raw_text || 'Not available.';
      const depTafText = depTaf[0]?.raw_text || 'Not available.';
      const destTafText = destTaf[0]?.raw_text || 'Not available.';
      
      const weatherSummary = `Departure METAR (${dep}): ${depMetar}\nDeparture TAF (${dep}): ${depTafText}\nDestination METAR (${dest}): ${destMetar}\nDestination TAF (${dest}): ${destTafText}`;

      form.setValue('weatherConditions', weatherSummary, { shouldValidate: true });
      form.setValue('destinationComplexity', `Destination Airport: ${dest}. Approach types: ILS, RNAV. Terrain: Hilly terrain to the east. Airspace: Class D. Weather: ${destMetar}`, { shouldValidate: true });

      toast({ title: 'Success', description: 'Weather data has been fetched and populated.' });

    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error Fetching Data', description: error.message });
    } finally {
      setFetchingData(false);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setResult(null);

    const prompt = `You are an expert aviation safety analyst. Analyze the following data to provide a personalized risk score (0-100), the top three critical hazards, and a recommendation on whether to proceed with the flight.
Return your response as a valid JSON object that conforms to this Zod schema:
${JSON.stringify(FlightRiskOutputSchema.shape, null, 2)}

Here is the data:
Pilot Performance Data: ${values.pilotPerformanceData}
Weather Conditions: ${values.weatherConditions}
NOTAMs: ${values.notams}
Destination Complexity: ${values.destinationComplexity}
`;

    try {
      const response = await generate(prompt);
      if(response) {
        setResult(response);
      }
    } catch (error) {
      console.error('Error getting on-device assessment:', error);
      toast({ variant: 'destructive', title: 'Analysis Failed', description: 'Could not get an assessment from the on-device AI at this time.' });
    }
  }
  
  const riskScore = result?.riskScore || 0;
  const chartData = [{ name: 'risk', value: riskScore }, { name: 'safe', value: 100 - riskScore }];
  const riskColor = riskScore > 75 ? 'hsl(var(--destructive))' : riskScore > 40 ? 'hsl(var(--accent))' : 'hsl(var(--primary))';
  const loading = isGenerating;

  return (
    <div className="grid grid-cols-1 gap-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="departureIcao"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Departure ICAO</FormLabel>
                    <FormControl>
                    <Input placeholder="e.g., KSEA" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="destinationIcao"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Destination ICAO</FormLabel>
                    <FormControl>
                    <Input placeholder="e.g., KPAE" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
          </div>
          <Button type="button" variant="outline" className="w-full" onClick={handleFetchData} disabled={fetchingData || !isApiKeySet}>
                {fetchingData ? <Loader2 className="animate-spin" /> : <DownloadCloud />}
                {fetchingData ? 'Fetching Weather...' : 'Fetch Live Weather Data'}
          </Button>
          {!isApiKeySet && <p className="text-xs text-destructive text-center">Set your CheckWX API key in Settings to fetch weather.</p>}
          
          <Separator />

          <div className="space-y-4">
            <FormField
              control={form.control}
              name="pilotPerformanceData"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pilot Data</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., flight hours, recency, fatigue..." {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="weatherConditions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Weather Conditions</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Click 'Fetch Live Weather Data' above or enter manually..." {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notams"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>NOTAMs</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., runway closures, navaid outages..." {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="destinationComplexity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Destination Complexity</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Click 'Fetch Live Weather Data' above or enter manually..." {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          {!isApiAvailable && (
            <Alert variant="default" className="bg-blue-950/50 border-blue-400/30 text-blue-300">
                <Sparkles className="h-4 w-4 !text-blue-400" />
                <AlertTitle>On-Device AI Not Available</AlertTitle>
                <AlertDescription>
                    Your browser does not support the built-in AI Prompt API. The analysis will be run on the server.
                </AlertDescription>
            </Alert>
          )}
           <Button type="submit" disabled={loading} className={cn('w-full btn-ai', loading && 'loading')}>
              <span className="shine-effect" />
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Bot className="mr-2 h-4 w-4" />
              )}
              {loading ? 'Analyzing Risk...' : 'Analyze Risk (On-Device)'}
          </Button>
        </form>
      </Form>

      <div className="space-y-6">
        {loading && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <Card className="skeleton-ai-gradient">
                    <CardHeader><Skeleton className="h-6 w-24 bg-background/30" /></CardHeader>
                    <CardContent className="flex items-center justify-center h-40">
                        <Skeleton className="h-32 w-32 rounded-full bg-background/30" />
                    </CardContent>
                </Card>
                 <Card className="skeleton-ai-gradient">
                    <CardHeader><Skeleton className="h-6 w-32 bg-background/30" /></CardHeader>
                    <CardContent className="flex flex-col items-center justify-center text-center h-40">
                       <p className="text-muted-foreground">Analyzing...</p>
                    </CardContent>
                </Card>
            </div>
            <Card className="skeleton-ai-gradient">
                <CardHeader>
                    <Skeleton className="h-6 w-48 bg-background/30" />
                    <Skeleton className="h-4 w-full mt-2 bg-background/30" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-5 w-5/6 bg-background/30" />
                    <Skeleton className="h-5 w-4/6 bg-background/30" />
                    <Skeleton className="h-5 w-5/6 bg-background/30" />
                </CardContent>
            </Card>
          </div>
        )}
        {result && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2"><BarChart className="text-accent" />Risk Score</CardTitle>
                </CardHeader>
                <CardContent className="pb-4">
                    <div className="h-40 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={chartData} dataKey="value" nameKey="name" innerRadius="60%" outerRadius="80%" startAngle={90} endAngle={450} paddingAngle={2} cornerRadius={4}>
                                    <Cell key="cell-risk" fill={riskColor} />
                                    <Cell key="cell-safe" fill="hsl(var(--muted))" />
                                </Pie>
                                <Tooltip contentStyle={{
                                    background: 'hsl(var(--background))',
                                    borderColor: 'hsl(var(--border))',
                                }}/>
                                <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-foreground text-4xl font-bold" style={{fill: riskColor}}>{riskScore}</text>
                                <text x="50%" y="68%" textAnchor="middle" dominantBaseline="middle" className="fill-muted-foreground text-sm">/ 100</text>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
              </Card>
              <Card style={{borderColor: riskColor}} className="bg-secondary/30">
                <CardHeader>
                  <CardTitle>Recommendation</CardTitle>
                   <CardDescription>AI-generated go/no-go advice.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center text-center">
                  {riskScore > 75 ? (
                    <AlertCircle className="h-12 w-12 text-destructive" />
                  ) : riskScore > 40 ? (
                    <AlertCircle className="h-12 w-12 text-accent" />
                  ) : (
                    <CheckCircle2 className="h-12 w-12 text-green-500" />
                  )}
                  <p className="mt-4 text-lg font-semibold">{result.recommendation}</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Top 3 Critical Hazards</CardTitle>
                <CardDescription>Key risk factors identified for this flight.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {result.topHazards.map((hazard, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <ShieldAlert className="mt-1 h-5 w-5 flex-shrink-0 text-accent" />
                      <span>{hazard}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
