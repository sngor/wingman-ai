
'use server';

/**
 * @fileOverview This flow allows pilots to log discrepancies or squawks via voice command.
 *
 * - generateMaintenanceReport - A function that transcribes a voice recording and generates a professional maintenance report.
 * - MaintenanceReportInput - The input type for the generateMaintenanceReport function.
 * - MaintenanceReportOutput - The return type for the generateMaintenanceReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MaintenanceReportInputSchema = z.object({
  voiceRecordingDataUri: z
    .string()
    .describe(
      "A voice recording of the discrepancy or squawk, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type MaintenanceReportInput = z.infer<typeof MaintenanceReportInputSchema>;

const MaintenanceReportOutputSchema = z.object({
  maintenanceReport: z.string().describe('A professional, electronic maintenance write-up with distinct sections for Aircraft, Discrepancy, Severity, and Action Required.'),
});
export type MaintenanceReportOutput = z.infer<typeof MaintenanceReportOutputSchema>;

export async function generateMaintenanceReport(
  input: MaintenanceReportInput
): Promise<MaintenanceReportOutput> {
  return generateMaintenanceReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'maintenanceReportPrompt',
  input: {schema: MaintenanceReportInputSchema},
  output: {schema: MaintenanceReportOutputSchema},
  model: 'googleai/gemini-2.5-flash',
  prompt: `You are an expert aviation maintenance technician.

You will receive a voice recording of a pilot describing a discrepancy or squawk with their aircraft.

Your task is to transcribe the recording, categorize the severity of the issue based on aviation regulations (MEL/CDL), and automatically format a professional, electronic maintenance write-up.

The report MUST be structured with the following distinct sections:
- Aircraft: (e.g., N12345, C172)
- Discrepancy: (Detailed description of the issue)
- Severity: (e.g., Routine, Urgent, AOG - Aircraft on Ground)
- Action Required: (e.g., "Investigate and repair before next flight.")

Here is the voice recording: {{media url=voiceRecordingDataUri}}
`,
});

const generateMaintenanceReportFlow = ai.defineFlow(
  {
    name: 'generateMaintenanceReportFlow',
    inputSchema: MaintenanceReportInputSchema,
    outputSchema: MaintenanceReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
