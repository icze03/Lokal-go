'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Lightbulb, ThumbsUp, ChevronsUp, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { generateInsightsAction } from '@/app/dashboard/reviews/_actions';
import type { VendorReviewInsightsInput, VendorReviewInsightsOutput } from "@/ai/schemas/vendor-review-insights";
import { useToast } from '@/hooks/use-toast';

type Review = {
  text: string;
  rating: number;
  [key: string]: any; // Allow other properties from Firestore
};

interface ReviewInsightsClientProps {
  reviews: Review[];
}

export function ReviewInsightsClient({ reviews }: ReviewInsightsClientProps) {
  const [isPending, startTransition] = useTransition();
  const [insights, setInsights] = useState<VendorReviewInsightsOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleGenerateInsights = () => {
    setError(null);
    setInsights(null);
    startTransition(async () => {
      // CRITICAL FIX: Sanitize the reviews to only pass plain data to the server action.
      // The Firestore `Timestamp` object in `createdAt` cannot be serialized.
      const sanitizedReviews = reviews.map(review => ({
        text: review.text,
        rating: review.rating,
      }));

      const result = await generateInsightsAction({ reviews: sanitizedReviews });
      if (result.success && result.data) {
        setInsights(result.data);
      } else {
        const errorMessage = result.error || "An unknown error occurred.";
        setError(errorMessage);
        toast({
          variant: "destructive",
          title: "An error occurred",
          description: errorMessage,
        });
      }
    });
  };

  const getRatingBadge = (rating: number) => {
    if (rating >= 4) return 'default';
    if (rating >= 2) return 'secondary';
    return 'destructive';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-1 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer Reviews</CardTitle>
              <CardDescription>Here are your 10 most recent customer reviews.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-h-[500px] overflow-y-auto">
              {reviews.map((review, index) => (
                <div key={index} className="p-3 border rounded-lg text-sm">
                  <div className="flex justify-between items-center mb-1">
                    <p className="font-semibold">Reviewer #{index + 1}</p>
                    <Badge variant={getRatingBadge(review.rating)}>
                      {review.rating}/5 Stars
                    </Badge>
                  </div>
                  <p className="text-muted-foreground italic">"{review.text}"</p>
                </div>
              ))}
            </CardContent>
          </Card>
          <Button onClick={handleGenerateInsights} disabled={isPending || reviews.length === 0}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate AI Insights
              </>
            )}
          </Button>
      </div>


      <div className="lg:col-span-2 space-y-6">
        {isPending && (
             <Card className="flex flex-col items-center justify-center text-center p-8 min-h-[400px]">
                <CardHeader>
                    <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto" />
                    <CardTitle className="mt-4">Analyzing Feedback...</CardTitle>
                    <CardDescription>Our AI is processing your customer reviews to generate valuable insights. This may take a moment.</CardDescription>
                </CardHeader>
            </Card>
        )}
        
        {error && !isPending && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error Generating Insights</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {!insights && !isPending && !error && (
            <Card className="flex flex-col items-center justify-center text-center p-8 min-h-[400px] border-dashed">
                <CardHeader>
                    <div className="mx-auto bg-secondary p-4 rounded-full w-fit">
                      <Lightbulb className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <CardTitle className="mt-4">Your Insights Will Appear Here</CardTitle>
                    <CardDescription>Click the "Generate AI Insights" button to analyze your reviews and get a summary of customer feedback.</CardDescription>
                </CardHeader>
            </Card>
        )}

        {insights && !isPending && (
            <>
            <Card>
                <CardHeader>
                    <CardTitle>AI Summary</CardTitle>
                    <CardDescription>The most common theme in your recent reviews is <Badge variant="secondary">{insights.keyTheme}</Badge>.</CardDescription>
                </CardHeader>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-green-500/50">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <ThumbsUp className="h-6 w-6 text-green-500" />
                        <CardTitle>What Customers Liked</CardTitle>
                    </div>
                    <CardDescription>A summary of positive feedback from your customers.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p>{insights.positiveFeedback}</p>
                </CardContent>
                </Card>
                <Card className="border-orange-500/50">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <ChevronsUp className="h-6 w-6 text-orange-500" />
                        <CardTitle>Areas for Improvement</CardTitle>
                    </div>
                    <CardDescription>Actionable insights based on customer feedback.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p>{insights.areasForImprovement}</p>
                </CardContent>
                </Card>
            </div>
            </>
        )}
      </div>
    </div>
  );
}
