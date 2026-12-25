# Practical Tools Framework Architecture

## Overview

This framework enables rapid creation of **interactive, engaging workspaces** for any chapter's practical tools. Each tool can combine multiple interaction patterns to create unique experiences.

## Core Principles

1. **Flexible Configuration**: Tools are defined declaratively via configuration objects
2. **Reusable Components**: Common interaction patterns are built once, used everywhere
3. **Type Safety**: Full TypeScript support with discriminated unions
4. **Extensible**: Easy to add new interaction patterns without breaking existing tools
5. **AI-Ready**: Built-in support for AI-powered features

---

## Tool Types

### Interactive Tool Categories

Each tool is one of these types, which determines its workspace layout:

```typescript
type ToolType =
  | "card-workspace"      // Multiple cards with CRUD operations (e.g., Want Builder)
  | "story-explorer"      // Flip cards with stories/lessons
  | "log-tracker"         // Timeline of logged entries (e.g., Opportunity Detector)
  | "ritual"              // Interactive ritual/ceremony (e.g., Impossible Killer)
  | "progress-tracker"    // Gamified habit/streak tracking
  | "timeline"            // Visual timeline showing evolution
  | "guided-exercise"     // Step-by-step interactive exercise
  | "reflection"          // Deep reflection with prompts
  | "custom"              // Fully custom workspace for unique patterns
```

**Note**: Most tools will use existing types. Use `"custom"` only when a completely unique interaction pattern is needed that cannot be achieved by combining existing interaction modules.

---

## Interaction Patterns Library

These are the **building blocks** that tools can use:

### 1. **Card System**
- Create/edit/delete cards
- Photo/image backgrounds
- Swipeable horizontal scroll
- Tap to open workspace

**Components**: `CardGallery`, `CardCreator`, `CardWorkspace`

**Use Cases**: Wants, Goals, Ideas, Desires, Plans

---

### 2. **Bead Chain / Streak System**
- Visual progress chain
- Daily check-in
- Streak counter with fire icon
- Recovery mechanism (streak freeze)
- Heat map calendar

**Components**: `BeadChain`, `StreakCounter`, `HeatMapCalendar`

**Use Cases**: Habit tracking, consistency building, daily actions

---

