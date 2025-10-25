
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

// Input is the raw data object from the aviationstack API
const TrackFlightInputSchema = z.any();
export type TrackFlightInput = z.infer<typeof TrackFlightInputSchema>;

const TrackFlightOutputSchema = z.object({
  flightNumber: z.string(),
  origin: z.object({
    code: z.string().describe('The IATA or ICAO code for the origin airport.'),
    city: z.string().describe('The city of the origin airport.'),
    lat: z.number().describe('The latitude of the origin airport.'),
    lon: z.number().describe('The longitude of the origin airport.'),
  }),
  destination: z.object({
    code: z.string().describe('The IATA or ICAO code for the destination airport.'),
    city: z.string().describe('The city of the destination airport.'),
    lat: z.number().describe('The latitude of the destination airport.'),
    lon: z.number().describe('The longitude of the destination airport.'),
  }),
  aircraft: z.object({
    type: z.string().describe('The type of aircraft (e.g., Boeing 737-900).'),
  }),
  status: z.string().describe('The current status of the flight (e.g., En Route, Landed, Delayed).'),
  telemetry: z.object({
    latitude: z.number(),
    longitude: z.number(),
    altitude: z.number().describe('Altitude in feet.'),
    speed: z.number().describe('Ground speed in knots.'),
    heading: z.number().describe('Heading in degrees from North.'),
    vSpeed: z.number().describe('Vertical speed in feet per minute.'),
    eta: z.string().describe('Estimated time of arrival in a human-readable format (e.g., 2h 15m).'),
    elapsedTime: z.string().describe('Time elapsed since departure in a human-readable format (e.g., 1h 30m).'),
  }),
});

export type TrackFlightOutput = z.infer<typeof TrackFlightOutputSchema>;

// This flow now only processes data, it doesn't fetch it.
export async function processFlightData(input: TrackFlightInput): Promise<TrackFlightOutput | null> {
    if (!input) return null;

    const result = await processFlightDataFlow(input);
    
    // Most data is now formatted by the AI, but we add fallbacks and conversions here.
    return {
      ...result,
      flightNumber: input.flight?.iata || 'Unknown',
      origin: {
          ...result.origin,
          lat: input.departure?.latitude || 0,
          lon: input.departure?.longitude || 0,
      },
      destination: {
          ...result.destination,
          lat: input.arrival?.latitude || 0,
          lon: input.arrival?.longitude || 0,
      },
      aircraft: {
          type: input.aircraft?.model || 'Unknown',
      },
      status: input.flight_status || 'Unknown',
      telemetry: {
          ...result.telemetry,
          latitude: input.live?.latitude || result.origin.lat,
          longitude: input.live?.longitude || result.origin.lon,
          altitude: (input.live?.altitude || 0) * 3.28084, // meters to feet
          speed: (input.live?.speed_horizontal || 0) * 0.54, // km/h to knots
          heading: input.live?.direction || 0,
          vSpeed: (input.live?.speed_vertical || 0) * 196.85, // m/s to fpm
      }
    };
}


const prompt = ai.definePrompt({
  name: 'flightDataProcessorPrompt',
  input: { schema: z.object({ flightDataJson: z.string() }) },
  output: { schema: TrackFlightOutputSchema },
  prompt: `You are a flight data processor. You will be given a JSON object with live flight data from aviationstack.com.
  
  Your task is to extract and format this information into the specified JSON output format.
  
  - For origin, extract 'departure.airport' for the city and 'departure.iata' for the code.
  - For destination, extract 'arrival.airport' for the city and 'arrival.iata' for the code.
  - The ETA ('arrival.estimated') and elapsed time (calculate from 'departure.actual' or 'departure.scheduled' to now) need to be in a human-readable format (e.g., "2h 15m"). If the flight has landed, calculate elapsed time from departure to arrival.
  - If any data is missing from the input, provide reasonable placeholder values in the output. For example, if telemetry is missing, you can use origin coordinates.
  
  Here is the live flight data:
  {{{flightDataJson}}}
  `,
});


const processFlightDataFlow = ai.defineFlow(
  {
    name: 'processFlightDataFlow',
    inputSchema: TrackFlightInputSchema,
    outputSchema: TrackFlightOutputSchema,
  },
  async (flightData) => {
    const {output} = await prompt({ flightDataJson: JSON.stringify(flightData) });
    if (!output) {
        throw new Error("Could not process flight data.");
    }
    return output;
  }
);
