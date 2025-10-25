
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
import { format, parseISO } from 'date-fns';

// Input is the raw data object from the aviationstack API
const TrackFlightInputSchema = z.any();
export type TrackFlightInput = z.infer<typeof TrackFlightInputSchema>;

const AirportInfoSchema = z.object({
  code: z.string().describe('The IATA code for the airport.'),
  city: z.string().describe('The city of the airport.'),
  airportName: z.string().describe('The full name of the airport.'),
  timezone: z.string().describe('The timezone of the airport (e.g., "America/Los_Angeles").'),
  scheduledTime: z.string().describe('The scheduled time in ISO 8601 format.'),
  actualTime: z.string().nullable().describe('The actual time in ISO 8601 format, if available.'),
});

const TrackFlightOutputSchema = z.object({
  flightNumber: z.string(),
  airline: z.string().describe('The name of the airline.'),
  status: z.string().describe('The current status of the flight (e.g., En Route, Landed, Delayed).'),
  departure: AirportInfoSchema,
  arrival: AirportInfoSchema,
  aircraft: z.object({
    type: z.string().describe('The type of aircraft (e.g., Boeing 737-900).'),
    registration: z.string().describe('The aircraft registration or tail number.'),
  }),
  telemetry: z.object({
    eta: z.string().describe('Estimated time of arrival in a human-readable format (e.g., 2h 15m).'),
    elapsedTime: z.string().describe('Time elapsed since departure in a human-readable format (e.g., 1h 30m).'),
  }),
});

// Add a new type for the final processed data, including numeric fields
export type TrackFlightOutput = z.infer<typeof TrackFlightOutputSchema> & {
    departure: { lat: number, lon: number },
    arrival: { lat: number, lon: number },
    telemetry: {
        latitude: number,
        longitude: number,
        altitude: number,
        speed: number,
        heading: number,
        vSpeed: number,
        progress: number,
    }
}

const formatTime = (time: string | null, timezone: string, includeDate: boolean = false) => {
    if (!time) return 'N/A';
    try {
        const date = parseISO(time);
        // This is a workaround to format in a specific timezone since toLocaleTimeString isn't available server-side easily.
        // A full library like date-fns-tz would be better if available.
        const zonedDate = new Date(date.toLocaleString('en-US', { timeZone: timezone }));
        const formatString = includeDate ? 'p, MMM d' : 'p';
        return format(zonedDate, formatString) + ` (${timezone.split('/')[1].replace('_', ' ')})`;
    } catch {
        return 'N/A';
    }
}


// This flow now only processes data, it doesn't fetch it.
export async function processFlightData(input: any, progress: number): Promise<TrackFlightOutput | null> {
    if (!input) return null;

    const result = await processFlightDataFlow({ flightDataJson: JSON.stringify(input) });
    
    // Most data is now formatted by the AI, but we add fallbacks and conversions here.
    return {
      ...result,
      flightNumber: input.flight?.iata || 'Unknown',
      airline: input.airline?.name || 'Unknown',
      status: input.flight_status || 'Unknown',
      departure: {
          ...result.departure,
          lat: input.departure?.latitude || 0,
          lon: input.departure?.longitude || 0,
          scheduledTime: input.departure.scheduled,
          actualTime: input.departure.actual,
      },
      arrival: {
          ...result.arrival,
          lat: input.arrival?.latitude || 0,
          lon: input.arrival?.longitude || 0,
          scheduledTime: input.arrival.scheduled,
          actualTime: input.arrival.actual,
      },
      aircraft: {
          ...result.aircraft,
          type: input.aircraft?.model || 'Unknown',
          registration: input.aircraft?.registration || 'N/A',
      },
      telemetry: {
          ...result.telemetry,
          latitude: input.live?.latitude,
          longitude: input.live?.longitude,
          altitude: (input.live?.altitude || 0) * 3.28084, // meters to feet
          speed: (input.live?.speed_horizontal || 0) * 0.54, // km/h to knots
          heading: input.live?.direction || 0,
          vSpeed: (input.live?.speed_vertical || 0) * 196.85, // m/s to fpm
          progress,
      }
    };
}


const prompt = ai.definePrompt({
  name: 'flightDataProcessorPrompt',
  input: { schema: z.object({ flightDataJson: z.string() }) },
  output: { schema: TrackFlightOutputSchema },
  prompt: `You are a flight data processor. You will be given a JSON object with live flight data from aviationstack.com.
  
  Your task is to extract and format this information into the specified JSON output format.
  
  - For departure and arrival, extract the full airport name, city, IATA code, timezone, scheduled, and actual times.
  - The ETA ('arrival.estimated') and elapsed time (calculate from 'departure.actual' or 'departure.scheduled' to now) need to be in a human-readable format (e.g., "2h 15m"). If the flight has landed, calculate elapsed time from departure to arrival.
  - The aircraft registration is the tail number.
  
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
