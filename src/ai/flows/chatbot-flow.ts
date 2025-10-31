
'use server';
/**
 * @fileOverview A general purpose AI chatbot for pilots.
 *
 * - askChatbot - A function that handles a single turn in a conversation.
 * - ChatbotInput - The input type for the askChatbot function.
 * - ChatbotOutput - The return type for the askChatbot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatbotInputSchema = z.object({
  prompt: z.string().describe('The user\'s message to the chatbot.'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })).optional().describe('The previous conversation history.'),
});
export type ChatbotInput = z.infer<typeof ChatbotInputSchema>;

const ChatbotOutputSchema = z.object({
  response: z.string().describe('The chatbot\'s response to the user\'s message.'),
});
export type ChatbotOutput = z.infer<typeof ChatbotOutputSchema>;

export async function askChatbot(input: ChatbotInput): Promise<ChatbotOutput> {
  return chatbotFlow(input);
}

const chatbotFlow = ai.defineFlow(
  {
    name: 'chatbotFlow',
    inputSchema: ChatbotInputSchema,
    outputSchema: ChatbotOutputSchema,
  },
  async input => {
    const {prompt, history = []} = input;
    const llm = ai.getModel('googleai/gemini-1.5-flash-latest');
    
    const response = await llm.generate({
        history: history.map(h => ({
            role: h.role,
            content: [{ text: h.content }],
        })),
        prompt: `You are Wingman AI, a helpful co-pilot assistant. Your role is to assist pilots with their questions about aviation, regulations, procedures, and any other related topics. Be concise, accurate, and helpful.

User's question: ${prompt}
`,
    });

    return {
      response: response.text,
    };
  }
);
