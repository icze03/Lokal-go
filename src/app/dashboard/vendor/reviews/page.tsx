'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { ReviewInsightsClient } from "@/components/review-insights-client";
import { Loader2 } from "lucide-react";
import type { VendorReviewInsightsInput } from "@/ai/flows/vendor-review-insights";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ReviewsPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const reviewsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, `vendors/${user.uid}/reviews`);
  }, [user, firestore]);

  const { data: reviews, isLoading } = useCollection<VendorReviewInsightsInput['reviews'][0]>(reviewsQuery);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <div className="space-y-1">
            <h1 className="text-3xl font-bold font-headline">Review Insights</h1>
            <p className="text-muted-foreground">
            Use AI to understand your customer feedback and improve your service.
            </p>
        </div>
      
      {reviews && reviews.length > 0 ? (
        <ReviewInsightsClient reviews={reviews} />
      ) : (
        <Card>
            <CardHeader>
                <CardTitle>No Reviews Yet</CardTitle>
                <CardDescription>You haven't received any customer reviews yet. Once you do, you can analyze them here.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-center text-muted-foreground">Check back after you've completed some orders!</p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