### 3. **AI Chat / Coach**
- User input (text or voice)
- AI-generated personalized response
- Context-aware (knows user's goals, chapter content)
- Chat history

**Components**: `AICoach`, `ChatBubble`, `VoiceInput`

**Use Cases**: Setback reframing, pep talks, guidance, idea generation

---

### 4. **Flip Cards**
- Front: Story title/image
- Back: Key lesson/insight
- Tap to flip animation
- Bookmark favorites
- Reflection prompts

**Components**: `FlipCard`, `StoryGrid`, `ReflectionPrompt`

**Use Cases**: Story exploration, lesson discovery, insight capture

---

### 5. **Drag & Drop**
- Draggable elements
- Drop zones with visual feedback
- Animations on drop
- Success/error states

**Components**: `DraggableItem`, `DropZone`, `BurningAnimation`

**Use Cases**: Rituals, prioritization, categorization

---

### 6. **Timeline Visualization**
- Chronological event display
- Photo attachments
- Milestone markers
- Progress line

**Components**: `Timeline`, `TimelineNode`, `MilestoneMarker`

**Use Cases**: Idea evolution, goal journey, progress tracking

---

### 7. **Progress Visualization**
- Progress bars
- Circular progress
- Percentage display
- Color-coded states

**Components**: `ProgressBar`, `CircularProgress`, `ProgressRing`

**Use Cases**: Goal completion, skill building, learning paths

---

### 8. **Gamification Elements**
- Badges/achievements
- Confetti animations
- Level/XP system
- Unlockables

**Components**: `Badge`, `ConfettiEffect`, `AchievementPopup`, `LevelIndicator`

**Use Cases**: Motivation, milestone celebration, engagement

---

### 9. **Media Capture**
- Photo upload/camera
- Voice recording
- Video selfies
- Gallery picker

**Components**: `PhotoPicker`, `VoiceRecorder`, `MediaGallery`

**Use Cases**: Visual journaling, affirmations, evidence collection

---

### 10. **Guided Prompts**
- Step-by-step questions
- Progress indicator
- Skip/back navigation
- Auto-save

**Components**: `PromptWizard`, `StepIndicator`, `PromptCard`

**Use Cases**: Exercises, assessments, reflections

---

## Tool Configuration Schema

### Shared Type Primitives

These reusable types prevent repetition and ensure consistency:

```typescript
// AI Configuration - used by any tool with AI features
interface AIConfig {
  systemPrompt: string;
  contextKeys: string[];  // Keys to include in context (e.g., "user_wants", "chapter_content")
  temperature?: number;   // 0-1, default 0.7
  maxTokens?: number;     // Default 500
}

// Visualization options for progress/data display
type VisualizationType = "streak" | "heatmap" | "graph" | "calendar" | "timeline" | "grid" | "list";

interface VisualizationConfig {
  type: VisualizationType;
  showProgress?: boolean;
  colorScheme?: string;  // CSS variable name
}

// Feature toggles for workspace capabilities
interface WorkspaceFeatures {
  beadChain?: boolean;
  aiCoach?: boolean;
  ritual?: boolean;
  timeline?: boolean;
  voiceInput?: boolean;
  photoUpload?: boolean;
  streakTracking?: boolean;
  milestones?: number[];  // [7, 30, 100, 365]
}

// Storage adapter configuration
interface StorageConfig {
  storageKey: string;  // Key in toolResponses.responses
  tables?: string[];   // Additional DB tables used (e.g., ["wants", "actionLogs"])
}
```

### Base Tool Interface

```typescript
interface BasePracticalTool {
  id: string;
  chapterId: string;
  title: string;
  description: string;
  icon?: string;  // Lucide icon name
  color?: string; // Primary color for this tool
  storage: StorageConfig;
}
```

### Tool Type Configurations

Each tool type has specific configuration:

#### 1. Card Workspace Tool

```typescript
interface CardConfig {
  hasPhoto: boolean;
  hasReminderTime: boolean;
  placeholder: string;
  maxCards?: number;  // Optional limit on cards user can create
}

interface CustomAction {
  id: string;
  label: string;
  icon: string;
  interactionType: "button" | "drag-drop" | "long-press";
  behavior: {
    type: "ai-response" | "log-entry" | "ritual" | "navigation";
    config: Record<string, unknown>;
  };
}

interface CardWorkspaceTool extends BasePracticalTool {
  type: "card-workspace";
  config: {
    cardConfig: CardConfig;
    workspaceFeatures: WorkspaceFeatures;
    customActions?: CustomAction[];
    aiConfig?: AIConfig;
    visualizations?: VisualizationConfig[];
  };
}
```

#### 2. Story Explorer Tool

```typescript
interface Story {
  id: string;
  title: string;
  image?: string;
  frontContent: string;
  backContent: string;
  reflectionPrompt?: string;
}

interface StoryExplorerTool extends BasePracticalTool {
  type: "story-explorer";
  config: {
    stories: Story[];
    hasBookmarking: boolean;
    hasReflection: boolean;
    layout?: "grid" | "carousel";  // Default: grid
  };
}
```

#### 3. Log Tracker Tool

```typescript
interface LogTrackerTool extends BasePracticalTool {
  type: "log-tracker";
  config: {
    entryType: "text" | "voice" | "both";
    promptText: string;
    hasAIReframing: boolean;
    aiConfig?: AIConfig;
    visualization: VisualizationConfig;
    beforeAfterView?: boolean;  // Show transformation side-by-side
  };
}
```

#### 4. Ritual Tool

```typescript
interface RitualStep {
  id: string;
  instruction: string;
  interactionType: "drag-drop" | "tap" | "shake" | "long-press";
  animation?: "burn" | "explode" | "dissolve" | "fade";
  successMessage?: string;
}

interface CompletionReward {
  badge?: string;
  message?: string;  // Optional if AI-generated
  aiGenerated?: boolean;
  aiConfig?: AIConfig;  // Used if aiGenerated is true
}

interface RitualTool extends BasePracticalTool {
  type: "ritual";
  config: {
    ritualSteps: RitualStep[];
    completionReward: CompletionReward;
    repeatable?: boolean;  // Can user perform ritual multiple times?
  };
}
```

#### 5. Progress Tracker Tool

```typescript
interface ProgressTrackerTool extends BasePracticalTool {
  type: "progress-tracker";
  config: {
    checkInPrompt: string;
    frequency: "daily" | "weekly";
    visualizations: VisualizationConfig[];
    milestones: number[];  // [7, 30, 100, 365]
    hasRecovery: boolean;
    recoveryDays?: number;  // Default: 1
  };
}
```

#### 6. Timeline Tool

```typescript
interface TimelineStage {
  id: string;
  label: string;
  icon: string;
  color?: string;
}

interface TimelineTool extends BasePracticalTool {
  type: "timeline";
  config: {
    stages: TimelineStage[];
    allowPhotos: boolean;
    allowNotes: boolean;
    showProgress: boolean;
    orientation?: "vertical" | "horizontal";  // Default: vertical
  };
}
```

---

## Storage Adapter Layer

### Purpose

Workspaces should be **storage-agnostic**. They receive and emit data through a standardized adapter that maps interaction modules to persistence endpoints.

### Adapter Interface

```typescript
interface ToolStorageAdapter {
  // Load data for this tool
  load: (toolId: string, chapterId: string) => Promise<ToolData>;
  
  // Save data from this tool
  save: (toolId: string, chapterId: string, data: Partial<ToolData>) => Promise<void>;
  
  // Tool-specific operations (e.g., addWant, logAction, saveReframe)
  custom: Record<string, (...args: any[]) => Promise<any>>;
}

// Each tool type defines what data it needs
type ToolData = 
  | CardWorkspaceData
  | StoryExplorerData
  | LogTrackerData
  | RitualData
  | ProgressTrackerData
  | TimelineData;
```

### Mapping Interaction Modules to Storage

| Interaction Module | Database Tables | API Endpoints |
|--------------------|-----------------|---------------|
| **Card System** | `wants` | `POST /api/chapters/:id/tools/:toolId/cards`<br>`GET /api/chapters/:id/tools/:toolId/cards` |
| **Bead Chain** | `actionLogs` | `POST /api/chapters/:id/tools/:toolId/actions` |
| **AI Coach** | `reframes` | `POST /api/chapters/:id/tools/:toolId/ai-coach` |
| **Streak Tracker** | `toolResponses.streakData` | `GET /api/chapters/:id/tools/:toolId/streak` |
| **Story Bookmarks** | `bookmarks` | `POST /api/chapters/:id/tools/:toolId/bookmarks` |
| **Ritual Completions** | `impossibleReplacements` | `POST /api/chapters/:id/tools/:toolId/ritual` |
| **Timeline Entries** | `milestones` | `POST /api/chapters/:id/tools/:toolId/timeline` |

### Example Adapter

```typescript
// For Want Builder (card workspace)
const wantBuilderAdapter: ToolStorageAdapter = {
  load: async (toolId, chapterId) => {
    const wants = await fetch(`/api/chapters/${chapterId}/tools/${toolId}/cards`);
    const actions = await fetch(`/api/chapters/${chapterId}/tools/${toolId}/actions`);
    const streak = await fetch(`/api/chapters/${chapterId}/tools/${toolId}/streak`);
    
    return {
      cards: wants,
      beadChain: actions,
      streakData: streak
    };
  },
  
  save: async (toolId, chapterId, data) => {
    // Auto-saves to toolResponses for generic data
    await apiRequest('POST', `/api/chapters/${chapterId}/tools/${toolId}/response`, data);
  },
  
  custom: {
    addWant: async (want) => 
      apiRequest('POST', `/api/chapters/${chapterId}/wants`, want),
    
    logAction: async (wantId, note) =>
      apiRequest('POST', `/api/wants/${wantId}/actions`, { note }),
    
    getAIPepTalk: async (wantId, setback) =>
      apiRequest('POST', `/api/wants/${wantId}/reframe`, { setback })
  }
};
```

---

## Cross-Cutting State Management

### Tool Context Provider

All workspaces use a shared context to avoid prop drilling:

```typescript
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

// Provider wraps all workspaces
<ToolProvider tool={tool} adapter={getAdapter(tool)}>
  <WorkspaceRouter />
</ToolProvider>

// Workspaces use the context
function CardWorkspace() {
  const { data, loading, save, customAction } = useToolContext();
  
  const handleAddCard = async (cardData) => {
    await customAction('addWant', cardData);
    await reload();
  };
  
  // Component is storage-agnostic!
}
```

---

## AI Service Contract

### Standardized Interface

All AI-powered interactions use a unified service:

```typescript
interface AIServiceRequest {
  toolId: string;
  chapterId: string;
  systemPrompt: string;
  contextKeys: string[];  // e.g., ["user_wants", "chapter_content"]
  userInput: string;
  temperature?: number;
  maxTokens?: number;
}

interface AIServiceResponse {
  response: string;
  tokensUsed: number;
  cached: boolean;
}

// Service implementation
async function callAIService(request: AIServiceRequest): Promise<AIServiceResponse> {
  // 1. Gather context
  const context = await buildContext(request.contextKeys, request.chapterId);
  
  // 2. Build prompt
  const fullPrompt = `
    ${request.systemPrompt}
    
    Context:
    ${context}
    
    User: ${request.userInput}
  `;
  
  // 3. Call AI provider (Gemini, OpenAI, etc.)
  const response = await gemini.generateContent({
    prompt: fullPrompt,
    temperature: request.temperature ?? 0.7,
    maxTokens: request.maxTokens ?? 500
  });
  
  return {
    response: response.text,
    tokensUsed: response.usage.totalTokens,
    cached: false
  };
}
```

### Context Building

```typescript
async function buildContext(keys: string[], chapterId: string): Promise<string> {
  const contexts: Record<string, () => Promise<string>> = {
    "chapter_content": async () => {
      const chapter = await getChapterContent(chapterId);
      return `Chapter: ${chapter.title}\n${chapter.summary}`;
    },
    
    "user_wants": async () => {
      const wants = await getUserWants(chapterId);
      return `User's wants:\n${wants.map(w => `- ${w.title}`).join('\n')}`;
    },
    
    "user_progress": async () => {
      const progress = await getUserProgress(chapterId);
      return `Streak: ${progress.streak} days\nActions logged: ${progress.actionCount}`;
    }
  };
  
  const contextParts = await Promise.all(
    keys.map(key => contexts[key]?.() ?? Promise.resolve(''))
  );
  
  return contextParts.join('\n\n');
}
```

---

## Combining Multiple Interaction Patterns

Tools can combine multiple interaction modules for rich experiences:

### Example: Want Builder (Multi-Pattern Tool)

```typescript
{
  id: "ch1-want-builder",
  type: "card-workspace",
  config: {
    // Primary pattern: Cards
    cardConfig: {
      hasPhoto: true,
      hasReminderTime: true,
      placeholder: "What do you WANT?"
    },
    
    // Additional patterns combined in workspace
    workspaceFeatures: {
      beadChain: true,      // Daily action logging
      aiCoach: true,         // Setback reframing
      ritual: true,          // Impossible killer
      streakTracking: true   // Consistency
    },
    
    // AI for coach + ritual
    aiConfig: {
      systemPrompt: "You are a Think and Grow Rich coach...",
      contextKeys: ["chapter_content", "user_wants", "user_progress"]
    },
    
    // Custom actions unique to this tool
    customActions: [
      {
        id: "got-punched",
        label: "Got Punched?",
        icon: "MessageCircle",
        interactionType: "button",
        behavior: {
          type: "ai-response",
          config: {
            promptTemplate: "I faced this setback: {userInput}. Help me reframe it as an opportunity."
          }
        }
      }
    ]
  }
}
```

This single tool combines:
- Card system (create multiple wants)
- Bead chain (track daily actions)
- AI coach (pep talks on setbacks)
- Ritual (impossible killer drag-drop)
- Streak tracking (consistency gamification)

**All from declarative configuration!**

---

## Preset Templates

To simplify tool creation, provide preset templates for common patterns:

```typescript
// Preset: Simple habit tracker
const habitTrackerPreset = (title: string, prompt: string): ProgressTrackerTool => ({
  id: generateId(),
  chapterId: "", // Fill in
  title,
  description: `Track your daily ${title.toLowerCase()} habit`,
  type: "progress-tracker",
  storage: { storageKey: "habitData" },
  config: {
    checkInPrompt: prompt,
    frequency: "daily",
    visualizations: [
      { type: "streak", showProgress: true },
      { type: "heatmap", colorScheme: "var(--primary)" }
    ],
    milestones: [7, 30, 100],
    hasRecovery: true,
    recoveryDays: 1
  }
});

