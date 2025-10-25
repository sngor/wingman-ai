
'use server';
/**
 * @fileOverview A flow for tracking a flight's status and telemetry.
 *
 * - trackFlight - A function that returns simulated real-time data for a flight.
 * - TrackFlightInput - The input type for the trackFlight function.
 * - TrackFlightOutput - The return type for the trackFlight function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TrackFlightInputSchema = z.object({
  flightNumber: z.string().describe('The flight number to track (e.g., UA452).'),
});
export type TrackFlightInput = z.infer<typeof TrackFlightInputSchema>;

const TrackFlightOutputSchema = z.object({
  flightNumber: z.string(),
  origin: z.object({
    code: z.string(),
    city: z.string(),
    lat: z.number(),
    lon: z.number(),
  }),
  destination: z.object({
    code: z.string(),
    city: z.string(),
    lat: z.number(),
    lon: z.number(),
  }),
  aircraft: z.object({
    type: z.string(),
  }),
  status: z.string(),
  telemetry: z.object({
    latitude: z.number(),
    longitude: z.number(),
    altitude: z.number(),
    speed: z.number(),
    heading: z.number(),
    vSpeed: z.number(),
    progress: z.number(),
    eta: z.string(),
    elapsedTime: z.string(),
  }),
});
export type TrackFlightOutput = z.infer<typeof TrackFlightOutputSchema>;

// In a real application, this would fetch from a live aviation data API.
// Here we simulate the data for a flight from Seattle to New York.
const getFlightData = ai.defineTool(
  {
    name: 'getFlightData',
    description: 'Get real-time flight data for a given flight number.',
    inputSchema: z.object({ flightNumber: z.string() }),
    outputSchema: TrackFlightOutputSchema,
  },
  async ({ flightNumber }) => {
    // Define origin (KSEA) and destination (KJFK) coordinates
    const origin = { code: 'KSEA', city: 'Seattle', lat: 47.449, lon: -122.309 };
    const destination = { code: 'KJFK', city: 'New York', lat: 40.640, lon: -73.779 };
    const flightDuration = 5 * 60 * 60; // 5 hours in seconds

    // Simulate progress based on current time to make it dynamic
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const secondsSinceStartOfDay = (now.getTime() - startOfDay.getTime()) / 1000;
    const progress = (secondsSinceStartOfDay % flightDuration) / flightDuration;

    // Interpolate position
    const latitude = origin.lat + (destination.lat - origin.lat) * progress;
    const longitude = origin.lon + (destination.lon - origin.lon) * progress;

    // Calculate heading
    const y = destination.lon - origin.lon;
    const x = destination.lat - origin.lat;
    const heading = (Math.atan2(y, x) * 180) / Math.PI;

    // Simulate other telemetry data
    const altitude = 35000 + Math.sin(progress * Math.PI) * 2000 - 1000 + (Math.random() - 0.5) * 500;
    const speed = 450 + (Math.random() - 0.5) * 20;
    const vSpeed = Math.cos(progress * Math.PI) * 100 + (Math.random() - 0.5) * 50;

    const secondsElapsed = progress * flightDuration;
    const hoursElapsed = Math.floor(secondsElapsed / 3600);
    const minutesElapsed = Math.floor((secondsElapsed % 3600) / 60);

    const secondsRemaining = flightDuration - secondsElapsed;
    const hoursRemaining = Math.floor(secondsRemaining / 3600);
    const minutesRemaining = Math.floor((secondsRemaining % 3600) / 60);

    return {
      flightNumber,
      origin,
      destination,
      aircraft: { type: 'Boeing 737-900' },
      status: 'En Route',
      telemetry: {
        latitude,
        longitude,
        altitude,
        speed,
        heading,
        vSpeed,
        progress: progress * 100,
        eta: `${hoursRemaining}h ${minutesRemaining}m`,
        elapsedTime: `${hoursElapsed}h ${minutesElapsed}m`,
      },
    };
  }
);


const prompt = ai.definePrompt({
    name: 'flightTrackerPrompt',
    input: { schema: TrackFlightInputSchema },
    output: { schema: TrackFlightOutputSchema },
    tools: [getFlightData],
    prompt: `Get the flight data for the flight number {{{flightNumber}}}.`
});


const trackFlightFlow = ai.defineFlow(
  {
    name: 'trackFlightFlow',
    inputSchema: TrackFlightInputSchema,
    outputSchema: TrackFlightOutputSchema,
  },
  async (input) => {
    const response = await prompt(input);
    const toolResponse = response.toolRequest?.tool?.getFlightData;
    if (!toolResponse) {
        throw new Error("Could not retrieve flight data.");
    }
    return toolResponse;
  }
);

export async function trackFlight(input: TrackFlightInput): Promise<TrackFlightOutput> {
    return trackFlightFlow(input);
}
