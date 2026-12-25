import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { queryClient } from "@/lib/queryClient";
import CompactHeader from "@/components/CompactHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { thinkAndGrowRichChapters, type ChapterProgress } from "@shared/schema";
import { BookOpen, Target, Bot, Star, Award, TrendingUp, ChevronRight, Brain, Sparkles, Search, BookMarked, GraduationCap, Pen, Mic } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function Dashboard() {
  const [openDialog, setOpenDialog] = useState<'progress' | 'chapters' | 'sections' | null>(null);
  const progressQueries = useQuery({
    queryKey: ["all-chapters-progress"],
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes to reduce unnecessary refetches
    refetchOnWindowFocus: false, // Prevent refetch on window focus to avoid 304 responses
    queryFn: async () => {
      const previousData = queryClient.getQueryData(["all-chapters-progress"]) as { 
        progressMap?: Map<string, number>;
        progressData?: Array<{ chapterId: string; effectiveProgress: number; completedSections: string[] }>;
      } | undefined;
      
      const progressData = await Promise.all(
        thinkAndGrowRichChapters.map(async (chapter) => {
          const res = await fetch(`/api/chapters/${chapter.id}/progress`);
          
          // For 304, return the cached data for this chapter
          if (res.status === 304 && previousData?.progressData) {
            const cachedChapter = previousData.progressData.find(p => p.chapterId === chapter.id);
            if (cachedChapter) {
              return {
                chapterId: chapter.id,
                effectiveProgress: cachedChapter.effectiveProgress,
                completedSections: cachedChapter.completedSections
              };
            }
          }
          
          // For real errors, return zeros
          if (!res.ok && res.status !== 304) {
            return { chapterId: chapter.id, effectiveProgress: 0, completedSections: [] };
          }
          
          // For success, parse JSON
          const data = await res.json();
          
          return { 
            chapterId: chapter.id, 
            effectiveProgress: data.effectiveProgress || 0,
            completedSections: data.completedSections || []
          };
        })
      );
      
      const totalProgress = progressData.reduce((sum, p) => sum + p.effectiveProgress, 0);
      const avgProgress = totalProgress / thinkAndGrowRichChapters.length;
      const chaptersCompleted = progressData.filter(p => p.effectiveProgress >= 100).length;
      const sectionsCompleted = progressData.reduce((sum, p) => sum + p.completedSections.length, 0);
      
      const lastReadChapter = progressData
        .filter(p => p.effectiveProgress > 0)
        .sort((a, b) => {
          const aIndex = thinkAndGrowRichChapters.findIndex(ch => ch.id === a.chapterId);
          const bIndex = thinkAndGrowRichChapters.findIndex(ch => ch.id === b.chapterId);
          return bIndex - aIndex;
        })[0];
      
      return {
        overallProgress: Math.round(avgProgress),
        chaptersCompleted,
        sectionsCompleted,
        lastReadChapterId: lastReadChapter?.chapterId || "ch1",
        lastReadProgress: lastReadChapter?.effectiveProgress || 0,
        progressMap: new Map(progressData.map(p => [p.chapterId, p.effectiveProgress])),
        progressData: progressData
      };
    },
  });

  const bookProgress = progressQueries.data;
  const progressLoading = progressQueries.isLoading;

  const overallProgress = bookProgress?.overallProgress || 0;
  const chaptersCompleted = bookProgress?.chaptersCompleted || 0;
  const sectionsCompleted = bookProgress?.sectionsCompleted || 0;
  const lastReadChapterId = bookProgress?.lastReadChapterId || "ch1";
  const lastReadProgress = bookProgress?.lastReadProgress || 0;
  
  const lastReadChapter = thinkAndGrowRichChapters.find(ch => ch.id === lastReadChapterId);

  const categories = [
    { 
      id: 'foundation', 
      title: 'Foundation', 
      icon: Brain,
      chapterRange: [1, 5], 
      description: 'Core principles of success' 
    },
    { 
      id: 'practice', 
      title: 'Practical Steps', 
      icon: Target,
      chapterRange: [6, 11], 
      description: 'Action-oriented strategies' 
    },
    { 
      id: 'mastery', 
      title: 'Advanced Mastery', 
      icon: Sparkles,
      chapterRange: [12, 15], 
      description: 'Deep wealth consciousness' 
    }
  ];

  const getCategoryProgress = (chapterRange: number[]) => {
    const [start, end] = chapterRange;
    const categoryChapters = thinkAndGrowRichChapters.filter(
      ch => ch.chapterNumber >= start && ch.chapterNumber <= end
    );
    const totalProgress = categoryChapters.reduce(
      (sum, ch) => sum + (bookProgress?.progressMap?.get(ch.id) || 0), 0
    );
    return Math.round(totalProgress / categoryChapters.length);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <CompactHeader title="Dashboard" />

      <main className="max-w-md mx-auto px-3 py-4 space-y-4">
        {/* Continue Reading - Mobile First */}
        {lastReadChapter && (
          <Card 
            className="overflow-hidden border-0 shadow-sm active:shadow-md active:scale-[0.99] transition-all" 
            data-testid="card-featured-continue"
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="relative w-16 h-16 flex-shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/20" />
                    <circle
                      cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round"
                      className="text-primary transition-all duration-500"
                      strokeDasharray={`${2 * Math.PI * 45}`}
                      strokeDashoffset={`${2 * Math.PI * 45 * (1 - lastReadProgress / 100)}`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold" data-testid="text-featured-progress">{Math.round(lastReadProgress)}%</span>
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <Badge variant="outline" className="mb-1 text-[10px] h-5">Ch {lastReadChapter.chapterNumber}</Badge>
                  <h2 className="text-base font-bold mb-0.5 truncate" data-testid="text-featured-title">{lastReadChapter.title}</h2>
                  <p className="text-xs text-muted-foreground">Continue reading</p>
                </div>
                
                <Link href={`/reader?chapter=${lastReadChapter.id}`}>
                  <Button size="sm" className="h-9 w-9 p-0" data-testid="button-featured-continue">
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats - Mobile Optimized */}
        <div className="grid grid-cols-3 gap-2">
          <Card 
            className="p-3 border-0 shadow-sm" 
            data-testid="card-book-progress"
          >
            <div className="text-center">
              <div className="relative w-12 h-12 mx-auto mb-2">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/20" />
                  <circle
                    cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round"
                    className="text-primary"
                    strokeDasharray={`${2 * Math.PI * 42}`}
                    strokeDashoffset={`${2 * Math.PI * 42 * (1 - overallProgress / 100)}`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
              </div>
              <p className="text-lg font-bold" data-testid="text-book-progress">{overallProgress}%</p>
              <p className="text-[10px] text-muted-foreground">Progress</p>
            </div>
          </Card>

          <Card 
            className="p-3 border-0 shadow-sm" 
            data-testid="card-chapters-completed"
          >
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-accent/10 flex items-center justify-center">
                <Award className="w-6 h-6 text-accent" />
              </div>
              <p className="text-lg font-bold" data-testid="text-chapters-completed">{chaptersCompleted}</p>
              <p className="text-[10px] text-muted-foreground">Chapters</p>
            </div>
          </Card>

          <Card 
            className="p-3 border-0 shadow-sm" 
            data-testid="card-sections-completed"
          >
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-primary/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <p className="text-lg font-bold" data-testid="text-sections-completed">{sectionsCompleted}</p>
              <p className="text-[10px] text-muted-foreground">Sections</p>
            </div>
          </Card>
        </div>

        {/* Quick Access - iOS Style Grid */}
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2 px-1">Quick Access</h3>
          <div className="grid grid-cols-4 gap-2">
            <Link href="/chapters">
              <button className="w-full aspect-square rounded-2xl bg-gradient-to-br from-blue-500/10 to-blue-600/20 active:scale-95 transition-transform flex flex-col items-center justify-center gap-1.5 p-2" data-testid="button-quick-chapters">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-[10px] font-medium">Chapters</span>
              </button>
            </Link>
            
            <Link href="/ai-chat">
              <button className="w-full aspect-square rounded-2xl bg-gradient-to-br from-purple-500/10 to-purple-600/20 active:scale-95 transition-transform flex flex-col items-center justify-center gap-1.5 p-2" data-testid="button-quick-ai-coach">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-purple-600" />
                </div>
                <span className="text-[10px] font-medium">AI Coach</span>
              </button>
            </Link>

            <Link href="/glossary">
              <button className="w-full aspect-square rounded-2xl bg-gradient-to-br from-green-500/10 to-green-600/20 active:scale-95 transition-transform flex flex-col items-center justify-center gap-1.5 p-2" data-testid="button-quick-glossary">
                <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <BookMarked className="w-5 h-5 text-green-600" />
                </div>
                <span className="text-[10px] font-medium">Glossary</span>
              </button>
            </Link>

            <Link href="/search">
              <button className="w-full aspect-square rounded-2xl bg-gradient-to-br from-amber-500/10 to-amber-600/20 active:scale-95 transition-transform flex flex-col items-center justify-center gap-1.5 p-2" data-testid="button-quick-search">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                  <Search className="w-5 h-5 text-amber-600" />
                </div>
                <span className="text-[10px] font-medium">Search</span>
              </button>
            </Link>
          </div>
        </div>

        {/* Categories - Mobile Compact */}
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2 px-1">Categories</h3>
          <Accordion type="single" collapsible className="space-y-2">
            {categories.map((category) => {
              const CategoryIcon = category.icon;
              const progress = getCategoryProgress(category.chapterRange);
              const chaptersInCategory = thinkAndGrowRichChapters.filter(
                ch => ch.chapterNumber >= category.chapterRange[0] && ch.chapterNumber <= category.chapterRange[1]
              );
              const completedInCategory = chaptersInCategory.filter(
                ch => (bookProgress?.progressMap?.get(ch.id) || 0) >= 100
              ).length;
              
              return (
                <AccordionItem key={category.id} value={category.id} className="border-none">
                  <Card className="border-0 shadow-sm overflow-hidden" data-testid={`card-category-${category.id}`}>
                    <AccordionTrigger className="p-3 hover:no-underline [&[data-state=open]]:pb-2">
                      <div className="flex items-center gap-3 w-full">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <CategoryIcon className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-semibold truncate text-left" data-testid={`text-category-${category.id}`}>{category.title}</h4>
                            <Badge variant="secondary" className="text-[10px] h-5 px-2 flex-shrink-0">{completedInCategory}/{chaptersInCategory.length}</Badge>
                          </div>
                          <p className="text-[10px] text-muted-foreground truncate text-left">{category.description}</p>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-3 pb-3">
                      <Progress value={progress} className="h-1.5 mb-3" data-testid={`progress-category-${category.id}`} />
                      <div className="space-y-2">
                        {chaptersInCategory.map((chapter) => {
                          const chapterProgress = bookProgress?.progressMap?.get(chapter.id) || 0;
                          return (
                            <Link key={chapter.id} href={`/reader?chapter=${chapter.id}`}>
                              <div className="flex items-center gap-2 p-2 rounded-lg hover-elevate active-elevate-2 cursor-pointer transition-all" data-testid={`chapter-item-${chapter.id}`}>
                                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                  <span className="text-xs font-bold text-primary">{chapter.chapterNumber}</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium truncate">{chapter.title}</p>
                                  <Progress value={chapterProgress} className="h-1 mt-1" />
                                </div>
                                <Badge variant="outline" className="text-[10px] h-5 flex-shrink-0">{Math.round(chapterProgress)}%</Badge>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </AccordionContent>
                  </Card>
                </AccordionItem>
              );
            })}
          </Accordion>
        </div>

        {/* Recent Chapters */}
        <div>
          <div className="flex items-center justify-between mb-2 px-1">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Recent Chapters</h3>
            <Link href="/chapters">
              <Button variant="ghost" size="sm" className="h-7 text-xs -mr-2" data-testid="button-view-all-chapters">
                All<ChevronRight className="w-3 h-3 ml-0.5" />
              </Button>
            </Link>
          </div>
          <div className="space-y-2">
            {progressLoading ? (
              <>
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted/30 animate-pulse rounded-xl" />
                ))}
              </>
            ) : (
              <>
                {(() => {
                  // Get chapters with progress data
                  const chaptersWithProgress = bookProgress?.progressData || [];
                  
                  // Filter chapters that have been read (progress > 0) and sort by most recently read
                  const recentChapters = chaptersWithProgress
                    .filter(p => p.effectiveProgress > 0)
                    .sort((a, b) => {
                      // Sort by chapter index (most recent = highest index)
                      const aIndex = thinkAndGrowRichChapters.findIndex(ch => ch.id === a.chapterId);
                      const bIndex = thinkAndGrowRichChapters.findIndex(ch => ch.id === b.chapterId);
                      return bIndex - aIndex;
                    })
                    .slice(0, 3)
                    .map(p => ({
                      chapter: thinkAndGrowRichChapters.find(ch => ch.id === p.chapterId)!,
                      progress: p.effectiveProgress
                    }));

                  if (recentChapters.length === 0) {
                    return (
                      <div className="text-center py-8 px-4">
                        <p className="text-sm text-muted-foreground">No chapters read yet</p>
                        <p className="text-xs text-muted-foreground mt-1">Start reading to see your progress here</p>
                      </div>
                    );
                  }

                  return recentChapters.map(({ chapter, progress }) => (
                    <Link key={chapter.id} href={`/reader?chapter=${chapter.id}`}>
                      <Card className="p-3 border-0 shadow-sm active:shadow-md active:scale-[0.99] transition-all" data-testid={`card-chapter-progress-${chapter.id}`}>
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-base font-bold text-primary" data-testid={`text-chapter-number-${chapter.id}`}>{chapter.chapterNumber}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium mb-1.5 truncate" data-testid={`text-chapter-title-${chapter.id}`}>{chapter.title}</h4>
                            <div className="flex items-center gap-2">
                              <Progress value={progress} className="h-1.5 flex-1" data-testid={`progress-chapter-${chapter.id}`} />
                              <span className="text-xs text-muted-foreground w-9 text-right flex-shrink-0" data-testid={`badge-chapter-progress-${chapter.id}`}>{Math.round(progress)}%</span>
                            </div>
                          </div>
                          {progress >= 100 && (
                            <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                              <Star className="w-4 h-4 text-accent fill-accent" />
                            </div>
                          )}
                        </div>
                      </Card>
                    </Link>
                  ));
                })()}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Progress Dialog */}
      <Dialog open={openDialog === 'progress'} onOpenChange={(open) => !open && setOpenDialog(null)}>
        <DialogContent className="max-w-md" data-testid="dialog-progress">
          <DialogHeader>
            <DialogTitle>Overall Progress</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Book Completion</span>
              <span className="text-2xl font-bold">{overallProgress}%</span>
            </div>
            <Progress value={overallProgress} className="h-2" />
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Chapters Done</p>
                <p className="text-xl font-bold">{chaptersCompleted}/{thinkAndGrowRichChapters.length}</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Total Sections</p>
                <p className="text-xl font-bold">{sectionsCompleted}</p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Chapters Completed Dialog */}
      <Dialog open={openDialog === 'chapters'} onOpenChange={(open) => !open && setOpenDialog(null)}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-auto" data-testid="dialog-chapters">
          <DialogHeader>
            <DialogTitle>Completed Chapters</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            {thinkAndGrowRichChapters
              .filter(ch => (bookProgress?.progressMap?.get(ch.id) || 0) >= 100)
              .map(chapter => (
                <Link key={chapter.id} href={`/reader?chapter=${chapter.id}`} onClick={() => setOpenDialog(null)}>
                  <Card className="p-3 hover-elevate cursor-pointer transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-bold text-primary">{chapter.chapterNumber}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{chapter.title}</p>
                      </div>
                      <Star className="w-5 h-5 text-accent fill-accent flex-shrink-0" />
                    </div>
                  </Card>
                </Link>
              ))}
            {chaptersCompleted === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">No chapters completed yet. Start reading to see your progress!</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Sections Completed Dialog */}
      <Dialog open={openDialog === 'sections'} onOpenChange={(open) => !open && setOpenDialog(null)}>
        <DialogContent className="max-w-md" data-testid="dialog-sections">
          <DialogHeader>
            <DialogTitle>Section Progress</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Sections Completed</span>
              <span className="text-2xl font-bold">{sectionsCompleted}</span>
            </div>
            <div className="space-y-3 pt-2">
              {categories.map((category) => {
                const CategoryIcon = category.icon;
                const progress = getCategoryProgress(category.chapterRange);
                const chaptersInCategory = thinkAndGrowRichChapters.filter(
                  ch => ch.chapterNumber >= category.chapterRange[0] && ch.chapterNumber <= category.chapterRange[1]
                );
                const completedInCategory = chaptersInCategory.filter(
                  ch => (bookProgress?.progressMap?.get(ch.id) || 0) >= 100
                ).length;
                
                return (
                  <div key={category.id} className="p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <CategoryIcon className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{category.title}</p>
                        <p className="text-xs text-muted-foreground">{completedInCategory}/{chaptersInCategory.length} chapters</p>
                      </div>
                      <Badge variant="secondary" className="text-xs">{progress}%</Badge>
                    </div>
                    <Progress value={progress} className="h-1" />
                  </div>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
