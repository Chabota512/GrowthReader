import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { Flashcard } from '@shared/schema';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Brain, ChevronRight, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface FlashcardReviewProps {
  chapterId?: string;
}

export function FlashcardReview({ chapterId }: FlashcardReviewProps) {
  const { toast } = useToast();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const { data: flashcards = [], isLoading } = useQuery<Flashcard[]>({
    queryKey: ['/api/flashcards', chapterId ? { chapterId } : {}],
  });

  // Filter cards due for review
  const dueCards = flashcards.filter(card => card.nextReviewAt <= Date.now());
  const currentCard = dueCards[currentIndex];

  const reviewMutation = useMutation({
    mutationFn: async ({ id, quality }: { id: string; quality: number }) => {
      // Calculate next review time based on quality (spaced repetition)
      const now = Date.now();
      const intervals = [
        5 * 60 * 1000,      // 5 minutes (again)
        10 * 60 * 1000,     // 10 minutes (hard)
        24 * 60 * 60 * 1000,  // 1 day (good)
        3 * 24 * 60 * 60 * 1000, // 3 days (easy)
      ];
      
      const interval = intervals[quality] || intervals[0];
      const nextReviewAt = now + interval;
      
      const newMasteryLevel = Math.max(
        0,
        Math.min(5, currentCard.masteryLevel + (quality >= 2 ? 1 : -1))
      );

      const res = await apiRequest('PATCH', `/api/flashcards/${id}`, {
        masteryLevel: newMasteryLevel,
        nextReviewAt,
        reviewCount: currentCard.reviewCount + 1,
        lastReviewedAt: now,
      });
      return res.json();
    },
    onSuccess: () => {
      // Invalidate all flashcard queries (base and chapter-filtered)
      queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
      setShowAnswer(false);
      
      if (currentIndex < dueCards.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setCurrentIndex(0);
        toast({
          title: 'Review complete!',
          description: 'Great job reviewing your flashcards.',
        });
      }
    },
  });

  const handleReview = (quality: number) => {
    if (currentCard) {
      reviewMutation.mutate({ id: currentCard.id, quality });
    }
  };

  const getMasteryColor = (level: number) => {
    if (level === 0) return 'bg-gray-500';
    if (level <= 2) return 'bg-red-500';
    if (level <= 3) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Flashcard Review
          </CardTitle>
          <CardDescription>Loading flashcards...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (dueCards.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Flashcard Review
          </CardTitle>
          <CardDescription>
            {flashcards.length === 0
              ? 'No flashcards yet. Create your first one!'
              : 'No cards due for review. Check back later!'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <RefreshCw className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">
              {flashcards.length > 0 && `You have ${flashcards.length} flashcards in total`}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-flashcard-review">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Flashcard Review
          </CardTitle>
          <Badge variant="secondary">
            {currentIndex + 1} / {dueCards.length}
          </Badge>
        </div>
        <CardDescription>Review and strengthen your memory</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {currentCard && (
          <>
            {/* Mastery indicator */}
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className={`h-1.5 flex-1 rounded ${
                    level <= currentCard.masteryLevel
                      ? getMasteryColor(currentCard.masteryLevel)
                      : 'bg-muted'
                  }`}
                />
              ))}
            </div>

            {/* Source text if available */}
            {currentCard.sourceText && (
              <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">
                "{currentCard.sourceText.slice(0, 100)}..."
              </div>
            )}

            {/* Front (Question) */}
            <div className="min-h-[120px] flex items-center justify-center bg-card border-2 border-primary/20 rounded-lg p-6">
              <p className="text-lg font-medium text-center" data-testid="text-flashcard-front">
                {currentCard.front}
              </p>
            </div>

            {/* Answer section */}
            {!showAnswer ? (
              <Button
                onClick={() => setShowAnswer(true)}
                className="w-full"
                data-testid="button-show-answer"
              >
                Show Answer
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <>
                <div className="min-h-[120px] flex items-center justify-center bg-muted/50 rounded-lg p-6">
                  <p className="text-base text-center" data-testid="text-flashcard-back">
                    {currentCard.back}
                  </p>
                </div>

                {/* Quality buttons */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase text-center">
                    How well did you know this?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      onClick={() => handleReview(0)}
                      disabled={reviewMutation.isPending}
                      className="border-red-500/30"
                      data-testid="button-review-again"
                    >
                      Again
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleReview(1)}
                      disabled={reviewMutation.isPending}
                      className="border-orange-500/30"
                      data-testid="button-review-hard"
                    >
                      Hard
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleReview(2)}
                      disabled={reviewMutation.isPending}
                      className="border-green-500/30"
                      data-testid="button-review-good"
                    >
                      Good
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleReview(3)}
                      disabled={reviewMutation.isPending}
                      className="border-blue-500/30"
                      data-testid="button-review-easy"
                    >
                      Easy
                    </Button>
                  </div>
                </div>
              </>
            )}

            {/* Stats */}
            <div className="flex justify-between text-xs text-muted-foreground pt-2 border-t">
              <span>Reviews: {currentCard.reviewCount}</span>
              <span>Mastery: Level {currentCard.masteryLevel}</span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
