'use server';

import { getVendorReviewInsights, VendorReviewInsightsInput } from "@/ai/flows/vendor-review-insights";

export async function generateInsightsAction(input: VendorReviewInsightsInput) {
    try {
        const insights = await getVendorReviewInsights(input);
        return { success: true, data: insights };
    } catch (error) {
        console.error("Error generating insights:", error);
        return { success: false, error: "Failed to generate insights. Please try again." };
    }
}
