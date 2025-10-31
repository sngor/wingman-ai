
'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, DownloadCloud, Bot, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useWeatherApiKey } from '@/hooks/use-weather-api-key';
import { useGoNoGoAssistant, goNoGoFormSchema, type GoNoGoFormValues } from '@/hooks/use-go-no-go-assistant';
import { useOnDeviceAi } from '@/hooks/use-on-device-ai';

interface GoNoGoFormProps {
    isFetching: boolean;
    isAnalyzing: boolean;
    onSubmit: (values: GoNoGoFormValues) => void;
}

export function GoNoGoForm({ isFetching, isAnalyzing, onSubmit }: GoNoGoFormProps) {
  const { isApiKeySet } = useWeatherApiKey();
  const { isApiAvailable: isOnDeviceAiAvailable } = useOnDeviceAi({ schema: z.any() }); // Schema doesn't matter here

  const form = useForm<GoNoGoFormValues>({
    resolver: zodResolver(goNoGoFormSchema),
    defaultValues: {
      departureIcao: 'KSEA',
      destinationIcao: 'KPAE',
      pilotPerformanceData: '150 total hours, PPL, 5 hours in last 30 days. Well-rested.',
      weatherConditions: '',
      notams: 'Taxiway A closed for construction.',
      destinationComplexity: '',
    },
  });
  
  const { fetchWeatherData } = useGoNoGoAssistant({
    onWeatherDataFetched: (weatherData) => {
      form.setValue('weatherConditions', weatherData.weatherConditions, { shouldValidate: true });
      form.setValue('destinationComplexity', weatherData.destinationComplexity, { shouldValidate: true });
    }
  });
  
  const handleFetchData = () => {
    const dep = form.getValues('departureIcao');
    const dest = form.getValues('destinationIcao');
    fetchWeatherData(dep, dest);
  };
  
  const loading = isAnalyzing || isFetching;

  return (
     <FormProvider {...form}>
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
          <Button type="button" variant="outline" className="w-full" onClick={handleFetchData} disabled={loading || !isApiKeySet}>
                {isFetching ? <Loader2 className="animate-spin" /> : <DownloadCloud />}
                {isFetching ? 'Fetching Weather...' : 'Fetch Live Weather Data'}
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
          {!isOnDeviceAiAvailable && (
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
              {isAnalyzing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Bot className="mr-2 h-4 w-4" />
              )}
              {isAnalyzing ? 'Analyzing Risk...' : 'Analyze Risk (On-Device)'}
          </Button>
        </form>
      </FormProvider>
  );
}
