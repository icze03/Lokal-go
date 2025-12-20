import { ReviewInsightsClient } from "@/components/review-insights-client";
import type { VendorReviewInsightsInput } from "@/ai/flows/vendor-review-insights";

const mockReviews: VendorReviewInsightsInput['reviews'] = [
    { text: "The pizza was absolutely amazing! Best I've had in a long time. Delivery was quick too.", rating: 5 },
    { text: "Good food, but the delivery took almost an hour. The driver was very apologetic though.", rating: 3 },
    { text: "My order was cold when it arrived. The taste was okay, but I had to reheat it.", rating: 2 },
    { text: "Incredible pasta! The carbonara was authentic and delicious. Will definitely order again.", rating: 5 },
    { text: "The packaging was really poor. My soup spilled all over the bag.", rating: 1 },
    { text: "I love supporting this local place. The food is always consistent and tastes like home.", rating: 4 },
    { text: "Portion size was a bit small for the price. Flavour was good though.", rating: 3 },
];

export default function ReviewsPage() {
  return (
    <div className="space-y-6">
        <div className="space-y-1">
            <h1 className="text-3xl font-bold font-headline">Review Insights</h1>
            <p className="text-muted-foreground">
            Use AI to understand your customer feedback and improve your service.
            </p>
        </div>
      
      <ReviewInsightsClient reviews={mockReviews} />
    </div>
  );
}
