
'use server';
/**
 * @fileOverview Generates a spoken-word audio summary of aviation news.
 *
 * - generateNewsAudioSummary - A function that returns an audio data URI of a news summary.
 * - NewsAudioSummaryInput - The input type for the generateNewsAudioSummary function.
 * - NewsAudioSummaryOutput - The return type for the generateNewsAudioSummary function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {z} from 'genkit';
import wav from 'wav';

const ArticleSchema = z.object({
  title: z.string(),
  description: z.string().nullable(),
});

const NewsAudioSummaryInputSchema = z.object({
  articles: z.array(ArticleSchema),
});
export type NewsAudioSummaryInput = z.infer<typeof NewsAudioSummaryInputSchema>;

const NewsAudioSummaryOutputSchema = z.object({
  audioDataUri: z.string().describe("The generated audio summary as a base64-encoded WAV data URI."),
});
export type NewsAudioSummaryOutput = z.infer<typeof NewsAudioSummaryOutputSchema>;

export async function generateNewsAudioSummary(input: NewsAudioSummaryInput): Promise<NewsAudioSummaryOutput> {
  return await newsAudioSummaryFlow(input);
}


async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const newsAudioSummaryFlow = ai.defineFlow(
    {
        name: 'newsAudioSummaryFlow',
        inputSchema: NewsAudioSummaryInputSchema,
        outputSchema: NewsAudioSummaryOutputSchema,
    },
    async (input) => {
        // Step 1: Generate a text summary of the articles
        const { output: summaryOutput } = await ai.generate({
            model: 'googleai/gemini-2.5-pro',
            prompt: `You are an aviation news anchor. Create a single, concise summary paragraph from the following article headlines and descriptions. The summary should be fluid and natural-sounding, suitable for a spoken-word briefing.

Articles:
${JSON.stringify(input.articles, null, 2)}

Provide only the summary text.`,
        });

        const summaryText = summaryOutput!.text;
        if (!summaryText) {
            throw new Error('Failed to generate text summary.');
        }

        // Step 2: Convert the text summary to speech
        const { media } = await ai.generate({
            model: googleAI.model('gemini-2.5-flash-preview-tts'),
            config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Algenib' },
                    },
                },
            },
            prompt: summaryText,
        });

        if (!media) {
            throw new Error('no media returned from TTS model');
        }

        const audioBuffer = Buffer.from(
            media.url.substring(media.url.indexOf(',') + 1),
            'base64'
        );
        
        const wavBase64 = await toWav(audioBuffer);
        
        return {
            audioDataUri: 'data:audio/wav;base64,' + wavBase64,
        };
    }
);
