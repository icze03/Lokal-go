'use server';
/**
 * @fileoverview A server-side flow for generating insights from vendor reviews.
 */
import {ai} from '@/ai/genkit';
import {
  VendorReviewInsightsInput,
  VendorReviewInsightsInputSchema,
  VendorReviewInsightsOutput,
  VendorReviewInsightsOutputSchema,
} from '@/ai/schemas/vendor-review-insights';

const vendorReviewInsightsPrompt = ai.definePrompt({
  name: 'vendorReviewInsightsPrompt',
  input: {schema: VendorReviewInsightsInputSchema},
  output: {schema: VendorReviewInsightsOutputSchema},
  prompt: `
    You are an expert business analyst specializing in the food service industry.
    Your task is to analyze a list of customer reviews for a food vendor and provide a concise, actionable summary.

    Analyze the following reviews:
    {{#each reviews}}
    - Rating: {{this.rating}}/5, Review: "{{this.text}}"
    {{/each}}

    Based on these reviews, provide the following insights:

    1.  **Positive Feedback**: A brief, bulleted list summarizing the most common positive comments. What do customers consistently like?
    2.  **Areas for Improvement**: A brief, bulleted list of the most common constructive criticisms or suggestions. What should the vendor focus on improving?
    3.  **Key Theme**: A single phrase or sentence identifying the most dominant theme or topic across all reviews (e.g., "Food Quality," "Delivery Speed," "Customer Service," "Portion Sizes").
  `,
});

export async function getVendorReviewInsights(
  input: VendorReviewInsightsInput
): Promise<VendorReviewInsightsOutput> {
  const {output} = await vendorReviewInsightsPrompt(input);
  return output!;
}
