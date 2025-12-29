'use server';

import { getVendorReviewInsights } from "@/ai/flows/vendor-review-insights";
import type { VendorReviewInsightsInput } from "@/ai/schemas/vendor-review-insights";

export async function generateInsightsAction(input: VendorReviewInsightsInput) {
    try {
        const insights = await getVendorReviewInsights(input);
        return { success: true, data: insights };
    } catch (error) {
        console.error("Error generating insights:", error);
        return { success: false, error: "Failed to generate insights. Please try again." };
    }
}
