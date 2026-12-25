import type { ToolStorageAdapter, CardWorkspaceData, StoryExplorerData, ProgressTrackerData, LogTrackerData, RitualData, TimelineData } from "@/contexts/ToolContext";
import type { PracticalTool } from "@shared/chapterContent";
import { apiRequest } from "@/lib/queryClient";

// ============================================================================
// ADAPTER FACTORY
// ============================================================================

export function getToolAdapter(tool: PracticalTool, chapterId: string): ToolStorageAdapter {
  // Legacy tools don't need adapters
  if ('content' in tool) {
    return createGenericAdapter(tool.id, chapterId);
  }

  // Route to specific adapter based on tool type
  switch (tool.type) {
    case 'card-workspace':
      return createWantBuilderAdapter(chapterId);

    case 'story-explorer':
      return createStoryExplorerAdapter(chapterId);

    case 'progress-tracker':
      return createProgressTrackerAdapter(chapterId, tool.id);

    case 'log-tracker':
      return createLogTrackerAdapter(chapterId, tool.id);

    case 'ritual':
      return createRitualAdapter(chapterId);

    case 'timeline':
      return createTimelineAdapter(chapterId);

    default:
      return createGenericAdapter(tool.id, chapterId);
  }
}

// ============================================================================
// WANT BUILDER ADAPTER (Card Workspace)
// ============================================================================

function createWantBuilderAdapter(chapterId: string): ToolStorageAdapter {
  return {
    load: async (toolId) => {
      try {
        // Load wants (cards)
        const wants = await fetch(`/api/chapters/${chapterId}/wants`).then(r => r.json());

        // Load action logs (bead chain) for all wants
        const actionLogs = wants.length > 0
          ? await fetch(`/api/chapters/${chapterId}/wants/actions`).then(r => r.json())
          : [];

        // Calculate streak
        const streak = calculateStreak(actionLogs);

        return {
          cards: wants,
          beadChain: actionLogs,
          streakData: streak
        } as CardWorkspaceData;
      } catch (error) {
        console.error('Failed to load want builder data:', error);
        return {
          cards: [],
          beadChain: [],
          streakData: { current: 0, longest: 0 }
        } as CardWorkspaceData;
      }
    },

    save: async (toolId, chapterId, data) => {
      await apiRequest('POST', `/api/chapters/${chapterId}/tools/${toolId}/response`, { responses: data });
    },

    custom: {
      addWant: async (wantData: { title: string; image?: string; reminderTime?: string }) => {
        return apiRequest('POST', `/api/wants`, { ...wantData, chapterId });
      },

      deleteWant: async (wantId: string) => {
        return apiRequest('DELETE', `/api/wants/${wantId}`);
      },

      logAction: async (cardId: string, note?: string) => {
        await apiRequest('POST', `/api/action-logs`, { wantId: cardId, note });
        // Force reload to refresh bead chain and streak data
        return true;
      },

      getAIPepTalk: async (wantId: string, setback: string) => {
        return apiRequest('POST', `/api/wants/${wantId}/reframe`, { setback });
      },

      killImpossible: async (wantId: string) => {
        return apiRequest('POST', `/api/wants/${wantId}/impossible-replacement`);
      }
    }
  };
}

// ============================================================================
// STORY EXPLORER ADAPTER
// ============================================================================

function createStoryExplorerAdapter(chapterId: string): ToolStorageAdapter {
  return {
    load: async (toolId) => {
      try {
        const response = await fetch(`/api/chapters/${chapterId}/tools/${toolId}/response`).then(r => r.json());
        return {
          bookmarkedStories: response.bookmarkedStories || [],
          reflections: response.reflections || {}
        } as StoryExplorerData;
      } catch (error) {
        return {
          bookmarkedStories: [],
          reflections: {}
        } as StoryExplorerData;
      }
    },

    save: async (toolId, chapterId, data) => {
      await apiRequest('POST', `/api/chapters/${chapterId}/tools/${toolId}/response`, { responses: data });
    },

    custom: {
      bookmarkStory: async (storyId: string) => {
        return apiRequest('POST', `/api/chapters/${chapterId}/bookmarks`, {
          bookId: 'tagr',
          sectionId: storyId,
          label: `Story: ${storyId}`,
          position: 0
        });
      },

      saveReflection: async (storyId: string, reflection: string) => {
        return apiRequest('POST', `/api/chapters/${chapterId}/tools/story-explorer/response`, {
          responses: { [`reflection_${storyId}`]: reflection }
        });
      }
    }
  };
}

