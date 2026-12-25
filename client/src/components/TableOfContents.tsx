import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2 } from "lucide-react";

interface Chapter {
  id: string;
  title: string;
  progress: number;
  completed: boolean;
}

interface TableOfContentsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapters: Chapter[];
  onChapterClick: (chapterId: string) => void;
}

export default function TableOfContents({
  open,
  onOpenChange,
  chapters,
  onChapterClick,
}: TableOfContentsProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[300px] sm:w-[400px] p-0">
        <SheetHeader className="p-6 pb-4">
          <SheetTitle>Table of Contents</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-80px)]">
          <div className="px-6 pb-6 space-y-2">
            {chapters.map((chapter) => (
              <button
                key={chapter.id}
                data-testid={`toc-chapter-${chapter.id}`}
                onClick={() => {
                  onChapterClick(chapter.id);
                  onOpenChange(false);
                }}
                className="w-full text-left p-4 rounded-lg hover-elevate active-elevate-2 border border-border transition-all"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="font-semibold text-sm flex-1">{chapter.title}</h3>
                  {chapter.completed && (
                    <CheckCircle2 className="w-5 h-5 text-chart-2 flex-shrink-0" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{chapter.progress}%</span>
                  </div>
                  <Progress value={chapter.progress} className="h-1.5" />
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
