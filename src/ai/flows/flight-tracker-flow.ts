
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

  // The new API gives us most data directly, but we still need the AI to format some fields.
  const result = await trackFlightFlow(flightData);
  
  const departureTime = flightData.departure.actual ? Date.parse(flightData.departure.actual) : Date.now();
  const estimatedArrival = flightData.arrival.estimated ? Date.parse(flightData.arrival.estimated) : Date.now();
  const scheduledArrival = flightData.arrival.scheduled ? Date.parse(flightData.arrival.scheduled) : Date.now();
  const scheduledDeparture = flightData.departure.scheduled ? Date.parse(flightData.departure.scheduled) : Date.now();
  
  const totalDuration = scheduledArrival - scheduledDeparture;
  const elapsedDuration = Date.now() - departureTime;

  let progress = 0;
  if (totalDuration > 0) {
      progress = Math.min(100, Math.max(0, (elapsedDuration / totalDuration) * 100));
  }
  
  return {
    ...result, // Contains AI-formatted fields like ETA and elapsed time
    flightNumber: flightData.flight.iata || input.flightNumber,
    origin: {
        ...result.origin,
        lat: flightData.departure.latitude || 0,
        lon: flightData.departure.longitude || 0,
    },
    destination: {
        ...result.destination,
        lat: flightData.arrival.latitude || 0,
        lon: flightData.arrival.longitude || 0,
    },
    aircraft: {
        type: flightData.aircraft?.model || 'Unknown',
    },
    status: flightData.flight_status || 'Unknown',
    telemetry: {
        ...result.telemetry,
        latitude: flightData.live?.latitude || result.origin.lat,
        longitude: flightData.live?.longitude || result.origin.lon,
        altitude: (flightData.live?.altitude || 0) * 3.28084, // meters to feet
        speed: (flightData.live?.speed_horizontal || 0) * 0.54, // km/h to knots
        heading: flightData.live?.direction || 0,
        vSpeed: (flightData.live?.speed_vertical || 0) * 196.85, // m/s to fpm
        progress,
    }
  };
}

const prompt = ai.definePrompt({
  name: 'flightTrackerPrompt',
  input: { schema: z.any() },
  output: { schema: TrackFlightOutputSchema },
  prompt: `You are a flight data processor. You will be given a JSON object with live flight data from aviationstack.com.
  
  Your task is to extract and format this information into the specified JSON output format.
  
  - For origin, extract 'departure.airport' for the city and 'departure.iata' for the code.
  - For destination, extract 'arrival.airport' for the city and 'arrival.iata' for the code.
  - The ETA ('arrival.estimated') and elapsed time (calculate from 'departure.actual' or 'departure.scheduled' to now) need to be in a human-readable format (e.g., "2h 15m"). If the flight has landed, calculate elapsed time from departure to arrival.
  - Most other fields in the output schema are filled directly. Provide placeholder values if the data is missing.
  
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
        throw new Error("Could not process flight data.");
    }
    return output;
  }
);
