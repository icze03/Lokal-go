import {z} from 'zod';

export const VendorReviewInsightsInputSchema = z.object({
  reviews: z.array(
    z.object({
      rating: z.number(),
      text: z.string(),
    })
  ),
});

export type VendorReviewInsightsInput = z.infer<
  typeof VendorReviewInsightsInputSchema
>;

export const VendorReviewInsightsOutputSchema = z.object({
  positiveFeedback: z
    .string()
    .describe('A summary of the most common positive comments from customers.'),
  areasForImprovement: z
    .string()
    .describe(
      'A summary of the most common constructive criticisms or areas for improvement.'
    ),
  keyTheme: z
    .string()
    .describe(
      'The single most dominant theme or topic across all reviews (e.g., "Food Quality," "Delivery Speed").'
    ),
});

export type VendorReviewInsightsOutput = z.infer<
  typeof VendorReviewInsightsOutputSchema
>;
