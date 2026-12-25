
import { useState } from "react";
import { useToolContext } from "@/contexts/ToolContext";
import type { StoryExplorerData } from "@/contexts/ToolContext";
import StoryExplorer from "@/components/doables/StoryExplorer";
import { Skeleton } from "@/components/ui/skeleton";

export function StoryExplorerWorkspace() {
  const { tool, data, loading, customAction } = useToolContext();
  const storyData = data as StoryExplorerData | null;

  const handleBookmark = async (storyId: string) => {
    await customAction('toggleBookmark', storyId);
  };

  const handleSaveReflection = async (storyId: string, reflection: string) => {
    await customAction('saveReflection', storyId, reflection);
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col p-4 space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const config = tool.config as any;

  return (
    <div className="h-full flex flex-col bg-background p-4">
      <StoryExplorer
        stories={config.stories}
        bookmarkedStories={storyData?.bookmarkedStories || []}
        reflections={storyData?.reflections || {}}
        onBookmark={handleBookmark}
        onSaveReflection={handleSaveReflection}
      />
    </div>
  );
}
