import type { PracticalTool } from "@shared/chapterContent";
import { ToolProvider } from "@/contexts/ToolContext";
import { getToolAdapter } from "@/lib/toolAdapters";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

// Import workspace components as they're implemented
import { CardWorkspace } from "./workspaces/CardWorkspace";
import { StoryExplorerWorkspace } from "./workspaces/StoryExplorerWorkspace";
import { LogTrackerWorkspace } from "./workspaces/LogTrackerWorkspace";
import { ProgressTrackerWorkspace } from "./workspaces/ProgressTrackerWorkspace";
// import { RitualWorkspace } from "./workspaces/RitualWorkspace";
// import { TimelineWorkspace } from "./workspaces/TimelineWorkspace";

interface PracticalToolWorkspaceProps {
  tool: PracticalTool;
  chapterId: string;
  onBack?: () => void;
}

export function PracticalToolWorkspace({ tool, chapterId, onBack }: PracticalToolWorkspaceProps) {
  // For legacy tools, redirect back to Tools page (they're rendered inline)
  if ('content' in tool) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 gap-4">
        <h2 className="text-2xl font-semibold">Legacy Tool Format</h2>
        <p className="text-muted-foreground text-center max-w-md">
          This tool uses the legacy format and should be accessed from the Tools page.
        </p>
        <Link href={`/chapters/${chapterId}/tools`}>
          <Button data-testid="button-back-to-tools">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Tools
          </Button>
        </Link>
      </div>
    );
  }

  // Get the appropriate adapter for this tool
  const adapter = getToolAdapter(tool, chapterId);

  return (
    <ToolProvider tool={tool} adapter={adapter}>
      <div className="h-full flex flex-col">
        {/* Header with back button */}
        <div className="flex items-center gap-3 p-3 border-b bg-background">
          {onBack ? (
            <Button
              variant="ghost"
              size="icon"
              data-testid="button-back-to-tools"
              onClick={onBack}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              data-testid="button-back-to-tools"
              asChild
            >
              <Link href={`/chapters/${chapterId}/tools`}>
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
          )}
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold truncate">{tool.title}</h1>
            <p className="text-sm text-muted-foreground truncate">{tool.description}</p>
          </div>
        </div>

        {/* Workspace content */}
        <div className="flex-1 overflow-hidden">
          <WorkspaceRouter tool={tool} />
        </div>
      </div>
    </ToolProvider>
  );
}

function WorkspaceRouter({ tool }: { tool: PracticalTool }) {
  // Route to appropriate workspace based on tool type
  switch (tool.type) {
    case 'card-workspace':
      return <CardWorkspace />;
    case 'story-explorer':
      return <StoryExplorerWorkspace />;
    case 'log-tracker':
      return <LogTrackerWorkspace />;
    case 'progress-tracker':
      return <ProgressTrackerWorkspace />;
    default:
      return (
        <div className="flex items-center justify-center h-full p-8 text-center">
          <div>
            <h2 className="text-lg font-semibold mb-2">Workspace Coming Soon</h2>
            <p className="text-sm text-muted-foreground">
              This tool type ({tool.type}) is being developed
            </p>
          </div>
        </div>
      );
  }
}