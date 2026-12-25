
import { useState } from "react";
import { useToolContext } from "@/contexts/ToolContext";
import type { ProgressTrackerData } from "@/contexts/ToolContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { StreakCounter } from "../interactions/gamification/StreakCounter";
import { HeatMapCalendar } from "../interactions/gamification/HeatMapCalendar";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2 } from "lucide-react";

export function ProgressTrackerWorkspace() {
  const { tool, data, loading, customAction } = useToolContext();
  const trackerData = data as ProgressTrackerData | null;
  const { toast } = useToast();
  const [note, setNote] = useState("");

  const config = tool.config as any;

  const handleCheckIn = async () => {
    await customAction('checkIn', note.trim() || undefined);
    setNote("");
    toast({
      title: "Check-in recorded!",
      description: "Your streak continues to grow."
    });
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col p-4 space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const heatmapData = trackerData?.checkIns?.map(checkIn => ({
    date: checkIn.date,
    count: 1
  })) || [];

  return (
    <div className="h-full flex flex-col bg-background p-4 space-y-4">
      <StreakCounter
        currentStreak={trackerData?.streak.current || 0}
        longestStreak={trackerData?.streak.longest || 0}
        nextMilestone={config.milestones?.find((m: number) => m > (trackerData?.streak.current || 0))}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            Daily Check-In
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {config.checkInPrompt}
          </p>
          <Textarea
            placeholder="Optional: Add notes about today's action..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="min-h-[80px]"
            data-testid="textarea-checkin-note"
          />
          <Button
            onClick={handleCheckIn}
            className="w-full"
            data-testid="button-checkin"
          >
            Check In for Today
          </Button>
        </CardContent>
      </Card>

      {config.visualizations?.includes('heatmap') && (
        <HeatMapCalendar data={heatmapData} />
      )}
    </div>
  );
}
