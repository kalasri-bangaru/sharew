'use server';
/**
 * @fileOverview A Gemini API powered ride planning assistant.
 *
 * - geminiAssistedRidePlanning - A function that provides travel tips and answers queries about ride planning.
 * - GeminiAssistedRidePlanningInput - The input type for the geminiAssistedRidePlanning function.
 * - GeminiAssistedRidePlanningOutput - The return type for the geminiAssistedRidePlanning function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeminiAssistedRidePlanningInputSchema = z.object({
  query: z.string().describe('The user query about ride planning.'),
});
export type GeminiAssistedRidePlanningInput = z.infer<typeof GeminiAssistedRidePlanningInputSchema>;

const GeminiAssistedRidePlanningOutputSchema = z.object({
  response: z.string().describe('The response from Gemini API providing travel tips and answering the query.'),
});
export type GeminiAssistedRidePlanningOutput = z.infer<typeof GeminiAssistedRidePlanningOutputSchema>;

export async function geminiAssistedRidePlanning(input: GeminiAssistedRidePlanningInput): Promise<GeminiAssistedRidePlanningOutput> {
  return geminiAssistedRidePlanningFlow(input);
}

const geminiAssistedRidePlanningFlow = ai.defineFlow(
  {
    name: 'geminiAssistedRidePlanningFlow',
    inputSchema: GeminiAssistedRidePlanningInputSchema,
    outputSchema: GeminiAssistedRidePlanningOutputSchema,
  },
  async input => {
    const llmResponse = await ai.generate({
      prompt: `You are a helpful assistant for ride planning. Provide travel tips and answer the following query:

${input.query}`,
    });
    
    return {
        response: llmResponse.text,
    };
  }
);
