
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
import { googleSearch } from '@genkit-ai/google-genai/plugins';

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


const prompt = ai.definePrompt(
    {
      name: 'trackFlightPrompt',
      input: { schema: TrackFlightInputSchema },
      output: { schema: TrackFlightOutputSchema },
      tools: [googleSearch],
      prompt: `You are a flight data specialist. Your task is to find the real-time status and telemetry for the flight number {{{flightNumber}}}.

    Use the googleSearch tool to find the most accurate and up-to-date information possible. Search for terms like "live status of flight {{{flightNumber}}}" or "{{{flightNumber}}} flight tracker".

    From the search results, extract the following information:
    1.  **Flight Number**: The flight number provided.
    2.  **Origin**: Airport code, city, and approximate coordinates.
    3.  **Destination**: Airport code, city, and approximate coordinates.
    4.  **Aircraft**: The aircraft model.
    5.  **Status**: The current flight status (e.g., "En Route", "Landed", "Delayed").
    6.  **Telemetry**:
        -   Current latitude and longitude.
        -   Altitude in feet.
        -   Ground speed in knots.
        -   Heading in degrees.
        -   Vertical speed in feet per minute.
        -   Progress percentage.
        -   ETA (Estimated Time of Arrival).
        -   Elapsed Time.

    If you cannot find a piece of information, make a reasonable estimate based on the available data. For example, if you can find the origin and destination but not the live position, you can estimate progress based on a typical flight duration. Ensure all numerical fields are filled.
    `,
    },
);


const trackFlightFlow = ai.defineFlow(
  {
    name: 'trackFlightFlow',
    inputSchema: TrackFlightInputSchema,
    outputSchema: TrackFlightOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
        throw new Error("Could not retrieve flight data.");
    }
    return output;
  }
);

export async function trackFlight(input: TrackFlightInput): Promise<TrackFlightOutput> {
    return trackFlightFlow(input);
}
