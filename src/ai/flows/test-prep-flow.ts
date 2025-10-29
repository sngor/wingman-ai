
'use server';
/**
 * @fileOverview This flow generates a single practice question for aviation test preparation (flashcards).
 *
 * - generateTestPrepQuestion - A function that returns a single practice question and answer for a given exam and topic.
 * - TestPrepQuestionInput - The input type for the generateTestPrepQuestion function.
 * - TestPrepQuestionOutput - The return type for the generateTestPrepQuestion function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const TestPrepQuestionInputSchema = z.object({
  examType: z.string().describe('The type of FAA written exam (e.g., "Private Pilot", "Instrument Rating").'),
  topic: z.string().describe('The specific topic for the question (e.g., "Airspace", "Weather", "Aerodynamics").'),
});
export type TestPrepQuestionInput = z.infer<typeof TestPrepQuestionInputSchema>;

const TestPrepQuestionOutputSchema = z.object({
  question: z.string().describe('The generated multiple-choice or open-ended practice question.'),
  answer: z.string().describe('The correct answer to the question, with a brief, clear explanation.'),
});
export type TestPrepQuestionOutput = z.infer<typeof TestPrepQuestionOutputSchema>;

export async function generateTestPrepQuestion(input: TestPrepQuestionInput): Promise<TestPrepQuestionOutput> {
  return await testPrepQuestionFlow(input);
}

const testPrepQuestionPrompt = ai.definePrompt({
  name: 'testPrepQuestionPrompt',
  input: { schema: TestPrepQuestionInputSchema },
  output: { schema: TestPrepQuestionOutputSchema },
  model: 'googleai/gemini-2.5-flash',
  prompt: `You are an expert FAA exam question writer.
Generate a challenging and realistic practice question for the specified exam type and topic.
The question should be in a format commonly found on FAA written exams.
Provide the correct answer followed by a concise, clear explanation for why it is correct. Keep the entire answer brief and easy to digest.

Exam Type: {{{examType}}}
Topic: {{{topic}}}
`,
});

const testPrepQuestionFlow = ai.defineFlow(
  {
    name: 'testPrepQuestionFlow',
    inputSchema: TestPrepQuestionInputSchema,
    outputSchema: TestPrepQuestionOutputSchema,
  },
  async (input) => {
    const { output } = await testPrepQuestionPrompt(input);
    return output!;
  }
);
