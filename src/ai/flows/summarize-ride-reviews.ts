'use server';

/**
 * @fileOverview Summarizes ride reviews for a driver, highlighting key positive and negative feedback.
 *
 * - summarizeRideReviews - A function that handles the summarization of ride reviews.
 * - SummarizeRideReviewsInput - The input type for the summarizeRideReviews function.
 * - SummarizeRideReviewsOutput - The return type for the summarizeRideReviews function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeRideReviewsInputSchema = z.object({
  driverId: z.string().describe('The ID of the driver to summarize reviews for.'),
  reviews: z
    .array(z.string())
    .describe('An array of ride review strings for the driver.'),
});
export type SummarizeRideReviewsInput = z.infer<typeof SummarizeRideReviewsInputSchema>;

const SummarizeRideReviewsOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A summary of the ride reviews, highlighting key positive and negative feedback.
Include the number of reviews that were provided.'
    ),
});
export type SummarizeRideReviewsOutput = z.infer<typeof SummarizeRideReviewsOutputSchema>;

export async function summarizeRideReviews(input: SummarizeRideReviewsInput): Promise<SummarizeRideReviewsOutput> {
  return summarizeRideReviewsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeRideReviewsPrompt',
  input: {schema: SummarizeRideReviewsInputSchema},
  output: {schema: SummarizeRideReviewsOutputSchema},
  prompt: `You are an AI assistant that summarizes ride reviews for a driver.
  Summarize the following reviews, highlighting key positive and negative feedback. Include the total number of reviews in the summary.

  Reviews: {{#each reviews}}{{{this}}}\n{{/each}}
  `,
});

const summarizeRideReviewsFlow = ai.defineFlow(
  {
    name: 'summarizeRideReviewsFlow',
    inputSchema: SummarizeRideReviewsInputSchema,
    outputSchema: SummarizeRideReviewsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
