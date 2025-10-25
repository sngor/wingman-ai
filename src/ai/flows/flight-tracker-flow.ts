
'use server';
/**
 * @fileOverview A flow for tracking a flight's status and telemetry.
 *
 * - trackFlight - A function that returns simulated real-time data for a flight.
 * - TrackFlightInput - The input type for the trackFlight function.
 * - TrackFlightOutput - The return type for the trackFlight function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFlightData } from '@/lib/services/flight-service';

const TrackFlightInputSchema = z.object({
  flightNumber: z.string().describe('The flight number to track (e.g., UA452).'),
});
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
    progress: z.number().describe('Flight progress as a percentage (0-100).'),
    eta: z.string().describe('Estimated time of arrival in a human-readable format (e.g., 2h 15m).'),
    elapsedTime: z.string().describe('Time elapsed since departure in a human-readable format (e.g., 1h 30m).'),
  }),
});

export type TrackFlightOutput = z.infer<typeof TrackFlightOutputSchema>;


const getFlightDataByFlightNumber = ai.defineTool(
  {
    name: 'getFlightDataByFlightNumber',
    description: 'Get live flight data for a given flight number.',
    inputSchema: z.object({ flightNumber: z.string() }),
    outputSchema: z.any(),
  },
  async ({ flightNumber }) => {
    return await getFlightData(flightNumber);
  }
);


export async function trackFlight(input: TrackFlightInput): Promise<TrackFlightOutput | null> {
  const flightData = await getFlightData(input.flightNumber);
  if (!flightData) return null;

  const result = await trackFlightFlow(flightData);

  // The API doesn't provide progress, so we calculate a simple version.
  // This is a rough estimation and could be improved.
  const estTotalTime = (flightData.schd_from || 0) - (flightData.schd_to || 0);
  const elapsed = Date.now()/1000 - (flightData.schd_from || 0);
  const progress = Math.min(100, Math.max(0, (elapsed / estTotalTime) * 100));

  return {
    ...result,
    flightNumber: flightData.flight_no || input.flightNumber,
    aircraft: {
        type: flightData.ac_type || 'Unknown',
    },
    status: flightData.status || 'Unknown',
    telemetry: {
        ...result.telemetry,
        latitude: flightData.lat,
        longitude: flightData.lon,
        altitude: flightData.alt_geom || flightData.alt_baro || 0,
        speed: flightData.gs || 0,
        heading: flightData.track || 0,
        vSpeed: flightData.baro_rate || 0,
        progress,
    }
  };
}

const prompt = ai.definePrompt({
  name: 'flightTrackerPrompt',
  input: { schema: z.any() },
  output: { schema: TrackFlightOutputSchema },
  prompt: `You are a flight data processor. You will be given a JSON object with live flight data.
  
  Your task is to extract and format this information into a specific JSON output.
  
  - The origin and destination airports are in the 'from' and 'to' fields. You need to extract the city and latitude/longitude.
  - The ETA and elapsed time need to be calculated based on scheduled and actual departure/arrival times. Provide them in a human-readable format (e.g., "2h 15m").
  
  Here is the live flight data:
  {{{jsonStringify this}}}
  `,
});

const trackFlightFlow = ai.defineFlow(
  {
    name: 'trackFlightFlow',
    inputSchema: z.any(),
    outputSchema: TrackFlightOutputSchema,
  },
  async (flightData) => {
    const {output} = await prompt(flightData);
    if (!output) {
        throw new Error("Could not retrieve flight data.");
    }
    return output;
  }
);
