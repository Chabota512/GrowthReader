import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import BottomNav from "@/components/BottomNav";
import ThemeToggle from "@/components/ThemeToggle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { thinkAndGrowRichChapters, type ChapterProgress } from "@shared/schema";
import { BookOpen, Award, Target } from "lucide-react";

export default function Library() {
  // Calculate overall book progress from chapters
  const { data: allProgress, isLoading } = useQuery({
    queryKey: ["/api/chapters/all-progress"],
    queryFn: async () => {
      const progressData = await Promise.all(
        thinkAndGrowRichChapters.map(async (chapter) => {
          const res = await fetch(`/api/chapters/${chapter.id}/progress`);
          if (!res.ok) return { chapterId: chapter.id, effectiveProgress: 0 };
          const data = await res.json();
          return { chapterId: chapter.id, effectiveProgress: data.effectiveProgress || 0 };
        })
      );
      
      const totalProgress = progressData.reduce((sum, p) => sum + p.effectiveProgress, 0);
      const avgProgress = totalProgress / thinkAndGrowRichChapters.length;
      
      // Find the furthest chapter with progress
      const lastReadChapter = progressData
        .filter(p => p.effectiveProgress > 0)
        .sort((a, b) => {
          const aIndex = thinkAndGrowRichChapters.findIndex(ch => ch.id === a.chapterId);
          const bIndex = thinkAndGrowRichChapters.findIndex(ch => ch.id === b.chapterId);
          return bIndex - aIndex;
        })[0];
      
      return {
        overallProgress: Math.round(avgProgress),
        chaptersCompleted: progressData.filter(p => p.effectiveProgress >= 100).length,
        lastReadChapterId: lastReadChapter?.chapterId || "ch1",
      };
    },
  });

  const overallProgress = allProgress?.overallProgress || 0;
  const chaptersCompleted = allProgress?.chaptersCompleted || 0;
  const lastReadChapterId = allProgress?.lastReadChapterId || "ch1";
  const lastReadChapter = thinkAndGrowRichChapters.find(ch => ch.id === lastReadChapterId);

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-3 py-3 sm:px-4 sm:py-4 flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-bold" data-testid="text-page-title">Think and Grow Rich</h1>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 py-3 sm:px-4 sm:py-4 space-y-4">
        {/* Continue Reading Card */}
        <Card className="bg-primary text-primary-foreground overflow-hidden" data-testid="card-continue-reading">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <div className="w-24 h-32 rounded-md overflow-hidden flex-shrink-0 bg-primary-foreground/10">
                <img 
                  src="https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=400&h=600&fit=crop"
                  alt="Think and Grow Rich"
                  className="w-full h-full object-cover"
                  data-testid="img-current-book-cover"
                />
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold mb-1" data-testid="text-current-book-title">
                    Think and Grow Rich
                  </h3>
                  <p className="text-sm text-primary-foreground/80 mb-3" data-testid="text-current-book-author">
                    Napoleon Hill
                  </p>
                  <p className="text-sm text-primary-foreground/90" data-testid="text-current-book-progress">
                    {overallProgress}% complete · {thinkAndGrowRichChapters.length - chaptersCompleted} chapters remaining
                  </p>
                </div>
                <Link href={`/reader?chapter=${lastReadChapterId}`}>
                  <Button 
                    variant="secondary" 
                    className="mt-3" 
                    data-testid="button-continue-reading"
                  >
                    {overallProgress > 0 ? "Continue Reading" : "Start Reading"}
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Book Overview Stats */}
        <div className="compact-grid grid-cols-3">
          <Card data-testid="card-overall-progress" className="compact-card">
            <CardHeader className="p-0 pb-2">
              <CardTitle className="stat-label flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="stat-value" data-testid="text-overall-progress">
                {overallProgress}%
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-chapters-completed" className="compact-card">
            <CardHeader className="p-0 pb-2">
              <CardTitle className="stat-label flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                Completed
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="stat-value text-xl sm:text-2xl" data-testid="text-chapters-completed">
                {chaptersCompleted}/{thinkAndGrowRichChapters.length}
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-total-chapters" className="compact-card">
            <CardHeader className="p-0 pb-2">
              <CardTitle className="stat-label flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" />
                Chapters
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="stat-value" data-testid="text-total-chapters">
                {thinkAndGrowRichChapters.length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* About the Book */}
        <Card data-testid="card-about-book">
          <CardHeader>
            <CardTitle>About the Book</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Think and Grow Rich by Napoleon Hill is a timeless classic that has helped millions achieve success through the power of thought and desire. This interactive edition helps you not just read, but apply Hill's 13 principles to your own life.
            </p>
            <div className="space-y-2">
              <h4 className="text-sm font-semibold">Features:</h4>
              <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                <li>• Progressive chapter unlocking based on your reading</li>
                <li>• Interactive insights and practical tools</li>
                <li>• AI-powered learning companion</li>
                <li>• Track your journey through all 13 principles</li>
              </ul>
            </div>
            <Link href="/chapters">
              <Button className="w-full" data-testid="button-view-chapters">
                View All Chapters
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Chapter Progress Overview */}
        <Card data-testid="card-chapter-progress-overview">
          <CardHeader>
            <CardTitle>Chapter Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : (
              thinkAndGrowRichChapters.slice(0, 5).map((chapter) => (
                <ChapterProgressItem key={chapter.id} chapter={chapter} />
              ))
            )}
            {thinkAndGrowRichChapters.length > 5 && (
              <Link href="/chapters">
                <Button variant="ghost" className="w-full" data-testid="button-view-all-chapters">
                  View All {thinkAndGrowRichChapters.length} Chapters
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </main>

      <BottomNav />
    </div>
  );
}

function ChapterProgressItem({ chapter }: { chapter: typeof thinkAndGrowRichChapters[0] }) {
  const { data: progress } = useQuery<ChapterProgress & { effectiveProgress: number }>({
    queryKey: ["/api/chapters", chapter.id, "progress"],
  });

  const effectiveProgress = progress?.effectiveProgress || 0;
  const isCompleted = effectiveProgress >= 100;

  return (
    <Link href={`/reader?chapter=${chapter.id}`}>
      <div 
        className="p-3 rounded-lg border border-border hover-elevate cursor-pointer transition-all"
        data-testid={`card-chapter-preview-${chapter.id}`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex-1">
            <h4 className="text-sm font-medium" data-testid={`text-chapter-preview-title-${chapter.id}`}>
              Chapter {chapter.chapterNumber}: {chapter.title}
            </h4>
          </div>
          <Badge 
            variant={isCompleted ? "default" : "outline"} 
            className="ml-2"
            data-testid={`badge-chapter-preview-progress-${chapter.id}`}
          >
            {Math.round(effectiveProgress)}%
          </Badge>
        </div>
        <Progress value={effectiveProgress} className="h-1" data-testid={`progress-chapter-preview-${chapter.id}`} />
      </div>
    </Link>
  );
}
