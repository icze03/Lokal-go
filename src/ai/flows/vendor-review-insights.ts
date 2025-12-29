'use server';

/**
 * @fileOverview An AI agent for providing vendor review insights.
 *
 * - getVendorReviewInsights - A function that generates insights from customer reviews for vendors.
 */

import {ai} from '@/ai/genkit';
import {
  VendorReviewInsightsInputSchema,
  VendorReviewInsightsOutputSchema,
  type VendorReviewInsightsInput,
  type VendorReviewInsightsOutput
} from '@/ai/schemas/vendor-review-insights';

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
