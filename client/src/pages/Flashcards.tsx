import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { Flashcard } from '@shared/schema';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Eye, EyeOff, BookOpen, RotateCcw, Trash2, ChevronLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import CompactHeader from '@/components/CompactHeader';
import ThemeToggle from '@/components/ThemeToggle';
import { thinkAndGrowRichChapters } from '@shared/schema';

export default function Flashcards() {
  const [location] = useLocation();
  const [showAnswer, setShowAnswer] = useState<Record<string, boolean>>({});
  const [reviewMode, setReviewMode] = useState(false);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const params = new URLSearchParams(location.split("?")[1] || "");
  const chapterFilter = params.get("chapterId");

  const { data: flashcards = [], isLoading } = useQuery<Flashcard[]>({
    queryKey: chapterFilter 
      ? [`/api/flashcards?chapterId=${chapterFilter}`]
      : ['/api/flashcards'],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest(`/api/flashcards/${id}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
      if (chapterFilter) {
        queryClient.invalidateQueries({ queryKey: [`/api/flashcards?chapterId=${chapterFilter}`] });
      }
      toast({
        title: 'Flashcard deleted',
        description: 'Your flashcard has been removed.',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Flashcard> }) => {
      const res = await apiRequest(`/api/flashcards/${id}`, 'PATCH', updates);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
      if (chapterFilter) {
        queryClient.invalidateQueries({ queryKey: [`/api/flashcards?chapterId=${chapterFilter}`] });
      }
    },
  });

  const toggleAnswer = (id: string) => {
    setShowAnswer((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleReview = (id: string, correct: boolean) => {
    const flashcard = flashcards.find((f) => f.id === id);
    if (!flashcard) return;

    const newMasteryLevel = correct
      ? Math.min(flashcard.masteryLevel + 1, 5)
      : Math.max(flashcard.masteryLevel - 1, 0);

    const nextReviewAt = Date.now() + (newMasteryLevel + 1) * 24 * 60 * 60 * 1000;

    updateMutation.mutate({
      id,
      updates: {
        masteryLevel: newMasteryLevel,
        nextReviewAt,
        reviewCount: flashcard.reviewCount + 1,
        lastReviewedAt: Date.now(),
      },
    });

    if (reviewMode && currentReviewIndex < flashcards.length - 1) {
      setCurrentReviewIndex((prev) => prev + 1);
      setShowAnswer({});
    } else if (reviewMode) {
      setReviewMode(false);
      setCurrentReviewIndex(0);
      setShowAnswer({});
      toast({
        title: 'Review complete!',
        description: 'You have reviewed all flashcards.',
      });
    }
  };

  const startReview = () => {
    setReviewMode(true);
    setCurrentReviewIndex(0);
    setShowAnswer({});
  };

  const exitReview = () => {
    setReviewMode(false);
    setCurrentReviewIndex(0);
    setShowAnswer({});
  };

  const getChapterTitle = (chapterId: string) => {
    const chapter = thinkAndGrowRichChapters.find((ch) => ch.id === chapterId);
    return chapter ? `Chapter ${chapter.chapterNumber}: ${chapter.title}` : chapterId;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <CompactHeader title="Flashcards" backTo="/">
          <ThemeToggle />
        </CompactHeader>
        <div className="max-w-5xl mx-auto px-4 py-3 text-center">
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (reviewMode && flashcards.length > 0) {
    const currentCard = flashcards[currentReviewIndex];
    const isAnswerShown = showAnswer[currentCard.id];

    return (
      <div className="min-h-screen bg-background">
        <CompactHeader title="Review Mode" backTo="/flashcards" showMenu={false}>
          <span className="hidden" data-testid="text-review-title">Review Mode</span>
          <Button variant="outline" size="sm" onClick={exitReview} data-testid="button-exit-review" className="h-8 text-xs">
            Exit
          </Button>
          <ThemeToggle />
        </CompactHeader>
        <div className="max-w-2xl mx-auto px-4 py-3 space-y-3">
          <div className="text-xs text-muted-foreground text-center" data-testid="text-review-progress">
            Card {currentReviewIndex + 1} of {flashcards.length}
          </div>

          <Progress value={((currentReviewIndex + 1) / flashcards.length) * 100} data-testid="progress-review" className="h-1.5" />

          <Card className="min-h-[300px] flex flex-col border-border/40">
            <CardHeader className="p-3 pb-2">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline" className="text-xs h-5 px-2" data-testid="badge-mastery">
                  Level {currentCard.masteryLevel}/5
                </Badge>
                <Badge variant="secondary" className="text-xs h-5 px-2" data-testid="badge-reviews">
                  {currentCard.reviewCount} reviews
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-center p-4">
              <div className="w-full space-y-3">
                <h2 className="text-base font-semibold" data-testid="text-flashcard-front">
                  {currentCard.front}
                </h2>

                {isAnswerShown ? (
                  <div className="space-y-3 pt-2 border-t border-border/30">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1.5">Answer:</p>
                      <p className="text-sm" data-testid="text-flashcard-back">{currentCard.back}</p>
                    </div>

                    <div className="flex gap-2 justify-center pt-3">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleReview(currentCard.id, false)}
                        data-testid="button-review-incorrect"
                        className="h-8 text-xs"
                      >
                        Incorrect
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleReview(currentCard.id, true)}
                        data-testid="button-review-correct"
                        className="h-8 text-xs"
                      >
                        Correct
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center pt-4">
                    <Button size="sm" onClick={() => toggleAnswer(currentCard.id)} data-testid="button-show-answer" className="h-8 text-xs">
                      <Eye className="w-3.5 h-3.5 mr-1.5" />
                      Show Answer
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <CompactHeader 
        title={chapterFilter ? `Flashcards - ${getChapterTitle(chapterFilter)}` : "Flashcards"} 
        backTo={chapterFilter ? "/chapters" : "/"}
      >
        <span className="hidden" data-testid="text-flashcards-title">Flashcards</span>
        <ThemeToggle />
      </CompactHeader>
      <main className="max-w-5xl mx-auto px-4 py-3 space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <p className="text-xs text-muted-foreground" data-testid="text-flashcards-count">
            {flashcards.length} {flashcards.length === 1 ? 'card' : 'cards'}{chapterFilter && ' in this chapter'}
          </p>
          <Button onClick={() => setCreateDialogOpen(true)} size="sm" data-testid="button-create-flashcard" className="h-8 text-xs">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 mr-1.5">
              <path d="M5 12h14M12 5v14" />
            </svg>
            Create
          </Button>
        </div>

        {flashcards.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-2">
            <BookOpen className="w-8 h-8 text-muted-foreground/60" />
            <div className="text-center space-y-1">
              <h2 className="text-sm font-medium" data-testid="text-no-flashcards">No flashcards yet</h2>
              <p className="text-xs text-muted-foreground max-w-md" data-testid="text-flashcards-help">
                Create flashcards while reading by selecting text
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {flashcards.map((flashcard) => (
              <Card key={flashcard.id} className="p-2.5 border-border/40 hover-elevate" data-testid={`card-flashcard-${flashcard.id}`}>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" className="text-xs h-5 px-2" data-testid={`badge-mastery-${flashcard.id}`}>
                      Level {flashcard.masteryLevel}/5
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => deleteMutation.mutate(flashcard.id)}
                      data-testid={`button-delete-${flashcard.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <h3 className="text-sm font-medium line-clamp-2 leading-snug" data-testid={`text-front-${flashcard.id}`}>
                    {flashcard.front}
                  </h3>
                  <p className="text-xs text-muted-foreground" data-testid={`text-reviews-${flashcard.id}`}>
                    {flashcard.reviewCount} {flashcard.reviewCount === 1 ? 'review' : 'reviews'}
                  </p>
                  <div className="pt-1">
                    {showAnswer[flashcard.id] ? (
                      <div className="space-y-2">
                        <p className="text-sm leading-snug" data-testid={`text-back-${flashcard.id}`}>{flashcard.back}</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleAnswer(flashcard.id)}
                          className="w-full h-7 text-xs"
                          data-testid={`button-hide-answer-${flashcard.id}`}
                        >
                          <EyeOff className="w-3.5 h-3.5 mr-1.5" />
                          Hide
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleAnswer(flashcard.id)}
                        className="w-full h-7 text-xs"
                        data-testid={`button-show-answer-${flashcard.id}`}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1.5" />
                        Show
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}