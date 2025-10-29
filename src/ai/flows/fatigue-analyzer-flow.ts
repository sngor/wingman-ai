
'use server';

/**
 * @fileOverview A flow for analyzing a pilot's focus from a webcam image.
 *
 * - analyzeFocus - A function that returns a focus score based on an image.
 * - AnalyzeFocusInput - The input type for the analyzeFocus function.
 * - AnalyzeFocusOutput - The return type for the analyzeFocus function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const AnalyzeFocusInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A snapshot from a webcam, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeFocusInput = z.infer<typeof AnalyzeFocusInputSchema>;

export const AnalyzeFocusOutputSchema = z.object({
  focusScore: z
    .number()
    .min(0)
    .max(100)
    .describe(
      'A score from 0 to 100 representing the estimated cognitive focus of the person in the image. 100 is fully focused, 0 is completely distracted or fatigued.'
    ),
  analysis: z
    .string()
    .describe(
      'A brief, one-sentence analysis of the visual cues used for the score. E.g., "The user is looking directly at the camera with eyes open."'
    ),
});
export type AnalyzeFocusOutput = z.infer<typeof AnalyzeFocusOutputSchema>;

export async function analyzeFocus(
  input: AnalyzeFocusInput
): Promise<AnalyzeFocusOutput> {
  return await focusAnalyzerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'focusAnalyzerPrompt',
  input: { schema: AnalyzeFocusInputSchema },
  output: { schema: AnalyzeFocusOutputSchema },
  model: 'googleai/gemini-pro-vision',
  prompt: `Analyze the provided webcam image of a person. Based on visual cues like eye gaze, facial expression, and posture, estimate their cognitive focus level.

Return a score from 0 (very low focus/fatigued) to 100 (very high focus).

Consider the following:
- Are their eyes open and directed towards the screen? (High focus)
- Are they looking away, down, or are their eyes closed? (Low focus)
- Does their facial expression seem alert or tired?

Image: {{media url=imageDataUri}}

Your response MUST be only the JSON object.
`,
});

const focusAnalyzerFlow = ai.defineFlow(
  {
    name: 'focusAnalyzerFlow',
    inputSchema: AnalyzeFocusInputSchema,
    outputSchema: AnalyzeFocusOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
