
'use server';
/**
 * @fileOverview A flow for processing flight data.
 *
 * - processFlightData - A function that formats raw flight data into a user-friendly structure.
 * - TrackFlightInput - The input type for the processFlightData function (raw data from API).
 * - TrackFlightOutput - The return type for the processFlightData function (formatted data).
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { format, parseISO, intervalToDuration, formatDuration } from 'date-fns';

// Input is the raw data object from the aviationstack API
const TrackFlightInputSchema = z.any();
export type TrackFlightInput = z.infer<typeof TrackFlightInputSchema>;

const AirportInfoSchema = z.object({
  airport: z.string().describe('The full name of the airport.'),
  iata: z.string().describe('The IATA code for the airport.'),
  icao: z.string().describe('The ICAO code for the airport.'),
  timezone: z.string().describe('The timezone of the airport (e.g., "America/Los_Angeles").'),
  scheduled: z.string().describe('The scheduled time in ISO 8601 format.'),
  actual: z.string().nullable().describe('The actual time in ISO 8601 format, if available.'),
  estimated: z.string().describe('The estimated time in ISO 8601 format.'),
  terminal: z.string().nullable().describe('The terminal number.'),
  gate: z.string().nullable().describe('The gate number.'),
  runway: z.string().nullable().describe('The runway used.'),
});

const TrackFlightOutputSchema = z.object({
  flightNumber: z.string(),
  flightIata: z.string(),
  date: z.string().describe('The date of the flight in YYYY-MM-DD format.'),
  airline: z.string().describe('The name of the airline.'),
  status: z.string().describe('The current status of the flight (e.g., En Route, Landed, Delayed).'),
  departure: AirportInfoSchema,
  arrival: AirportInfoSchema,
  aircraft: z.object({
    type: z.string().describe('The type of aircraft (e.g., Boeing 737-900).'),
    registration: z.string().describe('The aircraft registration or tail number.'),
    iata: z.string().nullable().describe('The aircraft IATA code.'),
    icao: z.string().nullable().describe('The aircraft ICAO code.'),
    icao24: z.string().nullable().describe('The aircraft ICAO24 hex code.'),
  }),
});

// Add a new type for the final processed data, including numeric fields
export type TrackFlightOutput = z.infer<typeof TrackFlightOutputSchema> & {
    progress: number;
    elapsedTime: string;
}


// Function to calculate flight progress and elapsed time
function getFlightProgress(flightData: any): { progress: number, elapsedTime: string } {
    const departureTimeStr = flightData.departure?.actual || flightData.departure?.scheduled;
    const arrivalTimeStr = flightData.arrival?.actual || flightData.arrival?.estimated;

    if (!departureTimeStr || !arrivalTimeStr) return { progress: 0, elapsedTime: 'N/A' };

    const departureTime = parseISO(departureTimeStr);
    const arrivalTime = parseISO(arrivalTimeStr);
    const now = new Date();

    if (flightData.flight_status === 'landed') {
        const totalDuration = intervalToDuration({ start: departureTime, end: arrivalTime });
        return { progress: 100, elapsedTime: formatDuration(totalDuration, { format: ['hours', 'minutes']}) || '0m' };
    }
     if (flightData.flight_status === 'scheduled' || now < departureTime) {
        return { progress: 0, elapsedTime: '0m' };
    }

    const totalDurationMs = arrivalTime.getTime() - departureTime.getTime();
    const elapsedDurationMs = now.getTime() - departureTime.getTime();
    
    if (totalDurationMs <= 0) {
        return now >= arrivalTime ? { progress: 100, elapsedTime: 'Landed' } : { progress: 0, elapsedTime: '0m' };
    }

    const progress = Math.min(100, Math.max(0, (elapsedDurationMs / totalDurationMs) * 100));
    
    const elapsedDuration = intervalToDuration({ start: departureTime, end: now });
    const formattedElapsedTime = formatDuration(elapsedDuration, { format: ['hours', 'minutes']}) || '0m';
    
    return { progress, elapsedTime: formattedElapsedTime };
}


// This flow now only processes data, it doesn't fetch it.
export async function processFlightData(input: any): Promise<TrackFlightOutput | null> {
    if (!input) return null;

    const result = await processFlightDataFlow({ flightDataJson: JSON.stringify(input) });
    const { progress, elapsedTime } = getFlightProgress(input);
    
    return {
      ...result,
      flightNumber: input.flight?.number || 'Unknown',
      flightIata: input.flight?.iata || 'Unknown',
      airline: input.airline?.name || 'Unknown',
      status: input.flight_status || 'Unknown',
      date: input.flight_date,
      progress,
      elapsedTime,
    };
}


const prompt = ai.definePrompt({
  name: 'flightDataProcessorPrompt',
  input: { schema: z.object({ flightDataJson: z.string() }) },
  output: { schema: TrackFlightOutputSchema },
  prompt: `You are a flight data processor. You will be given a JSON object with live flight data from aviationstack.com.
  
  Your task is to extract and format this information into the specified JSON output format.
  
  - For departure and arrival, extract all available details: airport, iata, icao, timezone, scheduled, actual, estimated, terminal, gate, and runway.
  - For aircraft, extract all available details: registration, iata, icao, and icao24.
  
  Here is the live flight data:
  {{{flightDataJson}}}
  `,
});


const processFlightDataFlow = ai.defineFlow(
  {
    name: 'processFlightDataFlow',
    inputSchema: z.object({ flightDataJson: z.string() }),
    outputSchema: TrackFlightOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
        throw new Error("Could not process flight data.");
    }
    return output;
  }
);
