
'use client';

import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useWeatherApiKey } from './use-weather-api-key';
import { getWeather } from '@/lib/services/weather-service';
import { z } from 'zod';
import { useOnDeviceAi } from './use-on-device-ai';
import { analyzeFlightRisk, FlightRiskOutput, FlightRiskInput } from '@/ai/flows/adaptive-go-no-go-assistant';

// Re-export for convenience in UI components
export type { FlightRiskOutput };

export const goNoGoFormSchema = z.object({
  departureIcao: z.string().length(4, { message: 'ICAO must be 4 characters.' }),
  destinationIcao: z.string().length(4, { message: 'ICAO must be 4 characters.' }),
  pilotPerformanceData: z.string().min(10, { message: 'Please provide more detail about pilot performance.' }),
  weatherConditions: z.string().min(1, { message: 'Weather data is required. Click "Fetch Live Weather Data".' }),
  notams: z.string().min(10, { message: 'Please provide more detail about NOTAMs.' }),
  destinationComplexity: z.string().min(1, { message: 'Destination complexity is required. Click "Fetch Live Weather Data".' }),
});

export type GoNoGoFormValues = z.infer<typeof goNoGoFormSchema>;

interface UseGoNoGoAssistantProps {
  onAnalysisComplete?: (result: FlightRiskOutput) => void;
  onWeatherDataFetched?: (data: { weatherConditions: string; destinationComplexity: string }) => void;
}

export function useGoNoGoAssistant({ onAnalysisComplete, onWeatherDataFetched }: UseGoNoGoAssistantProps = {}) {
  const [isFetching, setFetching] = useState(false);
  const { apiKey: weatherApiKey, isApiKeySet } = useWeatherApiKey();
  const { toast } = useToast();

  const { generate, isGenerating, isApiAvailable } = useOnDeviceAi<FlightRiskOutput>({
    schema: z.object({ // Make sure schema matches FlightRiskOutput
      riskScore: z.number(),
      topHazards: z.array(z.string()).length(3),
      recommendation: z.string(),
    })
  });
  
  const isAnalyzing = isGenerating;

  const fetchWeatherData = async (departureIcao: string, destinationIcao: string) => {
    if (!departureIcao || !destinationIcao) {
      toast({ variant: 'destructive', title: 'ICAO Codes Required', description: 'Please enter both departure and destination ICAO codes.' });
      return;
    }
    if (!isApiKeySet) {
      toast({ variant: 'destructive', title: 'Weather API Key Missing', description: 'Please set your CheckWX API key in Settings.' });
      return;
    }

    setFetching(true);
    try {
      const [depWeather, destWeather, depTaf, destTaf] = await Promise.all([
        getWeather([departureIcao], 'metar', weatherApiKey!),
        getWeather([destinationIcao], 'metar', weatherApiKey!),
        getWeather([departureIcao], 'taf', weatherApiKey!),
        getWeather([destinationIcao], 'taf', weatherApiKey!)
      ]);

      const depMetar = depWeather[0]?.raw_text || 'Not available.';
      const destMetar = destWeather[0]?.raw_text || 'Not available.';
      const depTafText = depTaf[0]?.raw_text || 'Not available.';
      const destTafText = destTaf[0]?.raw_text || 'Not available.';
      
      const weatherConditions = `Departure METAR (${departureIcao}): ${depMetar}\nDeparture TAF (${departureIcao}): ${depTafText}\nDestination METAR (${destinationIcao}): ${destMetar}\nDestination TAF (${destinationIcao}): ${destTafText}`;
      const destinationComplexity = `Destination Airport: ${destinationIcao}. Approach types: ILS, RNAV. Terrain: Hilly terrain to the east. Airspace: Class D. Weather: ${destMetar}`;

      onWeatherDataFetched?.({ weatherConditions, destinationComplexity });
      toast({ title: 'Success', description: 'Weather data has been fetched and populated.' });

    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error Fetching Data', description: error.message });
    } finally {
      setFetching(false);
    }
  };

  const analyze = async (values: FlightRiskInput) => {
    let response: FlightRiskOutput | null = null;
    
    try {
        if (isApiAvailable) {
            const prompt = `You are an expert aviation safety analyst. Analyze the following data to provide a personalized risk score (0-100), the top three critical hazards, and a recommendation on whether to proceed with the flight.
            Return your response as a valid JSON object.

            Here is the data:
            Pilot Performance Data: ${values.pilotPerformanceData}
            Weather Conditions: ${values.weatherConditions}
            NOTAMs: ${values.notams}
            Destination Complexity: ${values.destinationComplexity}
            `;
            response = await generate(prompt);
        } else {
            response = await analyzeFlightRisk(values);
        }
        
        if (response) {
            onAnalysisComplete?.(response);
        } else {
             throw new Error('Analysis returned no result.');
        }
    } catch (error) {
      console.error('Error getting assessment:', error);
      toast({ variant: 'destructive', title: 'Analysis Failed', description: 'Could not get an assessment at this time.' });
    }
  };

  return {
    isFetching,
    isAnalyzing,
    fetchWeatherData,
    analyze,
  };
}
