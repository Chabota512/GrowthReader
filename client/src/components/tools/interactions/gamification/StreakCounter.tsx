import { Flame, Trophy, Shield, Target, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface StreakCounterProps {
  currentStreak: number;
  longestStreak?: number;
  lastCheckinDate?: string;
  showLongest?: boolean;
  daysUntilBreak?: number;
  isOnRecovery?: boolean;
  nextMilestone?: number;
  previousStreakLength?: number;
  perfectWeeks?: number;
}

export function StreakCounter({
  currentStreak,
  longestStreak = 0,
  lastCheckinDate,
  showLongest = true,
  daysUntilBreak,
  isOnRecovery,
  nextMilestone,
  previousStreakLength,
  perfectWeeks = 0,
}: StreakCounterProps) {
  const isActiveToday = lastCheckinDate
    ? new Date(lastCheckinDate).toDateString() === new Date().toDateString()
    : false;

  const getMotivationalMessage = () => {
    if (isOnRecovery) return "Recovery mode - you got this! 💪";
    if (currentStreak === 0) return "Start your streak today! 🚀";
    if (currentStreak === 1) return "Great start! Keep it going! ⭐";
    if (currentStreak === 7) return "One perfect week! 🔥";
    if (currentStreak === 30) return "30 days strong! Unstoppable! 🏆";
    if (previousStreakLength && currentStreak > previousStreakLength) {
      return `${currentStreak - previousStreakLength} days longer than before! 📈`;
    }
    if (nextMilestone) {
      const daysToGo = nextMilestone - currentStreak;
      return `${daysToGo} days to ${nextMilestone}-day milestone! 🎯`;
    }
    return "Keep the momentum going! 🌟";
  };

  const milestoneProgress = nextMilestone 
    ? (currentStreak / nextMilestone) * 100 
    : 100;

  return (
    <div className="space-y-3" data-testid="streak-counter">
      {/* Main Streak Display */}
      <div className="flex gap-3">
        <Card className="flex-1">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-xl ${
                currentStreak > 0 ? 'bg-orange-500/10' : 'bg-muted'
              }`}>
                <Flame className={`w-6 h-6 ${
                  currentStreak > 0 ? 'text-orange-500' : 'text-muted-foreground'
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-2xl font-bold" data-testid="text-current-streak">
                  {currentStreak}
                </div>
                <div className="text-xs text-muted-foreground">
                  Current Streak
                </div>
                <div className="flex gap-1 mt-1">
                  {isActiveToday && (
                    <Badge variant="outline" className="text-xs">
                      ✓ Today
                    </Badge>
                  )}
                  {isOnRecovery && daysUntilBreak && (
                    <Badge variant="secondary" className="text-xs">
                      <Shield className="w-3 h-3 mr-1" />
                      {daysUntilBreak}d grace
                    </Badge>
                  )}
                  {perfectWeeks > 0 && (
                    <Badge variant="outline" className="text-xs">
                      <Zap className="w-3 h-3 mr-1" />
                      {perfectWeeks} week{perfectWeeks !== 1 ? 's' : ''}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {showLongest && (
          <Card className="flex-1">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-xl ${
                  longestStreak > 0 ? 'bg-amber-500/10' : 'bg-muted'
                }`}>
                  <Trophy className={`w-6 h-6 ${
                    longestStreak > 0 ? 'text-amber-500' : 'text-muted-foreground'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-2xl font-bold" data-testid="text-longest-streak">
                    {longestStreak}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Best Streak
                  </div>
                  {currentStreak === longestStreak && currentStreak > 0 && (
                    <Badge variant="outline" className="mt-1 text-xs">
                      New Record! 🎉
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Milestone Progress */}
      {nextMilestone && currentStreak > 0 && (
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-primary" />
              <div className="text-sm font-medium">
                Next: {nextMilestone}-day milestone
              </div>
              <div className="text-xs text-muted-foreground ml-auto">
                {nextMilestone - currentStreak} to go
              </div>
            </div>
            <Progress value={milestoneProgress} className="h-2" />
          </CardContent>
        </Card>
      )}

      {/* Motivational Message */}
      <div className="text-center text-sm text-muted-foreground italic">
        {getMotivationalMessage()}
      </div>
    </div>
  );
}