// ============================================================================
// LOG TRACKER ADAPTER
// ============================================================================

function createLogTrackerAdapter(chapterId: string, toolId: string): ToolStorageAdapter {
  return {
    load: async (toolId) => {
      try {
        const response = await fetch(`/api/chapters/${chapterId}/tools/${toolId}/response`).then(r => r.json());
        return {
          logs: response.logs || []
        } as LogTrackerData;
      } catch (error) {
        return {
          logs: []
        } as LogTrackerData;
      }
    },

    save: async (toolId, chapterId, data) => {
      await apiRequest('POST', `/api/chapters/${chapterId}/tools/${toolId}/response`, { responses: data });
    },

    custom: {
      addLog: async (entry: string) => {
        return apiRequest('POST', `/api/chapters/${chapterId}/logs`, {
          entry,
          createdAt: Date.now()
        });
      },

      getAIReframe: async (logId: string, entry: string) => {
        return apiRequest('POST', `/api/chapters/${chapterId}/logs/${logId}/reframe`, { entry });
      }
    }
  };
}

// ============================================================================
// RITUAL ADAPTER
// ============================================================================

function createRitualAdapter(chapterId: string): ToolStorageAdapter {
  return {
    load: async (toolId) => {
      try {
        const response = await fetch(`/api/chapters/${chapterId}/tools/${toolId}/response`).then(r => r.json());
        return {
          completions: response.completions || []
        } as RitualData;
      } catch (error) {
        return {
          completions: []
        } as RitualData;
      }
    },

    save: async (toolId, chapterId, data) => {
      await apiRequest('POST', `/api/chapters/${chapterId}/tools/${toolId}/response`, { responses: data });
    },

    custom: {
      completeRitual: async () => {
        return apiRequest('POST', `/api/chapters/${chapterId}/rituals/complete`, {
          completedAt: Date.now()
        });
      },

      getAIReward: async () => {
        return apiRequest('POST', `/api/chapters/${chapterId}/rituals/ai-reward`);
      }
    }
  };
}

// ============================================================================
// PROGRESS TRACKER ADAPTER
// ============================================================================

function createProgressTrackerAdapter(chapterId: string, toolId: string): ToolStorageAdapter {
  return {
    load: async (toolId) => {
      try {
        const response = await fetch(`/api/chapters/${chapterId}/tools/${toolId}/response`).then(r => r.json());
        const checkIns = response.checkIns || [];
        const streak = calculateStreak(checkIns);

        return {
          checkIns,
          streak: {
            current: streak.current,
            longest: streak.longest,
            freezeUsed: response.freezeUsed || false
          }
        } as ProgressTrackerData;
      } catch (error) {
        return {
          checkIns: [],
          streak: { current: 0, longest: 0, freezeUsed: false }
        } as ProgressTrackerData;
      }
    },

    save: async (toolId, chapterId, data) => {
      await apiRequest('POST', `/api/chapters/${chapterId}/tools/${toolId}/response`, { responses: data });
    },

    custom: {
      checkIn: async (note?: string) => {
        return apiRequest('POST', `/api/chapters/${chapterId}/tools/persistence-tracker/check-in`, {
          date: new Date().toISOString(),
          note
        });
      },

      useStreakFreeze: async () => {
        return apiRequest('POST', `/api/chapters/${chapterId}/tools/persistence-tracker/freeze`);
      }
    }
  };
}

// ============================================================================
// TIMELINE ADAPTER
// ============================================================================

function createTimelineAdapter(chapterId: string): ToolStorageAdapter {
  return {
    load: async (toolId) => {
      try {
        const response = await fetch(`/api/chapters/${chapterId}/tools/${toolId}/response`).then(r => r.json());
        return {
          entries: response.entries || []
        } as TimelineData;
      } catch (error) {
        return {
          entries: []
        } as TimelineData;
      }
    },

    save: async (toolId, chapterId, data) => {
      await apiRequest('POST', `/api/chapters/${chapterId}/tools/${toolId}/response`, { responses: data });
    },

    custom: {
      addEntry: async (stageId: string, note?: string, photo?: string) => {
        return apiRequest('POST', `/api/chapters/${chapterId}/timeline/entries`, {
          stageId,
          note,
          photo,
          createdAt: Date.now()
        });
      }
    }
  };
}

// ============================================================================
// GENERIC ADAPTER
// ============================================================================

