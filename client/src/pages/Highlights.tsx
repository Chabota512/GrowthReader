import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Highlight } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Highlighter, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import CompactHeader from "@/components/CompactHeader";
import ThemeToggle from "@/components/ThemeToggle";
import { thinkAndGrowRichChapters } from "@shared/schema";

const colorMap = {
  yellow: "bg-yellow-200 dark:bg-yellow-900/30",
  green: "bg-green-200 dark:bg-green-900/30",
  blue: "bg-blue-200 dark:bg-blue-900/30",
  pink: "bg-pink-200 dark:bg-pink-900/30",
};

export default function Highlights() {
  const [location] = useLocation();
  const { toast } = useToast();
  
  const params = new URLSearchParams(location.split("?")[1] || "");
  const chapterFilter = params.get("chapter");

  const { data: highlights = [], isLoading } = useQuery<Highlight[]>({
    queryKey: chapterFilter 
      ? ["/api/chapters", chapterFilter, "highlights"]
      : ["/api/highlights"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest(`/api/highlights/${id}`, "DELETE");
      if (!res.ok) {
        throw new Error("Failed to delete highlight");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/highlights"] });
      if (chapterFilter) {
        queryClient.invalidateQueries({ queryKey: ["/api/chapters", chapterFilter, "highlights"] });
      }
      toast({
        title: "Highlight deleted",
        description: "Your highlight has been removed.",
      });
    },
  });

  const getChapterTitle = (chapterId: string) => {
    const chapter = thinkAndGrowRichChapters.find((ch) => ch.id === chapterId);
    return chapter ? `Chapter ${chapter.chapterNumber}: ${chapter.title}` : chapterId;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <CompactHeader title="Highlights" backTo="/">
          <ThemeToggle />
        </CompactHeader>
        <div className="max-w-5xl mx-auto px-4 py-3 text-center">
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <CompactHeader title={chapterFilter ? `Highlights - ${getChapterTitle(chapterFilter)}` : "Highlights"} backTo={chapterFilter ? "/chapters" : "/"}>
        <ThemeToggle />
      </CompactHeader>

      <ScrollArea className="h-[calc(100vh-4rem)]">
        <div className="max-w-5xl mx-auto px-4 py-3 space-y-3">
          {highlights.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Highlighter className="w-5 h-5" />
                  No highlights yet
                </CardTitle>
                <CardDescription>
                  {chapterFilter 
                    ? "You haven't highlighted any text in this chapter yet."
                    : "You haven't highlighted any text yet. Select text while reading to create highlights."}
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">
                  {highlights.length} {highlights.length === 1 ? "highlight" : "highlights"}
                  {chapterFilter && " in this chapter"}
                </p>
              </div>

              {highlights.map((highlight) => (
                <Card key={highlight.id} data-testid={`card-highlight-${highlight.id}`} className="hover-elevate">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <div className={`${colorMap[highlight.color]} px-3 py-2 rounded-md mb-2`}>
                          <p className="text-sm italic">"{highlight.text}"</p>
                        </div>
                        {!chapterFilter && (
                          <p className="text-xs text-muted-foreground mb-1">
                            {getChapterTitle(highlight.chapterId)}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {format(highlight.createdAt, "MMM d, yyyy 'at' h:mm a")}
                        </p>
                      </div>
                      <div className="flex gap-1 flex-shrink-0">
                        <Badge variant="outline" className="capitalize">
                          {highlight.color}
                        </Badge>
                        <Button
                          data-testid={`button-delete-${highlight.id}`}
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(highlight.id)}
                          className="h-8 w-8 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
