
'use server';
/**
 * @fileOverview This flow generates a multi-question quiz for aviation test preparation.
 *
 * - generateQuiz - A function that returns a multi-question quiz for a given exam and topic.
 * - QuizInput - The input type for the generateQuiz function.
 * - QuizOutput - The return type for the generateQuiz function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const QuizInputSchema = z.object({
  examType: z.string().describe('The type of FAA written exam (e.g., "Private Pilot", "Instrument Rating").'),
  topic: z.string().describe('The specific topic for the questions (e.g., "Airspace", "Weather", "Aerodynamics").'),
});
export type QuizInput = z.infer<typeof QuizInputSchema>;

const QuizQuestionSchema = z.object({
  question: z.string().describe('The generated multiple-choice practice question.'),
  options: z.array(z.string()).length(4).describe('An array of four potential answers.'),
  answer: z.string().describe('The correct answer to the question.'),
  explanation: z.string().describe('A brief explanation for why the answer is correct.'),
  topic: z.string().describe('The specific sub-topic of this question (e.g., "Class B Airspace", "Thunderstorms").'),
});

const QuizOutputSchema = z.object({
    questions: z.array(QuizQuestionSchema).length(5).describe('An array of 5 quiz questions.'),
});
export type QuizOutput = z.infer<typeof QuizOutputSchema>;
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;


export async function generateQuiz(input: QuizInput): Promise<QuizOutput> {
  return await quizFlow(input);
}

const quizPrompt = ai.definePrompt({
  name: 'quizPrompt',
  input: { schema: QuizInputSchema },
  output: { schema: QuizOutputSchema },
  model: 'googleai/gemini-2.5-flash',
  prompt: `You are an expert FAA exam question writer.
Generate a challenging and realistic 5-question multiple-choice quiz for the specified exam type and topic.
Each question should be in a format commonly found on FAA written exams.
For each question, provide 4 potential options.
For each question, provide the correct answer, a concise explanation for why it is correct, and a specific sub-topic for the question.

Exam Type: {{{examType}}}
Topic: {{{topic}}}
`,
});

const quizFlow = ai.defineFlow(
  {
    name: 'quizFlow',
    inputSchema: QuizInputSchema,
    outputSchema: QuizOutputSchema,
  },
  async (input) => {
    const { output } = await quizPrompt(input);
    return output!;
  }
);
