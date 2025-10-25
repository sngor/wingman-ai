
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
  }),
  destination: z.object({
    code: z.string().describe('The IATA or ICAO code for the destination airport.'),
    city: z.string().describe('The city of the destination airport.'),
  }),
  aircraft: z.object({
    type: z.string().describe('The type of aircraft (e.g., Boeing 737-900).'),
  }),
  status: z.string().describe('The current status of the flight (e.g., En Route, Landed, Delayed).'),
  telemetry: z.object({
    eta: z.string().describe('Estimated time of arrival in a human-readable format (e.g., 2h 15m).'),
    elapsedTime: z.string().describe('Time elapsed since departure in a human-readable format (e.g., 1h 30m).'),
  }),
});

// Add a new type for the final processed data, including numeric fields
export type TrackFlightOutput = z.infer<typeof TrackFlightOutputSchema> & {
    origin: { lat: number, lon: number },
    destination: { lat: number, lon: number },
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

// This flow now only processes data, it doesn't fetch it.
export async function processFlightData(input: TrackFlightInput, progress: number): Promise<TrackFlightOutput | null> {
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
  output: { schema: TrackFlightOutputSchema.omit({ 
      origin: true, destination: true, telemetry: true 
    }).extend({
      origin: z.object({
        code: z.string(),
        city: z.string(),
      }),
      destination: z.object({
        code: z.string(),
        city: z.string(),
      }),
      telemetry: z.object({
        eta: z.string(),
        elapsedTime: z.string(),
      })
    }) 
  },
  prompt: `You are a flight data processor. You will be given a JSON object with live flight data from aviationstack.com.
  
  Your task is to extract and format this information into the specified JSON output format.
  
  - For origin, extract 'departure.airport' for the city and 'departure.iata' for the code.
  - For destination, extract 'arrival.airport' for the city and 'arrival.iata' for the code.
  - The ETA ('arrival.estimated') and elapsed time (calculate from 'departure.actual' or 'departure.scheduled' to now) need to be in a human-readable format (e.g., "2h 15m"). If the flight has landed, calculate elapsed time from departure to arrival.
  
  Here is the live flight data:
  {{{flightDataJson}}}
  `,
});


const processFlightDataFlow = ai.defineFlow(
  {
    name: 'processFlightDataFlow',
    inputSchema: TrackFlightInputSchema,
    outputSchema: TrackFlightOutputSchema.omit({ 
        origin: true, destination: true, telemetry: true 
    }).extend({
        origin: z.object({ code: z.string(), city: z.string() }),
        destination: z.object({ code: z.string(), city: z.string() }),
        telemetry: z.object({ eta: z.string(), elapsedTime: z.string() }),
    }),
  },
  async (flightData) => {
    const {output} = await prompt({ flightDataJson: JSON.stringify(flightData) });
    if (!output) {
        throw new Error("Could not process flight data.");
    }
    return output;
  }
);
