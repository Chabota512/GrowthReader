import { ArrowLeft, Trash2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BeadChain } from "../gamification/BeadChain";
import { StreakCounter } from "../gamification/StreakCounter";

interface CardWorkspaceViewProps {
  card: {
    id: string;
    title: string;
    image?: string;
    reminderTime?: string;
    createdAt?: number;
  };
  beadChain?: Array<{
    id: string;
    cardId: string;
    note?: string;
    createdAt: number;
  }>;
  streakData?: {
    current: number;
    longest: number;
  };
  onBack: () => void;
  onLogAction: (note?: string) => Promise<void>;
  onDeleteCard?: () => Promise<void>;
  loading?: boolean;
}

export function CardWorkspaceView({
  card,
  beadChain = [],
  streakData = { current: 0, longest: 0 },
  onBack,
  onLogAction,
  onDeleteCard,
  loading = false,
}: CardWorkspaceViewProps) {
  const cardBeads = beadChain.filter((bead) => bead.cardId === card.id);

  if (loading) {
    return (
      <div className="h-full flex flex-col compact-card space-y-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-background" data-testid="card-workspace-view">
      <div className="sticky top-0 z-10 bg-background border-b compact-card flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-semibold truncate" data-testid="text-card-title">
            {card.title}
          </h1>
        </div>

        {onDeleteCard && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onDeleteCard}
            data-testid="button-delete-card"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto compact-card space-y-3">
        {card.image && (
          <div 
            className="w-full h-48 bg-cover bg-center rounded-md"
            style={{ backgroundImage: `url(${card.image})` }}
            data-testid="card-hero-image"
          />
        )}

        {card.reminderTime && (
          <Badge variant="outline" className="flex items-center gap-1.5 w-fit text-xs">
            <Clock className="w-3 h-3" />
            Reminder: {card.reminderTime}
          </Badge>
        )}

        <Card>
          <CardHeader className="compact-card pb-2">
            <CardTitle className="text-sm">Progress</CardTitle>
          </CardHeader>
          <CardContent className="compact-card pt-0 space-y-3">
            <StreakCounter
              currentStreak={streakData.current}
              longestStreak={streakData.longest}
              lastCheckinDate={streakData.lastCheckinDate}
              daysUntilBreak={streakData.daysUntilBreak}
              isOnRecovery={streakData.isOnRecovery}
              nextMilestone={streakData.nextMilestone}
              previousStreakLength={streakData.previousStreakLength}
              perfectWeeks={streakData.perfectWeeks}
            />
            
            <BeadChain
              beads={cardBeads}
              onAddBead={onLogAction}
            />
          </CardContent>
        </Card>

        {cardBeads.length > 0 && (
          <Card>
            <CardHeader className="compact-card pb-2">
              <CardTitle className="text-sm">Activity Log</CardTitle>
            </CardHeader>
            <CardContent className="compact-card pt-0">
              <div className="compact-list">
                {cardBeads.slice().reverse().map((bead) => (
                  <div
                    key={bead.id}
                    className="p-2 bg-muted rounded-md"
                    data-testid={`log-entry-${bead.id}`}
                  >
                    <div className="text-xs text-muted-foreground mb-0.5">
                      {new Date(bead.createdAt).toLocaleDateString()} at{' '}
                      {new Date(bead.createdAt).toLocaleTimeString()}
                    </div>
                    {bead.note && (
                      <p className="text-xs">{bead.note}</p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
