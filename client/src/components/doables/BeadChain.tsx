import { motion } from "framer-motion";
import { Flame, Target, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BeadChainProps {
  beadCount: number;
  streak: number;
  longestStreak: number;
  maxBeadsToShow?: number;
}

export default function BeadChain({
  beadCount,
  streak,
  longestStreak,
  maxBeadsToShow = 30,
}: BeadChainProps) {
  const beadsToDisplay = Math.min(beadCount, maxBeadsToShow);
  const hasMore = beadCount > maxBeadsToShow;

  const getBeadColor = (index: number) => {
    const colors = [
      "bg-blue-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-emerald-500",
      "bg-amber-500",
      "bg-rose-500",
      "bg-cyan-500",
      "bg-violet-500",
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="space-y-3" data-testid="component-bead-chain">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Flame className={`w-5 h-5 ${streak > 0 ? 'text-orange-500' : 'text-muted-foreground'}`} />
          <div>
            <p className="text-sm font-semibold" data-testid="text-current-streak">
              {streak} day{streak !== 1 ? 's' : ''} streak
            </p>
            <p className="text-xs text-muted-foreground">
              Longest: {longestStreak} day{longestStreak !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <Badge variant="secondary" data-testid="badge-total-beads">
          {beadCount} bead{beadCount !== 1 ? 's' : ''}
        </Badge>
      </div>

      {beadCount === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-sm">No beads yet</p>
          <p className="text-xs">Log your first action to start building your chain</p>
        </div>
      ) : (
        <div className="relative">
          <div className="flex flex-wrap gap-1.5 p-4 bg-muted/30 rounded-md border border-border min-h-[80px]">
            {Array.from({ length: beadsToDisplay }).map((_, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0, y: -20 }}
                animate={{ scale: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                  delay: index * 0.02,
                }}
                className={`w-6 h-6 rounded-full ${getBeadColor(index)} shadow-sm`}
                data-testid={`bead-${index}`}
              />
            ))}
            {hasMore && (
              <div className="flex items-center justify-center w-6 h-6 text-xs text-muted-foreground font-semibold">
                +{beadCount - maxBeadsToShow}
              </div>
            )}
          </div>

          {/* Milestone indicators */}
          {beadCount >= 7 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {beadCount >= 7 && (
                <Badge variant="outline" className="text-xs">
                  <Target className="w-3 h-3 mr-1" />
                  7-day milestone
                </Badge>
              )}
              {beadCount >= 30 && (
                <Badge variant="outline" className="text-xs">
                  <Flame className="w-3 h-3 mr-1" />
                  30-day milestone
                </Badge>
              )}
              {beadCount >= 100 && (
                <Badge variant="outline" className="text-xs">
                  <Trophy className="w-3 h-3 mr-1" />
                  100-day milestone
                </Badge>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