// Preset: AI-powered reflection
const aiReflectionPreset = (title: string, promptText: string): LogTrackerTool => ({
  id: generateId(),
  chapterId: "", // Fill in
  title,
  description: `Reflect and get AI insights on ${title.toLowerCase()}`,
  type: "log-tracker",
  storage: { storageKey: "reflectionLogs" },
  config: {
    entryType: "both",
    promptText,
    hasAIReframing: true,
    aiConfig: {
      systemPrompt: "You are a thoughtful coach providing insights...",
      contextKeys: ["chapter_content"]
    },
    visualization: { type: "timeline", showProgress: true }
  }
});

// Usage
const ch2DesireTracker = habitTrackerPreset(
  "Desire Intensity",
  "Did you visualize your desire twice today?"
);
```

---

## Component Architecture

### Directory Structure

```
client/src/
├── components/
│   ├── tools/
│   │   ├── PracticalToolWorkspace.tsx     # Main router component
│   │   ├── workspaces/
│   │   │   ├── CardWorkspace.tsx
│   │   │   ├── StoryExplorer.tsx
│   │   │   ├── LogTracker.tsx
│   │   │   ├── RitualWorkspace.tsx
│   │   │   ├── ProgressTracker.tsx
│   │   │   └── TimelineWorkspace.tsx
│   │   └── interactions/
│   │       ├── cards/
│   │       │   ├── CardGallery.tsx
│   │       │   ├── CardCreator.tsx
│   │       │   └── CardWorkspaceView.tsx
│   │       ├── gamification/
│   │       │   ├── BeadChain.tsx
│   │       │   ├── StreakCounter.tsx
│   │       │   ├── HeatMapCalendar.tsx
│   │       │   ├── Badge.tsx
│   │       │   └── ConfettiEffect.tsx
│   │       ├── ai/
│   │       │   ├── AICoach.tsx
│   │       │   ├── ChatBubble.tsx
│   │       │   └── VoiceInput.tsx
│   │       ├── stories/
│   │       │   ├── FlipCard.tsx
│   │       │   ├── StoryGrid.tsx
│   │       │   └── ReflectionPrompt.tsx
│   │       ├── draggable/
│   │       │   ├── DraggableItem.tsx
│   │       │   ├── DropZone.tsx
│   │       │   └── BurningAnimation.tsx
│   │       ├── timeline/
│   │       │   ├── Timeline.tsx
│   │       │   ├── TimelineNode.tsx
│   │       │   └── MilestoneMarker.tsx
│   │       └── media/
│   │           ├── PhotoPicker.tsx
│   │           ├── VoiceRecorder.tsx
│   │           └── MediaGallery.tsx
```

---

## Data Flow

### 1. Tool Definition (Chapter Content)

```typescript
// In shared/chapterContent.ts
export const chapter1Tools: PracticalTool[] = [
  {
    id: "ch1-want-builder",
    chapterId: "ch1",
    title: "Want Builder",
    description: "Create and track your definite wants",
    type: "card-workspace",
    icon: "Target",
    color: "hsl(var(--primary))",
    config: {
      cardConfig: {
        hasPhoto: true,
        hasReminderTime: true,
        placeholder: "What do you WANT in one clear sentence?"
      },
      workspaceFeatures: {
        hasBeadChain: true,
        hasAICoach: true,
        hasRitual: true
      },
      aiConfig: {
        systemPrompt: "You are a motivational coach helping users with Think and Grow Rich principles...",
        context: ["chapter1_content", "user_wants"]
      }
    }
  }
];
```

### 2. Tool Rendering

```typescript
// PracticalToolWorkspace.tsx routes to appropriate workspace
function PracticalToolWorkspace({ tool }: { tool: PracticalTool }) {
  switch (tool.type) {
    case "card-workspace":
      return <CardWorkspace tool={tool} />;
    case "story-explorer":
      return <StoryExplorer tool={tool} />;
    case "log-tracker":
      return <LogTracker tool={tool} />;
    // ... etc
  }
}
```

### 3. Data Persistence

Each tool type has its own storage strategy:

- **Card Workspace**: Uses `wants`, `actionLogs`, `reframes`, `impossibleReplacements` tables
- **Story Explorer**: Uses `bookmarks`, `toolResponses` tables
- **Log Tracker**: Uses custom log tables
- **Progress Tracker**: Uses `actionLogs`, streak data in `toolResponses`

---

## Creating New Tools (Template Guide)

### Step 1: Identify Chapter Principles

What does the chapter teach? Example for Chapter 1:
- Definite purpose
- Burning desire
- Persistence
- Opportunity recognition
- Thoughts → Things

### Step 2: Match to Interaction Patterns

For each principle, choose interaction patterns:
- **Definite purpose** → Card Workspace (create/manage wants)
- **Persistence** → Progress Tracker (streak, bead chain)
- **Opportunity recognition** → Log Tracker + AI (reframe setbacks)
- **Thoughts → Things** → Timeline (track idea evolution)

### Step 3: Configure Tool

```typescript
{
  id: "ch1-persistence-power",
  chapterId: "ch1",
  title: "Persistence Power-Up",
  description: "Build unwavering persistence through daily practice",
  type: "progress-tracker",
  config: {
    checkInPrompt: "Did you persist despite obstacles today?",
    frequency: "daily",
    visualizations: ["streak", "heatmap", "calendar"],
    milestones: [7, 30, 100],
    hasRecovery: true
  }
}
```

### Step 4: Add to Chapter Content

Add to `chapter1Tools` array in `shared/chapterContent.ts`

### Step 5: Test

Tool automatically works with existing framework!

---

## Benefits of This Architecture

1. **Rapid Development**: New tools in minutes, not hours
2. **Consistency**: Same UX patterns across all tools
3. **Type Safety**: Catch errors at compile time
4. **Maintainability**: Change component once, affects all tools
5. **Flexibility**: Mix and match patterns freely
6. **AI Integration**: Built-in support, consistent interface
7. **Mobile-First**: All components responsive by default

---

## Chapter 1 Tools Implementation

Using this framework, Chapter 1 will have:

1. **Want Builder** (card-workspace) - Create wants with bead chains, AI coach, rituals
2. **Story Wisdom Lab** (story-explorer) - Barnes, Darby, 50¢ Girl flip cards
3. **Opportunity Detector** (log-tracker) - Log setbacks, AI reframes them
4. **Impossible Killer** (ritual) - Drag-drop with burning animation
5. **Thought → Thing Tracker** (timeline) - Track idea evolution
6. **Persistence Power-Up** (progress-tracker) - Daily check-ins with streaks

All built using the same framework, reusable for other chapters!
