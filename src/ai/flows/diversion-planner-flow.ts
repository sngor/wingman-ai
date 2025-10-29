
'use server';
/**
 * @fileOverview This flow plans diversions based on the aircraft's current location and an emergency scenario.
 * 
 * - diversionPlanner - A function that returns a list of suitable diversion airports.
 * - DiversionPlannerInput - The input type for the diversionPlanner function.
 * - DiversionPlannerOutput - The return type for the diversionPlanner function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const DiversionPlannerInputSchema = z.object({
  currentLocation: z.object({
    latitude: z.number().describe('Current aircraft latitude.'),
    longitude: z.number().describe('Current aircraft longitude.'),
  }),
  scenario: z.string().describe('The key of the emergency scenario (e.g., "engineFailure", "electricalFailure").'),
});
export type DiversionPlannerInput = z.infer<typeof DiversionPlannerInputSchema>;

const AirportSchema = z.object({
  icao: z.string().describe('The ICAO code of the airport.'),
  name: z.string().describe('The name of the airport.'),
  distance: z.number().describe('The distance to the airport in nautical miles.'),
  runwayLength: z.number().describe('The length of the longest runway in feet.'),
  fuelNeeded: z.number().describe('The estimated fuel needed to reach the airport in pounds (lbs).'),
  ils: z.boolean().describe('Whether the airport has an ILS approach available.'),
});

const DiversionPlannerOutputSchema = z.object({
  airports: z.array(AirportSchema).length(3).describe('An array of the top 3 recommended diversion airports.'),
});
export type DiversionPlannerOutput = z.infer<typeof DiversionPlannerOutputSchema>;

export async function diversionPlanner(input: DiversionPlannerInput): Promise<DiversionPlannerOutput> {
  return await diversionPlannerFlow(input);
}

const diversionPlannerPrompt = ai.definePrompt({
  name: 'diversionPlannerPrompt',
  input: { schema: DiversionPlannerInputSchema },
  output: { schema: DiversionPlannerOutputSchema },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are an expert flight dispatcher. Given the aircraft's current location and an emergency scenario, you must recommend the top 3 most suitable diversion airports.

Consider factors relevant to the scenario. For example:
- For an engine failure, prioritize airports with long runways.
- For an electrical failure, prioritize airports with good weather and visual approaches.
- For a medical emergency, prioritize airports near major cities with hospitals.

Current Aircraft Location:
- Latitude: {{{currentLocation.latitude}}}
- Longitude: {{{currentLocation.longitude}}}

Emergency Scenario: {{{scenario}}}

Based on this information, provide the 3 best diversion options. For each airport, calculate the approximate distance in nautical miles and the estimated fuel required (assume a fuel burn of 500 lbs/hr and a ground speed of 250 kts).

Your response must be only the JSON object.
`,
});

const diversionPlannerFlow = ai.defineFlow(
  {
    name: 'diversionPlannerFlow',
    inputSchema: DiversionPlannerInputSchema,
    outputSchema: DiversionPlannerOutputSchema,
  },
  async (input) => {
    const { output } = await diversionPlannerPrompt(input);
    return output!;
  }
);