function createGenericAdapter(toolId: string, chapterId: string): ToolStorageAdapter {
  return {
    load: async () => {
      try {
        const response = await fetch(`/api/chapters/${chapterId}/tools/${toolId}/response`).then(r => r.json());
        return response.responses || {};
      } catch (error) {
        return {};
      }
    },

    save: async (toolId, chapterId, data) => {
      await apiRequest('POST', `/api/chapters/${chapterId}/tools/${toolId}/response`, { responses: data });
    },

    custom: {}
  };
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

interface StreakData {
  current: number;
  longest: number;
  lastCheckinDate?: string;
  daysUntilBreak?: number; // Days of grace period remaining
  isOnRecovery?: boolean; // Currently using recovery days
  nextMilestone?: number; // Next milestone to reach
  previousStreakLength?: number; // For comeback comparison
  perfectWeeks?: number; // Count of 7-day perfect streaks
}

function calculateStreak(
  logs: Array<{ createdAt?: number | string; date?: string }>,
  recoveryDays: number = 2 // Default 2-day grace period
): StreakData {
  if (logs.length === 0) {
    return { current: 0, longest: 0, perfectWeeks: 0 };
  }

  const MILESTONES = [7, 14, 30, 60, 90, 180, 365];

  // Sort by date descending - handle both createdAt and date fields
  const sortedLogs = [...logs].sort((a, b) => {
    const getTimestamp = (log: { createdAt?: number | string; date?: string }) => {
      if (log.createdAt) {
        return typeof log.createdAt === 'number' ? log.createdAt : new Date(log.createdAt).getTime();
      }
      if (log.date) {
        return new Date(log.date).getTime();
      }
      return 0;
    };

    return getTimestamp(b) - getTimestamp(a);
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let current = 0;
  let longest = 0;
  let tempStreak = 0;
  let expectedDate = today;
  let previousStreakLength = 0;
  let perfectWeeks = 0;
  let daysUntilBreak: number | undefined;
  let isOnRecovery = false;

  for (let i = 0; i < sortedLogs.length; i++) {
    const log = sortedLogs[i];
    // Extract date from either createdAt or date field
    const dateValue = log.createdAt 
      ? (typeof log.createdAt === 'number' ? log.createdAt : new Date(log.createdAt).getTime())
      : log.date || '';
    const logDate = new Date(dateValue);
    logDate.setHours(0, 0, 0, 0);

    const daysDiff = Math.floor((expectedDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));

    if (daysDiff === 0) {
      // Same day, continue streak
      tempStreak++;
      if (i === 0) {
        current = tempStreak;
      }
    } else if (daysDiff === 1) {
      // Consecutive day
      tempStreak++;
      if (current === 0 || i === 0) {
        current = tempStreak;
      }
    } else if (daysDiff <= recoveryDays + 1 && current > 0) {
      // Within recovery period - streak continues with grace
      tempStreak++;
      current = tempStreak;
      if (i === 0) {
        daysUntilBreak = recoveryDays - (daysDiff - 1);
        isOnRecovery = true;
      }
    } else {
      // Streak broken - record previous streak length
      if (tempStreak > longest) {
        longest = tempStreak;
      }
      if (i < sortedLogs.length - 1 && previousStreakLength === 0) {
        previousStreakLength = tempStreak;
      }
      tempStreak = 1;
      current = 0;
    }

    // Count perfect weeks (every 7th day in streak)
    if (tempStreak > 0 && tempStreak % 7 === 0 && i > 0) {
      perfectWeeks++;
    }

    expectedDate = new Date(logDate);
    expectedDate.setDate(expectedDate.getDate() - 1);
  }

  // Final check
  if (tempStreak > longest) {
    longest = tempStreak;
  }

  // Find next milestone
  const nextMilestone = MILESTONES.find(m => m > current);

  const lastLog = sortedLogs[0];
  const lastDateValue = lastLog.createdAt
    ? (typeof lastLog.createdAt === 'number' ? lastLog.createdAt : new Date(lastLog.createdAt).getTime())
    : lastLog.date || '';
  const lastCheckinDate = new Date(lastDateValue).toISOString();

  return { 
    current, 
    longest, 
    lastCheckinDate,
    daysUntilBreak,
    isOnRecovery,
    nextMilestone,
    previousStreakLength: previousStreakLength > 0 ? previousStreakLength : undefined,
    perfectWeeks
  };
}