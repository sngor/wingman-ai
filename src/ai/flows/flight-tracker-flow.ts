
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
  telemetry: z.object({
    eta: z.string().describe('Estimated time of arrival in a human-readable format (e.g., 2h 15m).'),
    elapsedTime: z.string().describe('Time elapsed since departure in a human-readable format (e.g., 1h 30m).'),
  }),
});

// Add a new type for the final processed data, including numeric fields
export type TrackFlightOutput = z.infer<typeof TrackFlightOutputSchema> & {
    departure: { lat: number, lon: number },
    arrival: { lat: number, lon: number },
    live: {
        latitude: number,
        longitude: number,
        altitude: number,
        speed_horizontal: number,
        speed_vertical: number,
        direction: number,
    },
    progress: number,
}


// This flow now only processes data, it doesn't fetch it.
export async function processFlightData(input: any, progress: number): Promise<TrackFlightOutput | null> {
    if (!input) return null;

    const result = await processFlightDataFlow({ flightDataJson: JSON.stringify(input) });
    
    // Most data is now formatted by the AI, but we add fallbacks and conversions here.
    return {
      ...result,
      flightNumber: input.flight?.number || 'Unknown',
      flightIata: input.flight?.iata || 'Unknown',
      airline: input.airline?.name || 'Unknown',
      status: input.flight_status || 'Unknown',
      date: input.flight_date,
      departure: {
          ...result.departure,
          lat: input.departure?.latitude || 0,
          lon: input.departure?.longitude || 0,
      },
      arrival: {
          ...result.arrival,
          lat: input.arrival?.latitude || 0,
          lon: input.arrival?.longitude || 0,
      },
      aircraft: {
          ...result.aircraft,
      },
      live: {
          latitude: input.live?.latitude || 0,
          longitude: input.live?.longitude || 0,
          altitude: input.live?.altitude || 0,
          speed_horizontal: input.live?.speed_horizontal || 0,
          speed_vertical: input.live?.speed_vertical || 0,
          direction: input.live?.direction || 0,
      },
      progress,
    };
}


const prompt = ai.definePrompt({
  name: 'flightDataProcessorPrompt',
  input: { schema: z.object({ flightDataJson: z.string() }) },
  output: { schema: TrackFlightOutputSchema },
  prompt: `You are a flight data processor. You will be given a JSON object with live flight data from aviationstack.com.
  
  Your task is to extract and format this information into the specified JSON output format.
  
  - For departure and arrival, extract all available details: airport, iata, icao, timezone, scheduled, actual, estimated, terminal, gate, and runway.
  - The ETA ('arrival.estimated') and elapsed time (calculate from 'departure.actual' or 'departure.scheduled' to now) need to be in a human-readable format (e.g., "2h 15m"). If the flight has landed, calculate elapsed time from departure to arrival.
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
