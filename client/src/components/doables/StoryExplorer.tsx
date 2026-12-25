import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Bookmark, BookmarkCheck, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from '@tanstack/react-query'; // Assuming useQuery is from @tanstack/react-query

interface Story {
  id: string;
  title: string;
  image?: string;
  frontContent: string;
  backContent: string;
  reflectionPrompt?: string;
}

// Assuming BookmarkedStory is defined elsewhere and matches the expected structure
interface BookmarkedStory {
  id: string;
  // ... other properties if any
}

interface StoryExplorerProps {
  stories: Story[];
  bookmarkedStories: string[];
  reflections: Record<string, string>;
  onBookmark: (storyId: string) => void;
  onSaveReflection: (storyId: string, reflection: string) => void;
}

export default function StoryExplorer({
  stories,
  bookmarkedStories, // This prop is now redundant if fetching within the component
  reflections,
  onBookmark,
  onSaveReflection,
}: StoryExplorerProps) {
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());
  const [showingReflection, setShowingReflection] = useState<string | null>(null);
  const [reflectionText, setReflectionText] = useState("");
  const { toast } = useToast();

  // Assume chapterId is available in this scope, e.g., from context or props
  // For demonstration, let's assume a placeholder chapterId.
  // In a real app, this would likely be passed as a prop or from context.
  const chapterId = "some-chapter-id"; // Replace with actual chapterId

  // Fetch bookmarked stories
  const { data: bookmarkedStoriesQueryData = [] } = useQuery<BookmarkedStory[]>({
    queryKey: ['/api/chapters', chapterId, 'bookmarked-stories'],
    queryFn: async () => {
      const response = await fetch(`/api/chapters/${chapterId}/bookmarked-stories`);
      if (!response.ok) throw new Error('Failed to fetch bookmarked stories');
      return response.json();
    },
  });

  // Extract just the IDs from the fetched bookmarked stories
  const bookmarkedStoryIds = bookmarkedStoriesQueryData.map(story => story.id);


  const handleFlip = (storyId: string) => {
    setFlippedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(storyId)) {
        newSet.delete(storyId);
      } else {
        newSet.add(storyId);
      }
      return newSet;
    });
  };

  const handleReflectionOpen = (storyId: string) => {
    setShowingReflection(storyId);
    setReflectionText(reflections[storyId] || "");
  };

  const handleSaveReflection = (storyId: string) => {
    if (!reflectionText.trim()) {
      toast({
        title: "Add your reflection",
        description: "Share your thoughts about this story.",
        variant: "destructive"
      });
      return;
    }
    onSaveReflection(storyId, reflectionText.trim());
    setShowingReflection(null);
    setReflectionText("");
    toast({
      title: "Reflection saved!",
      description: "Your insights have been recorded."
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">Story Explorer</h3>
          <p className="text-xs text-muted-foreground">
            Tap stories to unlock insights
          </p>
        </div>
        <Badge variant="secondary" data-testid="badge-bookmarked-count">
          {bookmarkedStoryIds.length} bookmarked
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {stories.map((story) => {
          const isFlipped = flippedCards.has(story.id);
          const isBookmarked = bookmarkedStoryIds.includes(story.id);
          const hasReflection = !!reflections[story.id];

          return (
            <div key={story.id} className="relative" style={{ perspective: "1000px" }}>
              <motion.div
                className="relative w-full"
                initial={false}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, type: "spring" }}
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Front of card */}
                <Card
                  className="cursor-pointer hover-elevate active-elevate-2 min-h-[200px]"
                  style={{
                    backfaceVisibility: "hidden",
                    position: isFlipped ? "absolute" : "relative",
                    top: 0,
                    left: 0,
                    width: "100%",
                  }}
                  onClick={() => handleFlip(story.id)}
                  data-testid={`card-story-front-${story.id}`}
                >
                  <CardContent className="p-4 flex flex-col items-center justify-center text-center min-h-[200px]">
                    <Lightbulb className="w-8 h-8 mb-2 text-primary" />
                    <h4 className="font-semibold text-sm mb-1">{story.title}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-3">
                      {story.frontContent}
                    </p>
                    <p className="text-xs text-primary mt-3">Tap to reveal lesson</p>
                  </CardContent>
                </Card>

                {/* Back of card */}
                <Card
                  className="cursor-pointer hover-elevate active-elevate-2"
                  style={{
                    backfaceVisibility: "hidden",
                    position: isFlipped ? "relative" : "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    transform: "rotateY(180deg)",
                  }}
                  onClick={() => handleFlip(story.id)}
                  data-testid={`card-story-back-${story.id}`}
                >
                  <CardContent className="p-4 space-y-3 min-h-[200px]">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sm">{story.title}</h4>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          onBookmark(story.id);
                        }}
                        data-testid={`button-bookmark-${story.id}`}
                      >
                        {isBookmarked ? (
                          <BookmarkCheck className="w-4 h-4 text-primary" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">{story.backContent}</p>
                    {story.reflectionPrompt && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReflectionOpen(story.id);
                        }}
                        className="w-full"
                        data-testid={`button-reflect-${story.id}`}
                      >
                        {hasReflection ? "View Reflection" : "Add Reflection"}
                      </Button>
                    )}
                    <p className="text-xs text-primary text-center">Tap to flip back</p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Reflection Dialog */}
      <Dialog
        open={!!showingReflection}
        onOpenChange={(open) => {
          if (!open) {
            setShowingReflection(null);
            setReflectionText("");
          }
        }}
      >
        <DialogContent data-testid="dialog-reflection">
          <DialogHeader>
            <DialogTitle>Story Reflection</DialogTitle>
            <DialogDescription>
              {stories.find(s => s.id === showingReflection)?.reflectionPrompt}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Share your thoughts..."
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            className="min-h-[120px]"
            data-testid="textarea-reflection"
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowingReflection(null);
                setReflectionText("");
              }}
              data-testid="button-cancel-reflection"
            >
              Cancel
            </Button>
            <Button
              onClick={() => showingReflection && handleSaveReflection(showingReflection)}
              data-testid="button-save-reflection"
            >
              Save Reflection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}