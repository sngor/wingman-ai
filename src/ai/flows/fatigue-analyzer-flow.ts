'use server';
/**
 * @fileOverview A flow for analyzing pilot fatigue from a video frame.
 *
 * - analyzeFatigue - A function that returns a focus score and analysis based on an image.
 * - FatigueAnalysisInput - The input type for the analyzeFatigue function.
 * - FatigueAnalysisOutput - The return type for the analyzeFatigue function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const FatigueAnalysisInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A single video frame image as a data URI. Expected format: 'data:image/jpeg;base64,<encoded_data>'."
    ),
});
export type FatigueAnalysisInput = z.infer<typeof FatigueAnalysisInputSchema>;

export const FatigueAnalysisOutputSchema = z.object({
  focusScore: z
    .number()
    .min(0)
    .max(100)
    .describe(
      'A score from 0 (very fatigued) to 100 (fully alert) based on the visual analysis.'
    ),
  analysis: z
    .string()
    .describe(
      'A brief, one-sentence analysis of the key fatigue indicators observed.'
    ),
});
export type FatigueAnalysisOutput = z.infer<typeof FatigueAnalysisOutputSchema>;

export async function analyzeFatigue(
  input: FatigueAnalysisInput
): Promise<FatigueAnalysisOutput> {
  return await fatigueAnalysisFlow(input);
}

const fatigueAnalysisPrompt = ai.definePrompt({
  name: 'fatigueAnalysisPrompt',
  input: { schema: FatigueAnalysisInputSchema },
  output: { schema: FatigueAnalysisOutputSchema },
  prompt: `You are an expert at analyzing human fatigue from facial cues in an image.
Analyze the provided image of a pilot. Look for indicators like eye closure (PERCLOS), blink rate, head position, and yawning.

Based on your analysis, provide a 'focusScore' from 0 (very fatigued) to 100 (fully alert). A score below 70 indicates noticeable fatigue. Also, provide a brief, one-sentence 'analysis' summarizing your key observation.

Image to analyze: {{media url=imageDataUri}}`,
});

const fatigueAnalysisFlow = ai.defineFlow(
  {
    name: 'fatigueAnalysisFlow',
    inputSchema: FatigueAnalysisInputSchema,
    outputSchema: FatigueAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await fatigueAnalysisPrompt(input);
    return output!;
  }
);
