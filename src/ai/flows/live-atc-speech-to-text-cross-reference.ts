
'use server';

/**
 * @fileOverview This flow transcribes ATC clearances and cross-references them with the flight plan.
 *
 * - crossReferenceAtcClearance - A function that transcribes ATC audio, compares it to a flight plan, and returns discrepancies and a confirmation check.
 * - AtcClearanceInput - The input type for the crossReferenceAtcClearance function.
 * - AtcClearanceOutput - The return type for the crossReferenceAtcClearance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AtcClearanceInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "Audio data of the ATC clearance, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  flightPlan: z.string().describe('The current flight plan in a text format.'),
});
export type AtcClearanceInput = z.infer<typeof AtcClearanceInputSchema>;

const AtcClearanceOutputSchema = z.object({
  transcription: z.string().describe('The transcribed text from the ATC audio.'),
  discrepancies: z
    .array(z.string())
    .describe('A list of discrepancies found between the ATC clearance and the flight plan.'),
  confirmationCheck: z
    .string()
    .describe(
      'A confirmation message for the pilot to verify the ATC clearance against the flight plan.'
    ),
});
export type AtcClearanceOutput = z.infer<typeof AtcClearanceOutputSchema>;

export async function crossReferenceAtcClearance(
  input: AtcClearanceInput
): Promise<AtcClearanceOutput> {
  return crossReferenceAtcClearanceFlow(input);
}

const atcCrossReferencePrompt = ai.definePrompt({
  name: 'atcCrossReferencePrompt',
  input: {schema: AtcClearanceInputSchema},
  output: {schema: AtcClearanceOutputSchema},
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are an AI assistant for pilots, designed to improve flight safety.

Your first task is to transcribe the provided ATC clearance audio.
Once transcribed, you will compare the clearance to the provided flight plan to identify any discrepancies in altitude, routing, or squawk code.

Finally, you will generate:
1.  An accurate transcription of the audio.
2.  A list of any discrepancies found. If none, return an empty array.
3.  A concise confirmation check for the pilot to read back, including the most critical instructions (altitude, heading, squawk).

Flight Plan: {{{flightPlan}}}

ATC Clearance Audio: {{media url=audioDataUri}}`,
});

const crossReferenceAtcClearanceFlow = ai.defineFlow(
  {
    name: 'crossReferenceAtcClearanceFlow',
    inputSchema: AtcClearanceInputSchema,
    outputSchema: AtcClearanceOutputSchema,
  },
  async input => {
    const {output} = await atcCrossReferencePrompt(input);
    return output!;
  }
);
