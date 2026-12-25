import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import ChapterCarouselSimple from "@/components/ChapterCarouselSimple";
import CompactHeader from "@/components/CompactHeader";
import ThemeToggle from "@/components/ThemeToggle";
import type { KeyInsight } from "@shared/chapterContent";
import { thinkAndGrowRichChapters } from "@shared/schema";

export default function Chapters() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [, navigate] = useLocation();

  const currentChapterId = `ch${currentIndex + 1}`;
  const currentChapterTitle = thinkAndGrowRichChapters[currentIndex]?.title || "";

  const { data: insights, isLoading: isLoadingInsights } = useQuery<KeyInsight>({
    queryKey: ["/api/chapters", currentChapterId, "insights"],
    enabled: !!currentChapterId,
  });

  const handleNotesClick = () => {
    navigate(`/notes?chapter=${currentChapterId}`);
  };

  const handleHighlightsClick = () => {
    navigate(`/highlights?chapter=${currentChapterId}`);
  };

  const handleFlashcardsClick = () => {
    navigate(`/flashcards?chapterId=${currentChapterId}`);
  };

  const handleToolsClick = () => {
    navigate(`/chapters/${currentChapterId}/tools`);
  };

  return (
    <div className="min-h-screen bg-background">
      <CompactHeader title="Chapters" showMenu={true}>
        <ThemeToggle />
      </CompactHeader>
      <ScrollArea className="h-screen">
        <div className="max-w-4xl mx-auto px-3 pt-0.1">

          {/* Simple Carousel */}
          <div className="mb-1.5">
            <ChapterCarouselSimple currentIndex={currentIndex} onIndexChange={setCurrentIndex} />
          </div>

          {/* Pill-style Tabs */}
          <div className="flex flex-wrap gap-9 justify-center mb-3" data-testid="container-action-buttons">
            <Badge
              onClick={handleNotesClick}
              variant="secondary"
              data-testid="button-notes"
              className="px-3 py-1 text-xs cursor-pointer hover-elevate active-elevate-2"
            >
              Notes
            </Badge>
            <Badge
              onClick={handleHighlightsClick}
              variant="secondary"
              data-testid="button-highlights"
              className="px-3 py-1 text-xs cursor-pointer hover-elevate active-elevate-2"
            >
              Highlights
            </Badge>
            <Badge
              onClick={handleFlashcardsClick}
              variant="secondary"
              data-testid="button-flashcards"
              className="px-3 py-1 text-xs cursor-pointer hover-elevate active-elevate-2"
            >
              Flashcards
            </Badge>
          </div>

          {/* Key Insights Section */}
          <Card className="mb-3">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-0.5 w-6 bg-primary rounded-full" />
                <h2 className="text-sm font-bold" data-testid="text-key-insights-title">
                  Key Insights
                </h2>
              </div>

              {isLoadingInsights ? (
                <div className="space-y-1.5">
                  <p className="text-xs text-muted-foreground">Loading insights...</p>
                </div>
              ) : insights ? (
                <div className="space-y-1.5" data-testid="card-key-insights">
                  {insights.principles.map((principle, i) => (
                    <div
                      key={i}
                      className="flex gap-2 items-start hover-elevate p-1.5 rounded-md"
                      data-testid={`insight-${i}`}
                    >
                      <div className="flex-shrink-0 w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-[9px] font-bold text-primary">{i + 1}</span>
                      </div>
                      <span className="text-xs leading-snug text-foreground flex-1">{principle}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-1.5">
                  <p className="text-xs text-muted-foreground">No insights available for this chapter.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Practical Tools Button */}
          <div className="mb-3">
            <Button
              className="w-auto mx-auto bg-green-600 hover:bg-green-700 text-white font-semibold text-xs py-2 px-6 rounded-lg"
              onClick={handleToolsClick}
              data-testid="button-practical-tools"
            >
              PRACTICAL TOOLS
            </Button>
          </div>

          <div className="h-8" />
        </div>
      </ScrollArea>
    </div>
  );
}