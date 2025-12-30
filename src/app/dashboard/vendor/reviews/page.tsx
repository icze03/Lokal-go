'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ReviewInsightsClient } from "@/components/review-insights-client";

type Review = {
  id: string;
  text: string;
  rating: number;
  [key: string]: any;
};

export default function ReviewsPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const reviewsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `vendors/${user.uid}/reviews`),
      orderBy("createdAt", "desc"),
      limit(20)
    );
  }, [user, firestore]);

  const { data: reviews, isLoading } = useCollection<Review>(reviewsQuery);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const getRatingBadge = (rating: number) => {
    if (rating >= 4) return 'default';
    if (rating >= 2) return 'secondary';
    return 'destructive';
  };

  return (
    <div className="space-y-6">
        <div className="space-y-1">
            <h1 className="text-3xl font-bold font-headline">Customer Reviews</h1>
            <p className="text-muted-foreground">
              Here are your most recent customer reviews.
            </p>
        </div>

      {reviews && reviews.length > 0 && (
          <ReviewInsightsClient reviews={reviews} />
      )}
      
      <Card>
        <CardHeader>
          <CardTitle>Recent Feedback</CardTitle>
          <CardDescription>A list of the latest reviews from your customers.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {reviews && reviews.length > 0 ? (
            reviews.map((review, index) => (
              <div key={review.id} className="p-4 border rounded-lg text-sm">
                <div className="flex justify-between items-center mb-2">
                  <p className="font-semibold">Reviewer #{index + 1}</p>
                  <Badge variant={getRatingBadge(review.rating)}>
                    {review.rating}/5 Stars
                  </Badge>
                </div>
                <p className="text-muted-foreground italic">"{review.text}"</p>
              </div>
            ))
          ) : (
             <p className="text-center text-muted-foreground py-8">You haven't received any customer reviews yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
