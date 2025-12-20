'use server';

/**
 * @fileOverview An AI agent for providing vendor review insights.
 *
 * - getVendorReviewInsights - A function that generates insights from customer reviews for vendors.
 * - VendorReviewInsightsInput - The input type for the getVendorReviewInsights function.
 * - VendorReviewInsightsOutput - The return type for the getVendorReviewInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VendorReviewInsightsInputSchema = z.object({
  reviews: z.array(
    z.object({
      text: z.string().describe('The text content of the customer review.'),
      rating: z.number().describe('The rating given by the customer (e.g., 1-5).'),
    })
  ).describe('An array of customer reviews.'),
});
export type VendorReviewInsightsInput = z.infer<typeof VendorReviewInsightsInputSchema>;

const VendorReviewInsightsOutputSchema = z.object({
  summary: z.string().describe('A summary of the customer reviews, highlighting key areas for improvement and positive feedback.'),
  positiveFeedback: z.array(z.string()).describe('Specific examples of positive feedback from the reviews.'),
  areasForImprovement: z.array(z.string()).describe('Specific areas where the vendor can improve based on the reviews.'),
});
export type VendorReviewInsightsOutput = z.infer<typeof VendorReviewInsightsOutputSchema>;

export async function getVendorReviewInsights(input: VendorReviewInsightsInput): Promise<VendorReviewInsightsOutput> {
  return vendorReviewInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'vendorReviewInsightsPrompt',
  input: {schema: VendorReviewInsightsInputSchema},
  output: {schema: VendorReviewInsightsOutputSchema},
  prompt: `You are an AI assistant that analyzes customer reviews for a vendor and provides actionable insights.

  Your goal is to:
  1. Summarize the overall sentiment of the reviews.
  2. Identify specific positive feedback mentioned in the reviews.
  3. Identify areas where the vendor can improve based on the reviews.

  Consider the rating given by the customer when determining if it should impact the summary.
  For example, a 1-star review should be weighted more heavily than a 5-star review when determining areas for improvement.

  Reviews:
  {{#each reviews}}
  Review: {{{this.text}}}
  Rating: {{{this.rating}}}
  {{/each}}
  `,
});

const vendorReviewInsightsFlow = ai.defineFlow(
  {
    name: 'vendorReviewInsightsFlow',
    inputSchema: VendorReviewInsightsInputSchema,
    outputSchema: VendorReviewInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
