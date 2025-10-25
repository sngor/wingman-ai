
'use server';

/**
 * @fileOverview This flow allows pilots to log discrepancies or squawks via voice command.
 *
 * - automatedMaintenanceReport - A function that handles the process of transcribing voice input,
 *   categorizing the severity of the issue, and formatting a professional maintenance report.
 * - AutomatedMaintenanceReportInput - The input type for the automatedMaintenanceReport function,
 *   which includes the voice recording data URI.
 * - AutomatedMaintenanceReportOutput - The return type for the automatedMaintenanceReport function,
 *   which includes the formatted maintenance report.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleSearch} from '@genkit-ai/google-genai/plugins';

const AutomatedMaintenanceReportInputSchema = z.object({
  voiceRecordingDataUri: z
    .string()
    .describe(
      'A voice recording of the discrepancy or squawk, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
});
export type AutomatedMaintenanceReportInput = z.infer<typeof AutomatedMaintenanceReportInputSchema>;

const AutomatedMaintenanceReportOutputSchema = z.object({
  maintenanceReport: z.string().describe('A professional, electronic maintenance write-up.'),
});
export type AutomatedMaintenanceReportOutput = z.infer<typeof AutomatedMaintenanceReportOutputSchema>;

export async function automatedMaintenanceReport(
  input: AutomatedMaintenanceReportInput
): Promise<AutomatedMaintenanceReportOutput> {
  return automatedMaintenanceReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'automatedMaintenanceReportPrompt',
  input: {schema: AutomatedMaintenanceReportInputSchema},
  output: {schema: AutomatedMaintenanceReportOutputSchema},
  tools: [googleSearch],
  prompt: `You are an expert aviation maintenance technician.

You will receive a voice recording of a pilot describing a discrepancy or squawk with their aircraft.

Your task is to transcribe the recording, categorize the severity of the issue based on aviation regulations (MEL/CDL), and automatically format a professional, electronic maintenance write-up that is immediately available to ground maintenance crew upon landing. The maintenance report should be detailed and easy to understand for the maintenance crew.

Use the web search tool to find the most up-to-date information for troubleshooting and repair procedures.

Here is the voice recording: {{media url=voiceRecordingDataUri}}
`,
});

const automatedMaintenanceReportFlow = ai.defineFlow(
  {
    name: 'automatedMaintenanceReportFlow',
    inputSchema: AutomatedMaintenanceReportInputSchema,
    outputSchema: AutomatedMaintenanceReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
