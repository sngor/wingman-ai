
'use server';

/**
 * @fileOverview This flow transcribes ATC clearances and cross-references them with the flight plan.
 *
 * - liveATCSpeechToTextCrossReference - A function that transcribes ATC audio, compares it to a flight plan, and returns discrepancies and a confirmation check.
 * - LiveATCSpeechToTextInput - The input type for the liveATCSpeechToTextCrossReference function.
 * - LiveATCSpeechToTextCrossReferenceOutput - The return type for the liveATCSpeechToTextCrossReference function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LiveATCSpeechToTextInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "Audio data of the ATC clearance, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  flightPlan: z.string().describe('The current flight plan in a text format.'),
});
export type LiveATCSpeechToTextInput = z.infer<typeof LiveATCSpeechToTextInputSchema>;

const LiveATCSpeechToTextCrossReferenceOutputSchema = z.object({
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
export type LiveATCSpeechToTextCrossReferenceOutput = z.infer<typeof LiveATCSpeechToTextCrossReferenceOutputSchema>;

export async function liveATCSpeechToTextCrossReference(
  input: LiveATCSpeechToTextInput
): Promise<LiveATCSpeechToTextCrossReferenceOutput> {
  return liveATCSpeechToTextCrossReferenceFlow(input);
}

const liveATCSpeechToTextPrompt = ai.definePrompt({
  name: 'liveATCSpeechToTextPrompt',
  input: {schema: LiveATCSpeechToTextInputSchema},
  output: {schema: LiveATCSpeechToTextCrossReferenceOutputSchema},
  model: 'googleai/gemini-1.5-pro-latest',
  prompt: `You are an AI assistant for pilots, designed to improve flight safety.

You will receive an audio transcription of an ATC clearance, and the current flight plan. You will compare the ATC clearance to the flight plan to identify any discrepancies.

Output a transcription of the ATC clearance. List out any discrepancies between the ATC clearance and the flight plan. Provide a confirmation check for the pilot to verify the ATC clearance against the flight plan, including the critical instructions.

Flight Plan: {{{flightPlan}}}

ATC Clearance Audio: {{media url=audioDataUri}}`,
});

const liveATCSpeechToTextCrossReferenceFlow = ai.defineFlow(
  {
    name: 'liveATCSpeechToTextCrossReferenceFlow',
    inputSchema: LiveATCSpeechToTextInputSchema,
    outputSchema: LiveATCSpeechToTextCrossReferenceOutputSchema,
  },
  async input => {
    const {output} = await liveATCSpeechToTextPrompt(input);
    return output!;
  }
);
