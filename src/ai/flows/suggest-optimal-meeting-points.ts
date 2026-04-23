'use server';

/**
 * @fileOverview Suggests optimal meeting points along a route, considering safety and convenience.
 *
 * - suggestOptimalMeetingPoints - A function that suggests meeting points.
 * - SuggestOptimalMeetingPointsInput - The input type for the suggestOptimalMeetingPoints function.
 * - SuggestOptimalMeetingPointsOutput - The return type for the suggestOptimalMeetingPoints function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestOptimalMeetingPointsInputSchema = z.object({
  startLocation: z.string().describe('The starting location of the route.'),
  endLocation: z.string().describe('The ending location of the route.'),
  numSuggestions: z
    .number()
    .default(3)
    .describe('The number of meeting point suggestions to generate.'),
});
export type SuggestOptimalMeetingPointsInput = z.infer<
  typeof SuggestOptimalMeetingPointsInputSchema
>;

const SuggestOptimalMeetingPointsOutputSchema = z.object({
  meetingPoints: z.array(
    z.object({
      locationName: z.string().describe('The name of the meeting point location.'),
      latitude: z.number().describe('The latitude of the meeting point.'),
      longitude: z.number().describe('The longitude of the meeting point.'),
      description: z
        .string()
        .describe(
          'A description of the meeting point, including safety and convenience factors.'
        ),
    })
  ),
});
export type SuggestOptimalMeetingPointsOutput = z.infer<
  typeof SuggestOptimalMeetingPointsOutputSchema
>;

export async function suggestOptimalMeetingPoints(
  input: SuggestOptimalMeetingPointsInput
): Promise<SuggestOptimalMeetingPointsOutput> {
  return suggestOptimalMeetingPointsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestOptimalMeetingPointsPrompt',
  input: {schema: SuggestOptimalMeetingPointsInputSchema},
  output: {schema: SuggestOptimalMeetingPointsOutputSchema},
  prompt: `Suggest {{{numSuggestions}}} convenient and safe meeting points along the route from {{{startLocation}}} to {{{endLocation}}}.

Consider factors like public transportation access, visibility, and parking availability when determining the meeting points.

Format the response as a JSON object with a "meetingPoints" array. Each meeting point should include the locationName, latitude, longitude, and a description of why it's a good meeting spot.`,
});

const suggestOptimalMeetingPointsFlow = ai.defineFlow(
  {
    name: 'suggestOptimalMeetingPointsFlow',
    inputSchema: SuggestOptimalMeetingPointsInputSchema,
    outputSchema: SuggestOptimalMeetingPointsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
