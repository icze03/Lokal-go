'use server';

/**
 * @fileOverview An AI agent for providing vendor review insights.
 *
 * - getVendorReviewInsights - A function that generates insights from customer reviews for vendors.
 * - VendorReviewInsightsInput - The input type for the getVendorReviewAI function.
 * - VendorReviewInsightsOutput - The return type for the getVendorReviewAI function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const VendorReviewInsightsInputSchema = z.object({
  reviews: z.array(
    z.object({
      text: z.string().describe('The text content of the customer review.'),
      rating: z.number().describe('The rating given by the customer (e.g., 1-5).'),
    })
  ).describe('An array of customer reviews.'),
});
export type VendorReviewInsightsInput = z.infer<typeof VendorReviewInsightsInputSchema>;


export const VendorReviewInsightsOutputSchema = z.object({
    positiveFeedback: z.string().describe("A summary of the key positive themes from the reviews. What did customers consistently like?"),
    areasForImprovement: z.string().describe("A summary of the most critical areas for improvement based on the reviews. What did customers dislike?"),
    keyTheme: z.string().describe("The single most common theme or topic mentioned across all reviews (e.g., 'food quality', 'delivery speed', 'customer service')."),
});
export type VendorReviewInsightsOutput = z.infer<typeof VendorReviewInsightsOutputSchema>;

const vendorReviewInsightsPrompt = ai.definePrompt(
  {
    name: 'vendorReviewInsightsPrompt',
    input: { schema: VendorReviewInsightsInputSchema },
    output: { schema: VendorReviewInsightsOutputSchema },
    prompt: `You are an expert business analyst specializing in the food service industry. Your task is to analyze a list of customer reviews for a local food vendor and provide a clear, concise, and actionable summary.

    Analyze the following reviews:
    {{#each reviews}}
    - Review: "{{this.text}}", Rating: {{this.rating}}/5
    {{/each}}
    
    Based on these reviews, please provide the following insights:
    1.  **Positive Feedback**: Summarize what customers consistently liked.
    2.  **Areas for Improvement**: Summarize the most important things that customers think could be better.
    3.  **Key Theme**: Identify the single most talked-about aspect (e.g., "food quality", "price", "delivery time").`,
  },
);

export async function getVendorReviewInsights(input: VendorReviewInsightsInput): Promise<VendorReviewInsightsOutput> {
  const {output} = await vendorReviewInsightsPrompt(input);
  return output!;
}
