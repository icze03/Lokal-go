'use client';
import {useState, useTransition} from 'react';
import {Button} from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {Alert, AlertDescription, AlertTitle} from '@/components/ui/alert';
import {Sparkles, Lightbulb, TrendingUp, ThumbsUp, AlertTriangle, Loader2} from 'lucide-react';
import { generateInsightsAction } from '@/app/dashboard/reviews/_actions';
import type { VendorReviewInsightsOutput } from '@/ai/schemas/vendor-review-insights';

type Review = {
  text: string;
  rating: number;
};

export function ReviewInsightsClient({reviews}: {reviews: Review[]}) {
  const [isPending, startTransition] = useTransition();
  const [insights, setInsights] = useState<VendorReviewInsightsOutput | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const handleGenerateInsights = () => {
    startTransition(async () => {
      setError(null);
      setInsights(null);

      // Sanitize data: Only pass what the AI needs to the server action.
      const sanitizedReviews = reviews.map(({text, rating}) => ({text, rating}));

      const result = await generateInsightsAction({reviews: sanitizedReviews});

      if (result.success) {
        setInsights(result.data);
      } else {
        setError(result.error || 'An unknown error occurred.');
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="text-primary" />
          AI-Powered Review Insights
        </CardTitle>
        <CardDescription>
          Click the button to generate an AI-powered summary of what your
          customers are saying in their most recent reviews.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="animate-spin" />
            <span>Generating insights...</span>
          </div>
        ) : !insights && (
          <Button onClick={handleGenerateInsights} disabled={isPending}>
            Generate AI Insights
          </Button>
        )}

        {error && (
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        {insights && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <ThumbsUp className="text-green-500" />
                    What Customers Liked
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <p>{insights.positiveFeedback}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <TrendingUp className="text-blue-500" />
                    Areas for Improvement
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <p>{insights.areasForImprovement}</p>
                </CardContent>
              </Card>
            </div>
             <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Lightbulb className="text-yellow-500" />
                    Key Customer Theme
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                  <p className='font-semibold'>{insights.keyTheme}</p>
                </CardContent>
              </Card>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
