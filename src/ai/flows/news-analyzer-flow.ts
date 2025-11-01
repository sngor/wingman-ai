
'use server';
/**
 * @fileOverview Analyzes news articles to detect critical aviation alerts.
 *
 * - newsAnalyzer - A function that checks for major alerts in a list of news articles.
 * - NewsAnalyzerInput - The input type for the newsAnalyzer function.
 * - NewsAnalyzerOutput - The return type for the newsAnalyzer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ArticleSchema = z.object({
  title: z.string(),
  description: z.string().nullable(),
});

const NewsAnalyzerInputSchema = z.object({
  articles: z.array(ArticleSchema),
});
export type NewsAnalyzerInput = z.infer<typeof NewsAnalyzerInputSchema>;

const NewsAnalyzerOutputSchema = z.object({
  isAlert: z.boolean().describe('Whether a critical, urgent alert was found.'),
  alertTitle: z.string().describe('A short, urgent title for the alert. E.g., "Fleet Grounding Alert".'),
  alertMessage: z.string().describe('A one-sentence summary of the critical issue.'),
});
export type NewsAnalyzerOutput = z.infer<typeof NewsAnalyzerOutputSchema>;


export async function newsAnalyzer(input: NewsAnalyzerInput): Promise<NewsAnalyzerOutput> {
    return newsAnalyzerFlow(input);
}


const newsAnalyzerPrompt = ai.definePrompt({
    name: 'newsAnalyzerPrompt',
    input: { schema: z.object({ articlesJsonString: z.string() }) },
    output: { schema: NewsAnalyzerOutputSchema },
    model: 'googleai/gemini-2.5-flash',
    prompt: `You are an expert aviation safety analyst. Your task is to scan a list of news article headlines and descriptions to identify any CRITICAL and URGENT safety-of-flight issues that would require a pilot's immediate attention.

Focus ONLY on topics like:
- Widespread fleet groundings (e.g., "FAA grounds all Boeing 737 MAX aircraft").
- Urgent, emergency Airworthiness Directives (ADs).
- Major, widespread avionics or navigation system outages (e.g., GPS, WAAS).
- Significant and immediate regulatory changes impacting all pilots.

Do NOT flag general news, individual accidents, financial news, or minor incidents. The bar for an alert is very high.

If a critical issue is found, set isAlert to true and provide a concise title and one-sentence summary. Otherwise, set isAlert to false.

Analyze the following articles:
{{{articlesJsonString}}}
`,
});

const newsAnalyzerFlow = ai.defineFlow(
    {
        name: 'newsAnalyzerFlow',
        inputSchema: NewsAnalyzerInputSchema,
        outputSchema: NewsAnalyzerOutputSchema,
    },
    async (input) => {
        const { output } = await newsAnalyzerPrompt({
            articlesJsonString: JSON.stringify(input.articles, null, 2),
        });
        return output!;
    }
);
