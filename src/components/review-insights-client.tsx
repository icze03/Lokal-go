'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Lightbulb, ThumbsUp, ChevronsUp, Loader2, AlertCircle } from 'lucide-react';
import { generateInsightsAction } from '@/app/dashboard/reviews/_actions';
import type { VendorReviewInsightsInput, VendorReviewInsightsOutput } from '@/ai/flows/vendor-review-insights';
import { useToast } from '@/hooks/use-toast';

type Review = VendorReviewInsightsInput['reviews'][0];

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
    startTransition(async () => {
      // Sanitize the reviews to only pass plain data to the server action.
      const sanitizedReviews = reviews.map(review => ({
        text: review.text,
        rating: review.rating,
      }));

      const result = await generateInsightsAction({ reviews: sanitizedReviews });
      if (result.success) {
        setInsights(result.data);
      } else {
        setError(result.error);
        toast({
          variant: "destructive",
          title: "An error occurred",
          description: result.error,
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
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>Customer Reviews</CardTitle>
          <CardDescription>Here are your 10 most recent customer reviews.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
          {reviews.map((review, index) => (
            <div key={index} className="p-4 border rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <p className="font-semibold">Customer #{index + 1}</p>
                <Badge variant={getRatingBadge(review.rating)}>
                  Rating: {review.rating}/5
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{review.text}</p>
            </div>
          ))}
        </CardContent>
        <CardFooter>
            <Button onClick={handleGenerateInsights} disabled={isPending} className="w-full">
                {isPending ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                    </>
                ) : (
                    <>
                        <Lightbulb className="mr-2 h-4 w-4" />
                        Generate AI Insights
                    </>
                )}
            </Button>
        </CardFooter>
      </Card>

      <div className="lg:col-span-2 space-y-8">
        {!insights && !isPending && !error && (
            <Card className="flex flex-col items-center justify-center text-center p-8 min-h-[300px]">
                <CardHeader>
                    <div className="mx-auto bg-secondary p-4 rounded-full w-fit">
                      <Lightbulb className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <CardTitle className="mt-4">AI-Powered Review Insights</CardTitle>
                    <CardDescription>Click the "Generate AI Insights" button to analyze your reviews and get a summary of customer feedback.</CardDescription>
                </CardHeader>
            </Card>
        )}
        
        {isPending && (
             <Card className="flex flex-col items-center justify-center text-center p-8 min-h-[300px]">
                <CardHeader>
                    <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto" />
                    <CardTitle className="mt-4">Analyzing Feedback...</CardTitle>
                    <CardDescription>Our AI is processing your customer reviews to generate valuable insights. This may take a moment.</CardDescription>
                </CardHeader>
            </Card>
        )}
        
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {insights && (
            <>
            <Card>
                <CardHeader>
                <CardTitle>AI Summary</CardTitle>
                <CardDescription>An overview of your recent customer feedback.</CardDescription>
                </CardHeader>
                <CardContent>
                <p>{insights.summary}</p>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <ThumbsUp className="h-6 w-6 text-green-500" />
                        <CardTitle>Positive Feedback</CardTitle>
                    </div>
                    <CardDescription>What your customers love.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-2 list-disc pl-5">
                    {insights.positiveFeedback.map((item, index) => (
                        <li key={index}>{item}</li>
                    ))}
                    </ul>
                </CardContent>
                </Card>
                <Card>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <ChevronsUp className="h-6 w-6 text-orange-500" />
                        <CardTitle>Areas for Improvement</CardTitle>
                    </div>
                    <CardDescription>Where you can do even better.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-2 list-disc pl-5">
                    {insights.areasForImprovement.map((item, index) => (
                        <li key={index}>{item}</li>
                    ))}
                    </ul>
                </CardContent>
                </Card>
            </div>
            </>
        )}
      </div>
    </div>
  );
}
