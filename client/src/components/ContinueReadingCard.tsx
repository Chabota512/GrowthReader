import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowRight } from "lucide-react";

interface ContinueReadingCardProps {
  bookTitle: string;
  lastChapter: string;
  progress: number;
  onContinue: () => void;
}

export default function ContinueReadingCard({
  bookTitle,
  lastChapter,
  progress,
  onContinue,
}: ContinueReadingCardProps) {
  return (
    <Card data-testid="card-continue-reading" className="p-6 hover-elevate active-elevate-2 transition-all">
      <div className="flex items-start gap-4">
        <div className="w-16 h-20 bg-gradient-to-br from-primary/20 to-accent/20 rounded-md flex items-center justify-center flex-shrink-0">
          <span className="text-2xl">📚</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-lg mb-1">{bookTitle}</h3>
          <p className="text-sm text-muted-foreground mb-3">{lastChapter}</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
          <Button
            data-testid="button-continue-reading"
            onClick={onContinue}
            className="mt-4 w-full"
          >
            Continue Reading
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
