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
