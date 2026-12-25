import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { PracticalTool } from "@shared/chapterContent";
import { queryClient, apiRequest } from "@/lib/queryClient";

// ============================================================================
// TOOL DATA TYPES
// ============================================================================

export interface CardWorkspaceData {
  cards: Array<{
    id: string;
    title: string;
    image?: string;
    reminderTime?: string;
    createdAt: number;
  }>;
  beadChain?: Array<{
    id: string;
    cardId: string;
    note?: string;
    createdAt: number;
  }>;
  streakData?: {
    current: number;
    longest: number;
    lastCheckinDate?: string;
  };
}

export interface StoryExplorerData {
  bookmarkedStories: string[];
  reflections: Record<string, string>;
}

export interface LogTrackerData {
  logs: Array<{
    id: string;
    entry: string;
    aiReframe?: string;
    createdAt: number;
  }>;
}

export interface ProgressTrackerData {
  checkIns: Array<{
    id: string;
    date: string;
    note?: string;
  }>;
  streak: {
    current: number;
    longest: number;
    freezeUsed: boolean;
  };
}

export interface RitualData {
  completions: Array<{
    id: string;
    completedAt: number;
    reward?: string;
  }>;
}

export interface ProgressTrackerData {
  checkIns: Array<{
    id: string;
    date: string;
    note?: string;
  }>;
  streak: {
    current: number;
    longest: number;
    freezeUsed: boolean;
  };
}

export interface TimelineData {
  entries: Array<{
    id: string;
    stageId: string;
    note?: string;
    photo?: string;
    createdAt: number;
  }>;
}

export type ToolData =
  | CardWorkspaceData
  | StoryExplorerData
  | LogTrackerData
  | RitualData
  | ProgressTrackerData
  | TimelineData;

// ============================================================================
// STORAGE ADAPTER INTERFACE
// ============================================================================

export interface ToolStorageAdapter {
  load: (toolId: string, chapterId: string) => Promise<ToolData>;
  save: (toolId: string, chapterId: string, data: Partial<ToolData>) => Promise<void>;
  custom: Record<string, (...args: any[]) => Promise<any>>;
}

// ============================================================================
// CONTEXT STATE & ACTIONS
// ============================================================================

interface ToolContextState {
  tool: PracticalTool;
  data: ToolData | null;
  loading: boolean;
  error: Error | null;
  adapter: ToolStorageAdapter;
}

interface ToolContextActions {
  reload: () => Promise<void>;
  save: (data: Partial<ToolData>) => Promise<void>;
  customAction: (actionName: string, ...args: any[]) => Promise<any>;
}

type ToolContextValue = ToolContextState & ToolContextActions;

// ============================================================================
// CONTEXT CREATION
// ============================================================================

const ToolContext = createContext<ToolContextValue | null>(null);

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

interface ToolProviderProps {
  tool: PracticalTool;
  adapter: ToolStorageAdapter;
  children: ReactNode;
}

export function ToolProvider({ tool, adapter, children }: ToolProviderProps) {
  const [data, setData] = useState<ToolData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const reload = async () => {
    try {
      setLoading(true);
      setError(null);
      const loadedData = await adapter.load(tool.id, tool.chapterId);
      setData(loadedData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load tool data'));
    } finally {
      setLoading(false);
    }
  };

  const save = async (partialData: Partial<ToolData>) => {
    try {
      await adapter.save(tool.id, tool.chapterId, partialData);
      // Optimistic update
      setData(prev => prev ? { ...prev, ...partialData } : partialData as ToolData);
      // Invalidate queries to trigger refetch
      queryClient.invalidateQueries({
        queryKey: ['/api/chapters', tool.chapterId, 'tools', tool.id]
      });
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to save tool data');
    }
  };

  const customAction = async (actionName: string, ...args: any[]) => {
    const action = adapter.custom[actionName];
    if (!action) {
      throw new Error(`Custom action "${actionName}" not found`);
    }
    const result = await action(...args);
    // Reload data after custom action
    await reload();
    return result;
  };

  // Load data on mount
  useEffect(() => {
    reload();
  }, [tool.id, tool.chapterId]);

  const value: ToolContextValue = {
    tool,
    data,
    loading,
    error,
    adapter,
    reload,
    save,
    customAction
  };

  return <ToolContext.Provider value={value}>{children}</ToolContext.Provider>;
}

// ============================================================================
// CUSTOM HOOK
// ============================================================================

export function useToolContext() {
  const context = useContext(ToolContext);
  if (!context) {
    throw new Error('useToolContext must be used within a ToolProvider');
  }
  return context;
}
