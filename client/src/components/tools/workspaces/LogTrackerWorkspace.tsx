
import { useState } from "react";
import { useToolContext } from "@/contexts/ToolContext";
import type { LogTrackerData } from "@/contexts/ToolContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Lightbulb, TrendingUp } from "lucide-react";

export function LogTrackerWorkspace() {
  const { tool, data, loading, customAction } = useToolContext();
  const logData = data as LogTrackerData | null;
  const { toast } = useToast();
  const [newEntry, setNewEntry] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const config = tool.config as any;

  const handleSubmit = async () => {
    if (!newEntry.trim()) {
      toast({
        title: "Enter a setback",
        description: "Describe what happened so AI can help reframe it.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    try {
      await customAction('logEntry', newEntry.trim());
      setNewEntry("");
      toast({
        title: "Opportunity detected!",
        description: "AI has reframed your setback."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log entry. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col p-4 space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-background p-4 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            {config.logPrompt || "Log Your Setback"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder="Describe what happened..."
            value={newEntry}
            onChange={(e) => setNewEntry(e.target.value)}
            className="min-h-[100px]"
            disabled={isGenerating}
            data-testid="textarea-log-entry"
          />
          <Button
            onClick={handleSubmit}
            disabled={!newEntry.trim() || isGenerating}
            className="w-full"
            data-testid="button-submit-log"
          >
            {isGenerating ? "Detecting Opportunity..." : "Log & Reframe"}
          </Button>
        </CardContent>
      </Card>

      {logData?.logs && logData.logs.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Timeline</h3>
          {logData.logs.map((log) => (
            <Card key={log.id}>
              <CardContent className="p-4 space-y-3">
                <div>
                  <p className="text-sm font-medium mb-1">Setback:</p>
                  <p className="text-sm text-muted-foreground">{log.entry}</p>
                </div>
                {log.aiReframe && (
                  <div className="p-3 bg-primary/10 rounded-md">
                    <div className="flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5" />
                      <div>
                        <p className="text-sm font-medium mb-1">Hidden Opportunity:</p>
                        <p className="text-sm">{log.aiReframe}</p>
                      </div>
                    </div>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  {new Date(log.createdAt).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {(!logData?.logs || logData.logs.length === 0) && (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-sm">No setbacks logged yet</p>
          <p className="text-xs mt-1">Remember: defeats are opportunities in disguise</p>
        </div>
      )}
    </div>
  );
}
