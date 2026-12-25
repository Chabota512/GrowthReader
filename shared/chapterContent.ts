// ============================================================================
// KEY INSIGHTS
// ============================================================================

export interface KeyInsight {
  id: string;
  chapterId: string;
  title: string;
  summary: string;
  principles: string[];
  keyTakeaways: string[];
  practicalApplications: string[];
}

// ============================================================================
// PRACTICAL TOOLS - NEW FLEXIBLE FRAMEWORK
// ============================================================================

// Shared Type Primitives
// ----------------------

export interface AIConfig {
  systemPrompt: string;
  contextKeys: string[];  // e.g., ["user_wants", "chapter_content"]
  temperature?: number;
  maxTokens?: number;
}

export type VisualizationType = "streak" | "heatmap" | "graph" | "calendar" | "timeline" | "grid" | "list";

export interface VisualizationConfig {
  type: VisualizationType;
  showProgress?: boolean;
  colorScheme?: string;
}

export interface WorkspaceFeatures {
  beadChain?: boolean;
  aiCoach?: boolean;
  ritual?: boolean;
  timeline?: boolean;
  voiceInput?: boolean;
  photoUpload?: boolean;
  streakTracking?: boolean;
  milestones?: number[];
}

export interface StorageConfig {
  storageKey: string;
  tables?: string[];
}

// Base Tool Interface
// -------------------

interface BasePracticalTool {
  id: string;
  chapterId: string;
  title: string;
  description: string;
  icon?: string;
  color?: string;
  storage?: StorageConfig;
}

// Tool Type Configurations
// ------------------------

export interface CardConfig {
  hasPhoto: boolean;
  hasReminderTime: boolean;
  placeholder: string;
  maxCards?: number;
}

export interface CustomAction {
  id: string;
  label: string;
  icon: string;
  interactionType: "button" | "drag-drop" | "long-press";
  behavior: {
    type: "ai-response" | "log-entry" | "ritual" | "navigation";
    config: Record<string, unknown>;
  };
}

export interface CardWorkspaceTool extends BasePracticalTool {
  type: "card-workspace";
  config: {
    cardConfig: CardConfig;
    workspaceFeatures: WorkspaceFeatures;
    customActions?: CustomAction[];
    aiConfig?: AIConfig;
    visualizations?: VisualizationConfig[];
  };
}

export interface Story {
  id: string;
  title: string;
  image?: string;
  frontContent: string;
  backContent: string;
  reflectionPrompt?: string;
}

export interface StoryExplorerTool extends BasePracticalTool {
  type: "story-explorer";
  config: {
    stories: Story[];
    hasBookmarking: boolean;
    hasReflection: boolean;
    layout?: "grid" | "carousel";
  };
}

export interface LogTrackerTool extends BasePracticalTool {
  type: "log-tracker";
  config: {
    entryType: "text" | "voice" | "both";
    promptText: string;
    hasAIReframing: boolean;
    aiConfig?: AIConfig;
    visualization: VisualizationConfig;
    beforeAfterView?: boolean;
  };
}

export interface RitualStep {
  id: string;
  instruction: string;
  interactionType: "drag-drop" | "tap" | "shake" | "long-press";
  animation?: "burn" | "explode" | "dissolve" | "fade";
  successMessage?: string;
}

export interface CompletionReward {
  badge?: string;
  message?: string;
  aiGenerated?: boolean;
  aiConfig?: AIConfig;
}

export interface RitualTool extends BasePracticalTool {
  type: "ritual";
  config: {
    ritualSteps: RitualStep[];
    completionReward: CompletionReward;
    repeatable?: boolean;
  };
}

export interface ProgressTrackerTool extends BasePracticalTool {
  type: "progress-tracker";
  config: {
    checkInPrompt: string;
    frequency: "daily" | "weekly";
    visualizations: VisualizationConfig[];
    milestones: number[]; // Days to celebrate: [7, 14, 30, 60, 90, 180, 365]
    hasRecovery: boolean;
    recoveryDays?: number; // Grace days before streak breaks
    encouragementMessages?: string[]; // Random motivational messages
    perfectWeekBonus?: boolean; // Special reward for 7-day streaks
    comebackReward?: boolean; // Celebrate returning after a break
    compareWithPast?: boolean; // Show "X days longer than last streak"
  };
}

export interface TimelineStage {
  id: string;
  label: string;
  icon: string;
  color?: string;
}

export interface TimelineTool extends BasePracticalTool {
  type: "timeline";
  config: {
    stages: TimelineStage[];
    allowPhotos: boolean;
    allowNotes: boolean;
    showProgress: boolean;
    orientation?: "vertical" | "horizontal";
  };
}

// Legacy Types (for backward compatibility during migration)
// -----------------------------------------------------------

export interface ToolContent {
  instructions?: string;
  questions?: ToolQuestion[];
  checklistItems?: ChecklistItem[];
  worksheetFields?: WorksheetField[];
}

export interface ToolQuestion {
  id: string;
  question: string;
  placeholder?: string;
  type: "text" | "textarea" | "number" | "date";
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed?: boolean;
  checked?: boolean;
}

export interface WorksheetField {
  id: string;
  label: string;
  placeholder?: string;
  type: "text" | "textarea" | "date" | "number";
}

export interface LegacyPracticalTool {
  id: string;
  chapterId: string;
  title: string;
  description: string;
  type: "exercise" | "worksheet" | "journal" | "checklist";
  content: ToolContent;
  icon?: string;
  color?: string;
}

// Union type of all tool types (old + new)
export type PracticalTool =
  | LegacyPracticalTool
  | CardWorkspaceTool
  | StoryExplorerTool
  | LogTrackerTool
  | RitualTool
  | ProgressTrackerTool
  | TimelineTool;

// Type guards for new interactive tools
export function isInteractiveTool(tool: PracticalTool): tool is Exclude<PracticalTool, LegacyPracticalTool> {
  return !('content' in tool);
}

export function isLegacyTool(tool: PracticalTool): tool is LegacyPracticalTool {
  return 'content' in tool;
}

export interface UserToolResponse {
  id: string;
  userId?: string;
  toolId: string;
  chapterId: string;
  responses: Record<string, string | boolean>;
  completedAt: number;
}

// Chapter 1: Thoughts Are Things - Key Insights
export const chapter1Insights: KeyInsight = {
  id: "ch1-insights",
  chapterId: "ch1",
  title: "Thoughts Are Things",
  summary: "The foundational principle that thoughts, when combined with definiteness of purpose, persistence, and burning desire, can be transformed into physical reality. This chapter introduces the concept through powerful stories of Barnes partnering with Edison and the 'Three Feet from Gold' lesson.",
  principles: [
    "Thoughts are powerful forces that can be transmuted into their physical equivalent",
    "Definiteness of purpose is essential - know exactly what you want",
    "Burning desire fuels achievement - want it intensely enough to stake everything on it",
    "Persistence overcomes all obstacles - most people quit just before success",
    "Opportunity often comes disguised as temporary defeat or misfortune",
    "The power of unwavering determination can move mountains"
  ],
  keyTakeaways: [
    "Edwin Barnes thought himself into partnership with Edison through burning desire and persistence",
    "Barnes had no money, education, or connections - only initiative, faith, and will to win",
    "The 'Three Feet from Gold' story teaches us that most people quit when they're closest to success",
    "R.U. Darby learned from his gold mining failure and applied persistence to insurance sales, selling $1M+ annually",
    "The little girl's 50-cent lesson demonstrates the power of definite purpose and unwavering demand",
    "Success often comes just one step beyond the point where defeat overtakes you"
  ],
  practicalApplications: [
    "Define your definite major purpose with absolute clarity",
    "Cultivate a burning desire so strong you're willing to risk everything",
    "When facing obstacles, remember you may be just 'three feet from gold'",
    "View temporary defeats as stepping stones, not stopping points",
    "Develop 'stickability' - keep going when others say 'no'",
    "Recognize that opportunities often come disguised as problems"
  ]
};

// Chapter 1: Practical Tools
export const chapter1Tools: PracticalTool[] = [
  {
    id: "ch1-wants-workspace",
    chapterId: "ch1",
    title: "My Wants Workspace",
    description: "Define and work on your crystal-clear WANTS daily with specialized tools including action tracking, AI pep-talks, visualization timer, voice affirmations, milestones, and more",
    type: "card-workspace",
    icon: "briefcase",
    color: "hsl(200, 80%, 50%)",
    storage: {
      storageKey: "ch1_wants_workspace"
    },
    config: {
      cardConfig: {
        hasPhoto: false,
        hasReminderTime: true,
        placeholder: "What do you want to achieve today?",
        maxCards: 5
      },
      workspaceFeatures: {
        aiCoach: true,
        streakTracking: true,
        milestones: [1, 7, 30]
      },
      aiConfig: {
        systemPrompt: "You are an AI coach helping the user define and track their wants and goals. Provide encouragement and guidance.",
        contextKeys: ["user_wants", "daily_progress"]
      },
      visualizations: [
        { type: "streak", showProgress: true, colorScheme: "blue" },
        { type: "list" }
      ],
      customActions: [
        {
          id: "log-action",
          label: "Log Action",
          icon: "check-circle",
          interactionType: "button",
          behavior: { type: "log-entry", config: { logType: "action_item" } }
        },
        {
          id: "get-ai-pep",
          label: "AI Pep Talk",
          icon: "message-square",
          interactionType: "long-press",
          behavior: { type: "ai-response", config: { prompt: "Give me some motivation!" } }
        }
      ]
    }
  },
  {
    id: "ch1-opportunity-detector",
    chapterId: "ch1",
    title: "Opportunity Detector",
    description: "Reframe setbacks and challenges as opportunities for growth",
    type: "log-tracker",
    icon: "lightbulb",
    color: "hsl(45, 90%, 50%)",
    storage: {
      storageKey: "ch1_opportunity_detector",
      tables: ["reframes"]
    },
    config: {
      entryType: "text",
      promptText: "Describe a setback or challenge you faced:",
      hasAIReframing: true,
      aiConfig: {
        systemPrompt: "You are an AI reframer. Help the user see setbacks as opportunities. Ask clarifying questions and suggest positive re-interpretations.",
        contextKeys: ["user_challenge", "reframing_guidance"]
      },
      visualization: { type: "list", colorScheme: "yellow" },
      beforeAfterView: true
    }
  },
  {
    id: "ch1-barnes-simulator",
    chapterId: "ch1",
    title: "Barnes Simulator",
    description: "Learn from stories of persistence and success, like Barnes' journey with Edison",
    type: "story-explorer",
    icon: "book-open",
    color: "hsl(120, 70%, 40%)",
    config: {
      stories: [
        {
          id: "barnes-edison",
          title: "Barnes and Edison: The Partnership",
          frontContent: "Edwin Barnes had a burning desire to partner with Thomas Edison. Despite lacking resources, he persisted, eventually securing a deal and distributing Edison's phonographs.",
          backContent: "Barnes' story exemplifies definiteness of purpose, burning desire, and unwavering persistence. He didn't just wish for success; he actively pursued it, overcoming numerous obstacles.",
          reflectionPrompt: "What is your 'Edison' - your ultimate partnership or goal?",
          image: "https://example.com/images/barnes_edison.jpg"
        },
        {
          id: "three-feet-gold",
          title: "Three Feet from Gold",
          frontContent: "A gold prospector gave up when he was just three feet from a massive vein of gold. The lesson: persistence often pays off just beyond the point of apparent failure.",
          backContent: "This parable highlights the critical importance of persistence. Most people quit when success is within reach, mistaking temporary defeat for permanent failure.",
          reflectionPrompt: "When have you quit just before a breakthrough?",
          image: "https://example.com/images/three_feet_gold.jpg"
        }
      ],
      hasBookmarking: true,
      hasReflection: true,
      layout: "carousel"
    }
  },
  {
    id: "ch1-persistence-power",
    chapterId: "ch1",
    title: "Persistence Power Tracker",
    description: "Track daily persistence and build unbreakable habits",
    type: "progress-tracker",
    icon: "Flame",
    color: "hsl(25, 95%, 53%)",
    config: {
      checkInPrompt: "Did you persist in pursuing your definite purpose today?",
      frequency: "daily",
      visualizations: [
        { type: "streak", showProgress: true },
        { type: "calendar", colorScheme: "orange" }
      ],
      milestones: [7, 14, 30, 60, 90, 180, 365],
      hasRecovery: true,
      recoveryDays: 2,
      encouragementMessages: [
        "You may be three feet from gold - keep going! 🔥",
        "Barnes never gave up on Edison. You won't give up either! 💪",
        "Every 'no' gets you closer to 'yes' - persist! ⭐",
        "Your burning desire will carry you through! 🌟"
      ],
      perfectWeekBonus: true,
      comebackReward: true,
      compareWithPast: true
    },
    storage: {
      storageKey: "ch1_persistence_tracker",
      tables: ["toolResponses"]
    }
  }
];

// Storage structure for tool responses
export interface ToolResponseData {
  chapterId: string;
  toolId: string;
  responses: Record<string, string | boolean>;
  lastUpdated: number;
}

// Storage structure for AI conversations
export interface ConversationMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  source?: "book" | "external";
  timestamp: number;
}

export interface ChapterConversation {
  chapterId: string;
  messages: ConversationMessage[];
  createdAt: number;
  updatedAt: number;
}

// Chapter 2: Desire - Key Insights
export const chapter2Insights: KeyInsight = {
  id: "ch2-insights",
  chapterId: "ch2",
  title: "Desire: The Starting Point of All Achievement",
  summary: "Burning desire, when combined with definite plans and unwavering persistence, transforms vague wishes into concrete reality. This chapter reveals the Six Steps to Riches and demonstrates how Barnes' burning desire led him to partnership with Edison.",
  principles: [
    "Wishing will not bring riches - only burning desire that becomes an obsession",
    "Every person who wins must be willing to burn their ships and cut all sources of retreat",
    "The Six Steps method transmutes desire into its financial equivalent",
    "Dreams are the seedlings of reality when backed by action",
    "Desire can outwit any obstacle when it's strong enough",
    "You must see riches in your imagination before seeing them in reality"
  ],
  keyTakeaways: [
    "Barnes' desire wasn't a hope or wish - it was a keen, pulsating DESIRE that transcended everything else",
    "The Six Steps: (1) Fix exact amount, (2) Decide what you'll give, (3) Set deadline, (4) Create plan, (5) Write it down, (6) Read it daily with belief",
    "Read your written statement aloud twice daily - morning and night - seeing and feeling yourself already in possession",
    "Every great achievement was first a dream: Columbus' voyage, Edison's lamp, Ford's automobile",
    "Hill's deaf son learned to hear through his father's burning desire and refusal to accept limitation",
    "Only those who become 'money conscious' - who see themselves already wealthy - accumulate great riches"
  ],
  practicalApplications: [
    "Transform vague wishes into definite desires using the Six Steps method",
    "Burn your ships - eliminate all backup plans and escape routes",
    "Become money conscious by visualizing wealth as already yours",
    "Plant your desire so deep it becomes an obsession, not just a hope",
    "Act on your dreams immediately - practical dreamers don't quit",
    "Use desire to overcome any obstacle or limitation"
  ]
};

// Chapter 2: Practical Tools
export const chapter2Tools: PracticalTool[] = [
  {
    id: "ch2-tool1",
    chapterId: "ch2",
    title: "Six Steps to Riches Worksheet",
    description: "Transform vague wishes into definite desire using Hill's exact method",
    type: "worksheet",
    content: {
      instructions: "Complete all six steps with absolute definiteness. Be specific - vague desires produce vague results.",
      worksheetFields: [
        {
          id: "exactAmount",
          label: "Step 1: The EXACT amount of money I desire",
          placeholder: "Be specific - not 'a lot' but the precise amount",
          type: "text"
        },
        {
          id: "whatWillGive",
          label: "Step 2: What I will give in return for this money",
          placeholder: "Time, effort, skills, service - there's no something for nothing",
          type: "textarea"
        },
        {
          id: "deadline",
          label: "Step 3: The definite date by which I will possess it",
          placeholder: "Set a specific deadline",
          type: "date"
        },
        {
          id: "definitePlan",
          label: "Step 4: My definite plan to acquire it (begin at once!)",
          placeholder: "Your specific action steps - start immediately",
          type: "textarea"
        },
        {
          id: "writtenStatement",
          label: "Step 5: My complete written statement combining all above",
          placeholder: "Write it out in full, clear sentences",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch2-tool2",
    chapterId: "ch2",
    title: "Burn Your Ships Commitment",
    description: "Eliminate escape routes and commit fully to your goal",
    type: "journal",
    content: {
      instructions: "Barnes burned all bridges behind him and staked his entire future. No retreat, only victory. Make your no-retreat commitment now.",
      questions: [
        {
          id: "mainGoal",
          question: "What is the ONE thing you are determined to have?",
          placeholder: "Your burning desire - the thing you will stake everything on",
          type: "textarea"
        },
        {
          id: "escapeRoutes",
          question: "List any 'backup plans' or excuses you're holding onto:",
          placeholder: "What safety nets are you clinging to? Time to burn them.",
          type: "textarea"
        },
        {
          id: "commitment",
          question: "Write your no-retreat commitment (I will... or perish!):",
          placeholder: "Make it powerful - you're burning your ships right now",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch2-tool3",
    chapterId: "ch2",
    title: "Desire Intensity Tracker",
    description: "Monitor and intensify your desire from mere wish to burning obsession",
    type: "exercise",
    content: {
      instructions: "Rate your desire intensity daily. Track your evolution from WISH → OBSESSION. Barnes' desire was not a hope - it was a keen, pulsating DESIRE that transcended everything.",
      questions: [
        {
          id: "desireLevel",
          question: "Rate today's desire intensity (1-10):",
          placeholder: "1-3=Mere wish, 4-6=Hope/interest, 7-8=Strong desire, 9-10=BURNING OBSESSION",
          type: "number"
        },
        {
          id: "evidence",
          question: "What action proves your desire level today?",
          placeholder: "What did you DO that demonstrates how much you want this?",
          type: "textarea"
        },
        {
          id: "visualization",
          question: "Did you SEE yourself in possession today?",
          placeholder: "Did you visualize having it as already yours?",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch2-tool4",
    chapterId: "ch2",
    title: "Practical Dreamer Journal",
    description: "Record your dreams and the definite plans to make them real",
    type: "journal",
    content: {
      instructions: "Every great leader was a dreamer. Columbus, Edison, Ford, the Wright Brothers - all dreamed and put dreams into action. DREAMS ARE THE SEEDLINGS OF REALITY.",
      questions: [
        {
          id: "definiteDream",
          question: "What is your definite dream?",
          placeholder: "What do you dream of achieving or becoming?",
          type: "textarea"
        },
        {
          id: "whyPossible",
          question: "Why do you BELIEVE this dream is possible?",
          placeholder: "What makes you certain you can achieve this?",
          type: "textarea"
        },
        {
          id: "firstAction",
          question: "What's the FIRST step, no matter how small?",
          placeholder: "Ford didn't wait - what's your immediate first action?",
          type: "text"
        },
        {
          id: "obstaclesFaced",
          question: "What temporary defeat did you face?",
          placeholder: "Edison faced 10,000 failures - what's yours?",
          type: "textarea"
        }
      ]
    }
  }
];

// Chapter 3: Faith - Key Insights
export const chapter3Insights: KeyInsight = {
  id: "ch3-insights",
  chapterId: "ch3",
  title: "Faith: Visualization and Belief in Attainment of Desire",
  summary: "Faith is a state of mind that can be induced through repeated affirmations to the subconscious. It gives life and power to thoughts, transforms them into spiritual equivalent, and is the only known antidote for failure.",
  principles: [
    "Faith is induced, not inherited - created through autosuggestion and repeated instructions to the subconscious",
    "The Self-Confidence Formula provides five specific steps to develop unshakeable faith",
    "Thoughts mixed with emotion become magnetic forces that attract similar vibrations",
    "Gandhi wielded more power than any army through faith alone - uniting 200 million minds",
    "Victory goes to those who believe they can win - thoughts determine reality",
    "Faith is the eternal elixir giving life, power, and action to thought"
  ],
  keyTakeaways: [
    "FAITH is a state of mind which may be induced by affirmation or repeated instructions to the subconscious mind",
    "The Self-Confidence Formula must be signed, memorized, and repeated aloud daily with full faith",
    "Thoughts mixed with emotion constitute a 'magnetic' force attracting similar thoughts from the ether",
    "Gandhi accomplished what the strongest military could not - influencing 200 million minds to move in unison through faith",
    "Life's battles go to the man WHO THINKS HE CAN - your thoughts determine your reality",
    "Faith is the only known antidote for failure and the eternal elixir of thought power"
  ],
  practicalApplications: [
    "Use the Self-Confidence Formula daily to program your subconscious with faith",
    "Mix all thoughts with positive emotions to make them magnetic",
    "Close your mind tightly against all negative influences",
    "Develop faith through repetition of affirmations with absolute belief",
    "Remember that faith and fear cannot coexist - one must dominate",
    "Apply Gandhi's principle: faith can move millions when properly directed"
  ]
};

// Chapter 3: Practical Tools
export const chapter3Tools: PracticalTool[] = [
  {
    id: "ch3-tool1",
    chapterId: "ch3",
    title: "Self-Confidence Formula Builder",
    description: "Program your subconscious with Hill's exact 5-point formula for faith",
    type: "worksheet",
    content: {
      instructions: "Hill's Self-Confidence Formula - Customize and commit to memory. Sign your name and repeat aloud daily with full FAITH.",
      worksheetFields: [
        {
          id: "definitePurpose",
          label: "Point 1: My definite purpose in life is:",
          placeholder: "What I have the ability to achieve and will persistently pursue",
          type: "textarea"
        },
        {
          id: "mentalPicture",
          label: "Point 2: The person I intend to become (describe in detail):",
          placeholder: "I will concentrate 30 min daily on this mental picture",
          type: "textarea"
        },
        {
          id: "chiefAim",
          label: "Point 4: My DEFINITE CHIEF AIM (written clearly):",
          placeholder: "I will never stop trying until I have sufficient self-confidence for its attainment",
          type: "textarea"
        },
        {
          id: "signature",
          label: "Sign your name to this formula:",
          placeholder: "Your signature makes this a binding commitment",
          type: "text"
        }
      ]
    }
  },
  {
    id: "ch3-tool2",
    chapterId: "ch3",
    title: "Faith or Fear Tracker",
    description: "Monitor which thoughts dominate your mind - positive (faith) or negative (fear)",
    type: "exercise",
    content: {
      instructions: "Your subconscious will translate into reality a thought driven by FEAR just as readily as one driven by FAITH. What are you feeding it?",
      questions: [
        {
          id: "thoughtType",
          question: "What's dominating your mind right now? (Faith/Courage/Belief OR Fear/Doubt/Worry)",
          placeholder: "Be honest - which force is stronger?",
          type: "text"
        },
        {
          id: "thoughtContent",
          question: "Describe the thought:",
          placeholder: "What specifically are you thinking about?",
          type: "textarea"
        },
        {
          id: "emotionalIntensity",
          question: "How strong is this emotion? (1-10)",
          placeholder: "Rate the intensity of this faith or fear",
          type: "number"
        }
      ]
    }
  },
  {
    id: "ch3-tool3",
    chapterId: "ch3",
    title: "Think You Can Affirmations",
    description: "Create personalized affirmations based on the 'Think You Can' principle",
    type: "journal",
    content: {
      instructions: "If you think you are beaten, you are. Success begins with a fellow's will - it's all in the state of mind. The man who wins is the man WHO THINKS HE CAN!",
      questions: [
        {
          id: "currentChallenge",
          question: "What challenge are you facing?",
          placeholder: "What obstacle or goal lies before you?",
          type: "textarea"
        },
        {
          id: "defeatingThought",
          question: "What negative thought tries to beat you?",
          placeholder: "What limiting belief holds you back?",
          type: "textarea"
        },
        {
          id: "winningThought",
          question: "Transform it: 'I THINK I CAN...'",
          placeholder: "Complete this powerful affirmation",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch3-tool4",
    chapterId: "ch3",
    title: "Magnetized Thought Planter",
    description: "Plant emotionalized thoughts that will multiply like seeds",
    type: "worksheet",
    content: {
      instructions: "A thought magnetized with emotion may be compared to a seed which, when planted in fertile soil, germinates, grows, and multiplies itself over and over again.",
      worksheetFields: [
        {
          id: "seedThought",
          label: "What definite desire/goal do you want to plant?",
          placeholder: "This is your seed thought",
          type: "textarea"
        },
        {
          id: "emotionMix",
          label: "Which emotions will you mix with this thought?",
          placeholder: "FAITH, LOVE, DESIRE, ENTHUSIASM (avoid fear, doubt, worry)",
          type: "text"
        },
        {
          id: "visualization",
          label: "Close your eyes. SEE this thought already real. What do you see, feel, experience?",
          placeholder: "Engage all senses - make it vivid and real",
          type: "textarea"
        },
        {
          id: "dailyRepetition",
          label: "How will you water this seed daily?",
          placeholder: "Example: I will repeat this thought with emotion every morning/night",
          type: "text"
        }
      ]
    }
  }
];

// Chapter 4: Auto-Suggestion - Key Insights
export const chapter4Insights: KeyInsight = {
  id: "ch4-insights",
  chapterId: "ch4",
  title: "Auto-Suggestion: The Medium for Influencing the Subconscious Mind",
  summary: "Auto-suggestion is the self-administered stimulation that reaches your subconscious mind through your thoughts. It is the agency of control through which you may voluntarily feed your subconscious mind creative thoughts, or by neglect, permit destructive thoughts to enter.",
  principles: [
    "You have absolute control over what reaches your subconscious mind through your five senses",
    "Words without emotion produce zero results - feeling is everything",
    "The subconscious mind resembles a garden - plant seeds or weeds will grow",
    "Visualization ritual: see it, feel it, already yours - twice daily with faith",
    "Make your subconscious believe the money is already awaiting your claim",
    "Follow ALL instructions with persistence and faith or expect nothing"
  ],
  keyTakeaways: [
    "Auto-suggestion is the ONLY way to voluntarily influence your subconscious mind",
    "Mere reading of words means NOTHING unless mixed with emotion or feeling",
    "Your subconscious is like a fertile garden - if you don't plant desirable seeds, weeds (negative thoughts) will grow abundantly",
    "Close your eyes, see the exact amount of money, feel yourself in possession - repeat twice daily",
    "Play a legitimate 'trick' on your subconscious by making it believe the money is already yours",
    "If you follow some instructions but neglect others, you WILL fail - follow ALL with persistence"
  ],
  practicalApplications: [
    "Read your money statement aloud twice daily with intense emotion",
    "Visualize your goals with all senses engaged until you SEE the physical appearance",
    "Consciously guard what enters your subconscious through your five senses",
    "Mix every auto-suggestion with burning faith and emotion",
    "When plans 'flash' from your subconscious, act on them immediately",
    "Make your subconscious your partner by communicating desires with belief"
  ]
};

// Chapter 4: Practical Tools
export const chapter4Tools: PracticalTool[] = [
  {
    id: "ch4-tool1",
    chapterId: "ch4",
    title: "Money Visualization Ritual",
    description: "Follow Hill's exact visualization method to program your subconscious for wealth",
    type: "worksheet",
    content: {
      instructions: "Hill's Exact Auto-Suggestion Method for Money Consciousness. Read your statement ALOUD twice daily (morning and night) while visualizing the money as already in your possession.",
      worksheetFields: [
        {
          id: "exactAmount",
          label: "The EXACT amount of money you will accumulate:",
          placeholder: "Be specific - the precise dollar amount",
          type: "text"
        },
        {
          id: "deadline",
          label: "By what date will you possess this money?",
          placeholder: "Set a definite deadline",
          type: "date"
        },
        {
          id: "serviceGiven",
          label: "What service/product will you deliver in return?",
          placeholder: "The most efficient service you're capable of rendering",
          type: "textarea"
        },
        {
          id: "dailyRitualCompleted",
          label: "Did you complete your morning AND night ritual today with EMOTION?",
          placeholder: "Track your daily commitment",
          type: "text"
        }
      ]
    }
  },
  {
    id: "ch4-tool2",
    chapterId: "ch4",
    title: "Subconscious Garden Planner",
    description: "Consciously choose what seeds (thoughts) you plant in your subconscious garden",
    type: "journal",
    content: {
      instructions: "Your subconscious is a fertile garden. What will you plant today? Weeds (negative thoughts) grow in abundance if you don't plant desirable seeds!",
      questions: [
        {
          id: "seedsPlanted",
          question: "What success thought did you plant today?",
          placeholder: "What positive auto-suggestion did you repeat with emotion?",
          type: "textarea"
        },
        {
          id: "repetitions",
          question: "How many times did you repeat it with emotion?",
          placeholder: "Repetition impresses it on the subconscious",
          type: "number"
        },
        {
          id: "weedsPulled",
          question: "What negative thought tried to enter? How did you reject it?",
          placeholder: "Your conscious mind is the outer-guard - use it!",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch4-tool3",
    chapterId: "ch4",
    title: "Emotion Amplifier",
    description: "Track and increase emotional intensity when delivering auto-suggestions",
    type: "exercise",
    content: {
      instructions: "If you repeat a million times without mixing emotion and FAITH with your words, you will experience no desirable results. Your subconscious only acts on emotionalized thoughts.",
      questions: [
        {
          id: "emotionIntensity",
          question: "Rate the emotional intensity of your auto-suggestion (1-10):",
          placeholder: "1-3=Lifeless, 4-6=Some feeling, 7-8=Strong emotion, 9-10=Burning faith",
          type: "number"
        },
        {
          id: "howItFelt",
          question: "How did it feel when you said it aloud?",
          placeholder: "Did you FEEL it in your body? Was there conviction?",
          type: "textarea"
        },
        {
          id: "amplifyTechnique",
          question: "If intensity was low, what technique will you use to amplify it?",
          placeholder: "Speak louder, stand up, use your body, recall absolute certainty",
          type: "text"
        }
      ]
    }
  },
  {
    id: "ch4-tool4",
    chapterId: "ch4",
    title: "Inspiration Receiver",
    description: "Stay alert for and capture plans that 'flash' from your subconscious",
    type: "journal",
    content: {
      instructions: "When the plans appear, they will probably 'flash' into your mind through the sixth sense, in the form of an 'inspiration.' Treat it with respect, and act upon it as soon as you receive it.",
      questions: [
        {
          id: "flashReceived",
          question: "Did you receive a sudden idea/plan/inspiration today?",
          placeholder: "Describe the flash of inspiration",
          type: "textarea"
        },
        {
          id: "whereWhen",
          question: "Where were you / what were you doing when it came?",
          placeholder: "Understanding conditions helps you receive more",
          type: "text"
        },
        {
          id: "firstAction",
          question: "What is the FIRST action you'll take on this plan?",
          placeholder: "Failure to act on inspiration will be FATAL to your success!",
          type: "text"
        }
      ]
    }
  }
];

// Chapter 5: Specialized Knowledge - Key Insights
export const chapter5Insights: KeyInsight = {
  id: "ch5-insights",
  chapterId: "ch5",
  title: "Specialized Knowledge: Personal Experiences or Observations",
  summary: "Knowledge is only potential power. It becomes power only when organized into definite plans of action. Ford, Carnegie, and Edison succeeded not because they knew everything, but because they knew where to get knowledge when needed.",
  principles: [
    "Knowledge alone is worthless - it must be organized into definite action plans",
    "Ford's wisdom: know where to find knowledge, not clutter your mind with it",
    "You don't need to know everything - use Master Mind groups to access specialized knowledge",
    "Those who stop studying after school are doomed to mediocrity",
    "Market your knowledge powerfully through creative presentation",
    "Adversity often births the greatest opportunities when combined with specialized knowledge"
  ],
  keyTakeaways: [
    "KNOWLEDGE will not attract money unless organized and directed through practical PLANS OF ACTION",
    "Ford: 'Any man is educated who knows where to get knowledge when he needs it, and how to organize that knowledge into definite plans'",
    "Carnegie knew nothing about steel, Ford had little schooling, Edison had 3 months - all used Master Mind groups",
    "The way of success is the way of continuous pursuit of knowledge - school never ends",
    "A woman's 50-page 'plan book' helped her son skip 10 years and start as a junior executive",
    "An unemployed grocery salesman learned bookkeeping, created mobile accounting offices, earned 10x his former boss"
  ],
  practicalApplications: [
    "Identify exactly what specialized knowledge you need for your definite purpose",
    "Build your 'push-button' expert network like Ford - know WHO to ask",
    "Never stop acquiring specialized knowledge related to your major purpose",
    "Create a powerful 'plan book' to market your specialized knowledge",
    "Transform adversity into opportunity through specialized knowledge + imagination",
    "Use all five sources: experience, Master Mind, colleges, libraries, special training"
  ]
};

// Chapter 5: Practical Tools
export const chapter5Tools: PracticalTool[] = [
  {
    id: "ch5-tool1",
    chapterId: "ch5",
    title: "Knowledge Gap Analyzer",
    description: "Identify exactly what specialized knowledge you need for your definite purpose",
    type: "worksheet",
    content: {
      instructions: "Ford, Carnegie, Edison succeeded without 'knowing everything.' Identify WHAT you need to know and WHERE to get it.",
      worksheetFields: [
        {
          id: "majorPurpose",
          label: "What is your definite major purpose/goal?",
          placeholder: "Your primary aim or objective",
          type: "textarea"
        },
        {
          id: "currentKnowledge",
          label: "What specialized knowledge do you ALREADY have?",
          placeholder: "List your current expertise and skills",
          type: "textarea"
        },
        {
          id: "knowledgeNeeded",
          label: "What specialized knowledge do you NEED to achieve your goal?",
          placeholder: "What gaps must you fill?",
          type: "textarea"
        },
        {
          id: "knowledgeSource",
          label: "Where/how will you acquire this knowledge?",
          placeholder: "Experience, Master Mind, colleges, libraries, special training",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch5-tool2",
    chapterId: "ch5",
    title: "Master Mind Knowledge Network",
    description: "Build your personal network of specialists (like Ford's push-buttons)",
    type: "worksheet",
    content: {
      instructions: "Ford's Wisdom: 'Why clutter my mind when I have men around me who can supply any knowledge I require?' Build your push-button expert network.",
      worksheetFields: [
        {
          id: "expertName",
          label: "Expert/Specialist Name:",
          placeholder: "Who is this person?",
          type: "text"
        },
        {
          id: "expertiseArea",
          label: "What specialized knowledge do they possess?",
          placeholder: "Their area of expertise",
          type: "text"
        },
        {
          id: "contactInfo",
          label: "How can you 'push the button' to reach them?",
          placeholder: "Contact information",
          type: "text"
        },
        {
          id: "relationship",
          label: "How strong is your relationship? (1-10)",
          placeholder: "Rate the relationship strength",
          type: "number"
        }
      ]
    }
  },
  {
    id: "ch5-tool3",
    chapterId: "ch5",
    title: "Continuous Learning Tracker",
    description: "Track ongoing specialized knowledge acquisition (prevent mediocrity)",
    type: "journal",
    content: {
      instructions: "The person who stops studying after school is forever hopelessly doomed to mediocrity. Success = continuous pursuit of knowledge.",
      questions: [
        {
          id: "currentlyLearning",
          question: "What are you currently studying/learning?",
          placeholder: "Book, course, skill - what are you actively learning?",
          type: "text"
        },
        {
          id: "purposeConnection",
          question: "How does this connect to your definite major purpose?",
          placeholder: "Why is this knowledge important for your goal?",
          type: "textarea"
        },
        {
          id: "timeCommitment",
          question: "How much time weekly are you investing?",
          placeholder: "Hours per week dedicated to learning",
          type: "text"
        },
        {
          id: "keyLearnings",
          question: "What specialized knowledge did you gain this week?",
          placeholder: "Key insights and lessons learned",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch5-tool4",
    chapterId: "ch5",
    title: "Personal Plan Book Builder",
    description: "Market your specialized knowledge powerfully (the mother's strategy)",
    type: "worksheet",
    content: {
      instructions: "A woman created a 50-page plan book that got her son hired at the first interview at an executive salary, skipping 10 years. DOING A THING WELL NEVER IS TROUBLE!",
      worksheetFields: [
        {
          id: "targetPosition",
          label: "Exactly what position/opportunity do you seek?",
          placeholder: "Be specific about the role or outcome",
          type: "text"
        },
        {
          id: "whyYou",
          label: "Why are YOU the perfect fit for this?",
          placeholder: "Your unique qualifications and value",
          type: "textarea"
        },
        {
          id: "actionPlan",
          label: "Your EXACT plan for excelling in this role:",
          placeholder: "Specific strategies and approaches",
          type: "textarea"
        },
        {
          id: "valueSuggestions",
          label: "6+ suggestions for the employer's benefit:",
          placeholder: "The mother's plan included suggestions the company ACTUALLY USED!",
          type: "textarea"
        }
      ]
    }
  }
];

// Chapter 6: Imagination - Key Insights
export const chapter6Insights: KeyInsight = {
  id: "ch6-insights",
  chapterId: "ch6",
  title: "Imagination: The Workshop of the Mind",
  summary: "Imagination is the workshop where desires are given shape, form, and action. Through synthetic imagination, you rearrange old ideas into new combinations. Through creative imagination, you connect with Infinite Intelligence and receive 'hunches' and inspirations.",
  principles: [
    "Imagination is the workshop where all plans are fashioned and desires take form",
    "Synthetic imagination rearranges old ideas; creative imagination connects to Infinite Intelligence",
    "Asa Candler added IMAGINATION to a $500 kettle formula and created the Coca-Cola empire",
    "Riches come from definite demands based on definite principles, not hard work alone",
    "Dr. Gunsaulus got $1M in 36 hours after making a DEFINITE DECISION",
    "Imagination strengthens with use like a muscle - it can be revived through practice"
  ],
  keyTakeaways: [
    "THE imagination is the workshop wherein desires are given shape, form, and ACTION",
    "Creative imagination is the faculty through which 'hunches' and 'inspirations' are received from Infinite Intelligence",
    "The mysterious ingredient Asa Candler mixed with the secret formula was IMAGINATION - creating billions",
    "Riches come in response to definite demands, based upon definite principles - not from hard work alone",
    "Dr. Gunsaulus needed $1M for 2 years, then made a DEFINITE DECISION - got it in 36 hours from Phillip Armour",
    "Your imaginative faculty may be weak from inaction, but it can be revived and made alert through USE"
  ],
  practicalApplications: [
    "Identify your 'enchanted kettle' - add imagination to existing ideas to create wealth",
    "Make definite decisions with deadlines instead of vague hoping",
    "Exercise your imagination daily to strengthen this creative muscle",
    "Transform nebulous desires into concrete written plans using imagination",
    "Look for the 'missing ingredient' that imagination can add to ordinary things",
    "Announce your decisions publicly to activate the power of commitment"
  ]
};

// Chapter 6: Practical Tools
export const chapter6Tools: PracticalTool[] = [
  {
    id: "ch6-tool1",
    chapterId: "ch6",
    title: "Enchanted Kettle Analyzer",
    description: "Find your 'Coca-Cola' by adding imagination to existing ideas",
    type: "worksheet",
    content: {
      instructions: "Asa Candler bought an old kettle, paddle, and formula for $500. What he REALLY bought was an IDEA. The ingredient he added? IMAGINATION!",
      worksheetFields: [
        {
          id: "existingIdea",
          label: "What 'old kettle' exists in your field?",
          placeholder: "An existing product, service, or concept that seems ordinary",
          type: "textarea"
        },
        {
          id: "currentValue",
          label: "What's its current value/impact?",
          placeholder: "How is it viewed or used now?",
          type: "text"
        },
        {
          id: "imaginationIngredient",
          label: "What could you ADD to this idea with imagination?",
          placeholder: "New presentation? New market? New combination? New application?",
          type: "textarea"
        },
        {
          id: "transformedVision",
          label: "Describe your NEW vision for this idea with imagination added:",
          placeholder: "What could this become?",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch6-tool2",
    chapterId: "ch6",
    title: "36-Hour Miracle Formula",
    description: "Move from vague hoping to DEFINITE DECISION (like Dr. Gunsaulus)",
    type: "journal",
    content: {
      instructions: "Dr. Gunsaulus spent 2 years THINKING about needing $1M. Then he made a DEFINITE DECISION to get it within a WEEK. Result? Phillip Armour gave him $1M in 36 HOURS!",
      questions: [
        {
          id: "vagueDesire",
          question: "What have you been 'vaguely hoping' for?",
          placeholder: "Be honest - what's been just a wish?",
          type: "textarea"
        },
        {
          id: "howLongWishing",
          question: "How long have you been wishing without action?",
          placeholder: "Time spent in vague hoping",
          type: "text"
        },
        {
          id: "definiteDecision",
          question: "EXACTLY what do you want? (Be specific - like '$1 million')",
          placeholder: "Make it definite - no more vagueness",
          type: "text"
        },
        {
          id: "deadline",
          question: "By EXACTLY what date will you have it?",
          placeholder: "Set a specific deadline",
          type: "date"
        },
        {
          id: "announcement",
          question: "How will you ANNOUNCE your definite decision?",
          placeholder: "Gunsaulus called newspapers - how will you declare it?",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch6-tool3",
    chapterId: "ch6",
    title: "Imagination Gym",
    description: "Strengthen your imaginative faculty through daily use",
    type: "exercise",
    content: {
      instructions: "Imagination is like a muscle - it grows stronger with USE! Both synthetic and creative faculties become more alert with practice.",
      questions: [
        {
          id: "exerciseType",
          question: "Today's Imagination Exercise: Combination Creator",
          placeholder: "Take 2 unrelated concepts. Combine them into something new.",
          type: "textarea"
        },
        {
          id: "whatIf",
          question: "The 'What If' Game:",
          placeholder: "What if [common thing] worked completely differently?",
          type: "textarea"
        },
        {
          id: "problemSolver",
          question: "Problem Reimaginer: List 10 wildly different solutions",
          placeholder: "Don't stop at 3 or 5. Get to 10. The last ones are best!",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch6-tool4",
    chapterId: "ch6",
    title: "Desire-to-Plan Transformer",
    description: "Transform nebulous desires into concrete written plans",
    type: "worksheet",
    content: {
      instructions: "DESIRE is nebulous - abstract and worthless until transformed! Imagination gives it FORM. Writing makes it CONCRETE.",
      worksheetFields: [
        {
          id: "nebulousDesire",
          label: "State your desire (it's okay if it's vague right now):",
          placeholder: "Your current nebulous impulse",
          type: "textarea"
        },
        {
          id: "visualization",
          label: "SEE your desire as already real. What does it look like?",
          placeholder: "Use your imagination to visualize it in detail",
          type: "textarea"
        },
        {
          id: "physicalForm",
          label: "What is the PHYSICAL form of this desire?",
          placeholder: "Make it tangible and concrete",
          type: "textarea"
        },
        {
          id: "writtenPlan",
          label: "Write your PLAN for achieving it (step-by-step):",
          placeholder: "The moment you write it, you transform thought into its physical counterpart",
          type: "textarea"
        }
      ]
    }
  }
];

// Chapter 7: Organized Planning - Key Insights
export const chapter7Insights: KeyInsight = {
  id: "ch7-insights",
  chapterId: "ch7",
  title: "Organized Planning: The Crystallization of Desire into Action",
  summary: "Definite plans, organized with persistence and backed by a Master Mind group, transform desire into its physical equivalent. This chapter reveals the QQS formula, 30 major causes of failure, and why leaders succeed where followers fail.",
  principles: [
    "Ally yourself with a Master Mind group - you cannot succeed alone",
    "Plans may fail - when they do, build new ones immediately",
    "The QQS formula: Quality of service + Quantity + right Spirit = success",
    "Leadership requires courage, self-control, fairness, and definiteness of decision",
    "Going the extra mile without expecting immediate return ensures advancement",
    "Every failure carries the seed of an equivalent advantage"
  ],
  keyTakeaways: [
    "Ally yourself with a group who will furnish knowledge and experience for your plan - no person has sufficient to assure success",
    "When your plan fails, immediately replace it with a new one - temporary defeat is not permanent failure",
    "The QQS Rating: The QUALITY of service + the QUANTITY + the right mental SPIRIT = perfection",
    "The 10 Attributes of Leadership: (1) Courage (2) Self-Control (3) Justice (4) Definiteness of Decision (5) Definiteness of Plans (6) Go the Extra Mile (7) Pleasing Personality (8) Sympathy & Understanding (9) Mastery of Detail (10) Responsibility",
    "Render MORE service than paid for - the law of increasing returns guarantees advancement",
    "The 30 Major Causes of Failure include: unfavorable heredity, lack of purpose, lack of ambition, procrastination, negative personality, lack of persistence, and drifting"
  ],
  practicalApplications: [
    "Build new plans immediately when old ones fail - never accept defeat",
    "Form a Master Mind alliance for knowledge and mutual support",
    "Apply the QQS formula to everything you do",
    "Develop all 10 attributes of leadership systematically",
    "Always render more service than you're paid for",
    "Study the 30 causes of failure - eliminate them from your life"
  ]
};

// Chapter 7: Practical Tools
export const chapter7Tools: PracticalTool[] = [
  {
    id: "ch7-tool1",
    chapterId: "ch7",
    title: "QQS Rating Calculator",
    description: "Evaluate your service using Hill's exact QQS formula",
    type: "worksheet",
    content: {
      instructions: "The QQS Rating: QUALITY of service + QUANTITY of service + right mental SPIRIT = perfection of service. Rate yourself honestly.",
      worksheetFields: [
        {
          id: "qualityRating",
          label: "QUALITY: Rate the excellence of your work (1-10)",
          placeholder: "How excellent is the work you deliver?",
          type: "number"
        },
        {
          id: "quantityRating",
          label: "QUANTITY: Rate the volume of your output (1-10)",
          placeholder: "How much work do you consistently deliver?",
          type: "number"
        },
        {
          id: "spiritRating",
          label: "SPIRIT: Rate your mental attitude and cooperation (1-10)",
          placeholder: "How positive, helpful, and willing are you?",
          type: "number"
        },
        {
          id: "improvementPlan",
          label: "What will you improve to reach QQS perfection?",
          placeholder: "Specific actions to improve quality, quantity, or spirit",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch7-tool2",
    chapterId: "ch7",
    title: "30 Causes of Failure Eliminator",
    description: "Identify and eliminate the major causes of failure from your life",
    type: "checklist",
    content: {
      instructions: "Check each cause of failure that applies to you. Be brutally honest - these are the enemies of success that MUST be eliminated.",
      checklistItems: [
        {
          id: "unfavorableHeredity",
          text: "Unfavorable hereditary background (lack of brain power - can't be overcome)",
          checked: false
        },
        {
          id: "lackPurpose",
          text: "Lack of a well-defined purpose in life",
          checked: false
        },
        {
          id: "lackAmbition",
          text: "Lack of ambition to aim above mediocrity",
          checked: false
        },
        {
          id: "lackEducation",
          text: "Insufficient education (can be overcome through specialized knowledge)",
          checked: false
        },
        {
          id: "lackSelfDiscipline",
          text: "Lack of self-discipline (from negative emotions)",
          checked: false
        },
        {
          id: "illHealth",
          text: "Ill health (often due to wrong thinking, improper diet, lack of exercise)",
          checked: false
        },
        {
          id: "procrastination",
          text: "Procrastination (waiting for the 'right time' - never comes)",
          checked: false
        },
        {
          id: "lackPersistence",
          text: "Lack of persistence (giving up at first sign of defeat)",
          checked: false
        },
        {
          id: "negativePersonality",
          text: "Negative personality (repels people)",
          checked: false
        },
        {
          id: "lackControlledSex",
          text: "Lack of controlled sex urge (dissipating energies)",
          checked: false
        },
        {
          id: "uncontrolledDesire",
          text: "Uncontrolled desire for 'something for nothing'",
          checked: false
        },
        {
          id: "lackDecision",
          text: "Lack of a well-defined power of decision",
          checked: false
        },
        {
          id: "wrongSelection",
          text: "Wrong selection of a mate in marriage",
          checked: false
        },
        {
          id: "overCaution",
          text: "Over-caution (as destructive as under-caution)",
          checked: false
        },
        {
          id: "drifting",
          text: "The habit of drifting (following line of least resistance)",
          checked: false
        }
      ]
    }
  },
  {
    id: "ch7-tool3",
    chapterId: "ch7",
    title: "Leadership Attributes Builder",
    description: "Develop the 10 essential attributes of leadership",
    type: "worksheet",
    content: {
      instructions: "The 10 Major Attributes of Leadership. Rate yourself (1-10) on each, then create your development plan.",
      worksheetFields: [
        {
          id: "courageRating",
          label: "1. UNWAVERING COURAGE (based on self-knowledge)",
          placeholder: "Rate 1-10, then describe how you'll strengthen this",
          type: "textarea"
        },
        {
          id: "selfControlRating",
          label: "2. SELF-CONTROL (you who cannot control yourself cannot control others)",
          placeholder: "Rate 1-10, then describe how you'll strengthen this",
          type: "textarea"
        },
        {
          id: "justiceRating",
          label: "3. A KEEN SENSE OF JUSTICE (fairness builds confidence)",
          placeholder: "Rate 1-10, then describe how you'll strengthen this",
          type: "textarea"
        },
        {
          id: "decisionRating",
          label: "4. DEFINITENESS OF DECISION (decide promptly, change slowly)",
          placeholder: "Rate 1-10, then describe how you'll strengthen this",
          type: "textarea"
        },
        {
          id: "plansRating",
          label: "5. DEFINITENESS OF PLANS (work from definite plans)",
          placeholder: "Rate 1-10, then describe how you'll strengthen this",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch7-tool4",
    chapterId: "ch7",
    title: "Extra Mile Tracker",
    description: "Track service rendered beyond what you're paid for",
    type: "journal",
    content: {
      instructions: "The habit of doing MORE than paid for ensures advancement. Track your extra mile service - the Law of Increasing Returns guarantees results.",
      questions: [
        {
          id: "whatPaidFor",
          question: "What service are you being paid to deliver?",
          placeholder: "Your basic job description or agreed service",
          type: "text"
        },
        {
          id: "extraMileService",
          question: "What EXTRA service did you render today?",
          placeholder: "What did you do beyond what's expected or paid for?",
          type: "textarea"
        },
        {
          id: "spiritOfService",
          question: "In what spirit was the extra service rendered?",
          placeholder: "Was it cheerful, willing, and positive? Or grudging?",
          type: "text"
        },
        {
          id: "accumulatedValue",
          question: "How is this extra service accumulating for your future?",
          placeholder: "What opportunities, skills, or relationships are building?",
          type: "textarea"
        }
      ]
    }
  }
];

// Chapter 8: Decision - Key Insights
export const chapter8Insights: KeyInsight = {
  id: "ch8-insights",
  chapterId: "ch8",
  title: "Decision: The Mastery of Procrastination",
  summary: "Those who reach decisions promptly and change them slowly (if at all) know what they want and generally get it. Analysis of 25,000 failures showed lack of decision was near the top of the list. The 56 signers of the Declaration knew the power of definite decision.",
  principles: [
    "Successful people decide promptly and change decisions slowly if at all",
    "Procrastination is the common enemy - lack of decision near top of 30 failure causes",
    "The 56 signers of the Declaration made a decision that guaranteed liberty or death",
    "Tell the world what you intend to do but SHOW it first through action",
    "Opinions are the cheapest commodities - everyone has a flock ready to give them",
    "Keep your own counsel - take no one into your confidence except Master Mind members"
  ],
  keyTakeaways: [
    "Analysis of 25,000+ failures: procrastination and lack of decision near the top of 30 major causes",
    "People who reach decisions PROMPTLY and definitely KNOW what they want, and generally GET IT",
    "The 56 signers of the Declaration made a DECISION - guaranteed liberty or death - they decided for ALL",
    "TELL THE WORLD WHAT YOU INTEND TO DO, BUT FIRST SHOW IT - deeds, not words count",
    "Opinions are the cheapest commodities on earth - everyone has a flock ready to give them to anyone",
    "Keep your own counsel - take no one into complete confidence EXCEPT members of your Master Mind group"
  ],
  practicalApplications: [
    "Make decisions promptly - procrastination is the enemy",
    "Change decisions slowly or not at all once made",
    "Close your ears to opinions of others except Master Mind allies",
    "Show your decisions through action, not endless talking",
    "Study how the 56 signers risked everything on one definite decision",
    "Keep your plans confidential except with trusted Master Mind members"
  ]
};

// Chapter 8: Practical Tools
export const chapter8Tools: PracticalTool[] = [
  {
    id: "ch8-tool1",
    chapterId: "ch8",
    title: "Decision Speed Tracker",
    description: "Monitor how quickly you make decisions vs how often you change them",
    type: "exercise",
    content: {
      instructions: "Winners reach decisions PROMPTLY and change them SLOWLY. Track your decision-making pattern - are you decisive or procrastinating?",
      questions: [
        {
          id: "decisionMade",
          question: "What decision did you face today?",
          placeholder: "Describe the choice or decision point",
          type: "textarea"
        },
        {
          id: "timeToDecide",
          question: "How long did it take you to decide?",
          placeholder: "Immediately? Hours? Days? Still undecided?",
          type: "text"
        },
        {
          id: "changedMind",
          question: "Did you change this decision? If so, how many times?",
          placeholder: "Track decision changes - this reveals character weakness",
          type: "text"
        },
        {
          id: "procrastinationCost",
          question: "What did procrastination cost you (if you delayed)?",
          placeholder: "Opportunities lost, momentum killed, clarity diminished?",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch8-tool2",
    chapterId: "ch8",
    title: "Declaration Decision Maker",
    description: "Make your own 'Declaration' decision - one that changes everything",
    type: "worksheet",
    content: {
      instructions: "The 56 signers knew their decision meant LIBERTY or DEATH. No halfway measures. What decision will you declare that changes everything for you?",
      worksheetFields: [
        {
          id: "declaration",
          label: "MY DECLARATION (What I DECIDE, no matter the cost):",
          placeholder: "State your definite, irrevocable decision",
          type: "textarea"
        },
        {
          id: "priceWilling",
          label: "The price I'm willing to pay for this decision:",
          placeholder: "The 56 risked their lives, fortunes, sacred honor - what will you risk?",
          type: "textarea"
        },
        {
          id: "noRetreat",
          label: "Why there is NO turning back from this decision:",
          placeholder: "Make it as final as the Declaration of Independence",
          type: "textarea"
        },
        {
          id: "firstAction",
          label: "FIRST ACTION I'll take to SHOW (not just tell) this decision:",
          placeholder: "Deeds, not words - what will you DO?",
          type: "text"
        }
      ]
    }
  },
  {
    id: "ch8-tool3",
    chapterId: "ch8",
    title: "Opinion Guard Log",
    description: "Track and reject unwanted opinions from dream killers",
    type: "journal",
    content: {
      instructions: "Opinions are the CHEAPEST commodities - everyone has a flock ready to ram down your throat. CLOSE YOUR EARS to all except your Master Mind.",
      questions: [
        {
          id: "opinionReceived",
          question: "What unwanted opinion or advice did someone try to give you?",
          placeholder: "What did they say you should/shouldn't do?",
          type: "textarea"
        },
        {
          id: "source",
          question: "Who gave this opinion? (Master Mind member or outsider?)",
          placeholder: "Consider the source - are they qualified?",
          type: "text"
        },
        {
          id: "howRejected",
          question: "How did you keep your own counsel and reject it?",
          placeholder: "Did you politely ignore? Firmly refuse? How?",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch8-tool4",
    chapterId: "ch8",
    title: "Show Don't Tell Planner",
    description: "Convert talk into action - show the world through deeds",
    type: "worksheet",
    content: {
      instructions: "TELL THE WORLD WHAT YOU INTEND TO DO, BUT FIRST SHOW IT. Deeds and not words are what count. Stop talking, start doing.",
      worksheetFields: [
        {
          id: "whatYouSay",
          label: "What have you been SAYING you'll do?",
          placeholder: "What goals/plans do you keep talking about?",
          type: "textarea"
        },
        {
          id: "actionProof",
          label: "What ACTION will PROVE your decision?",
          placeholder: "What will you DO to show (not tell) your intent?",
          type: "textarea"
        },
        {
          id: "talkingEnds",
          label: "When does the talking STOP and action BEGIN?",
          placeholder: "Set the exact moment you transition from words to deeds",
          type: "date"
        }
      ]
    }
  }
];

// Chapter 9: Persistence - Key Insights
export const chapter9Insights: KeyInsight = {
  id: "ch9-insights",
  chapterId: "ch9",
  title: "Persistence: The Sustained Effort Necessary to Induce Faith",
  summary: "Persistence is to character what carbon is to steel. Weak desires bring weak results. Fannie Hurst endured 36 rejections before her first story sold. Persistence grows from definiteness of purpose, desire, self-reliance, plans, and Master Mind support.",
  principles: [
    "Persistence is the direct result of habit - the mind absorbs daily experiences",
    "Weak desire brings weak results just as small fire makes small heat",
    "Fannie Hurst's persistence: 4 years, 36 rejections, then extraordinary success",
    "Fear of criticism is more deadly than poverty - it destroys initiative",
    "The 8 Symptoms of Lack of Persistence reveal where you're weak",
    "Develop persistence through the 4-step process combined with Master Mind power"
  ],
  keyTakeaways: [
    "PERSISTENCE is an essential factor in transmuting DESIRE into its monetary equivalent",
    "WEAK DESIRE brings WEAK RESULTS, just as a small amount of fire makes a small amount of heat",
    "Fannie Hurst experienced FOUR YEARS of continuous rejection - 36 manuscripts before first acceptance",
    "Fear of criticism robs man of initiative, destroys imagination, limits individuality - more fatal than poverty",
    "8 Symptoms of Lack of Persistence: (1) Failure to define desires (2) Procrastination (3) Lack of interest in knowledge (4) Indecision (5) Alibis (6) Self-satisfaction (7) Indifference (8) Blaming others",
    "Build Persistence: (1) Definite purpose backed by desire (2) Definite plans expressed in action (3) Mind closed to negative influences (4) Friendly encouragement from Master Mind"
  ],
  practicalApplications: [
    "Intensify your desire - weak desire produces weak persistence",
    "Use the 4-step process to develop persistence systematically",
    "Identify and eliminate the 8 symptoms of lack of persistence",
    "Build a Master Mind group for friendly encouragement",
    "Study Fannie Hurst's story when facing rejection",
    "Close your mind tightly against all discouraging influences"
  ]
};

// Chapter 9: Practical Tools
export const chapter9Tools: PracticalTool[] = [
  {
    id: "ch9-tool1",
    chapterId: "ch9",
    title: "Persistence Inventory",
    description: "Assess the 8 symptoms of lack of persistence in your life",
    type: "checklist",
    content: {
      instructions: "These 8 symptoms reveal weakness in persistence. Check those that apply to you - then ELIMINATE them through conscious effort.",
      checklistItems: [
        {
          id: "symptom1",
          text: "1. Failure to recognize and clearly define exactly what one wants",
          checked: false
        },
        {
          id: "symptom2",
          text: "2. Procrastination, with or without cause (backed by alibis and excuses)",
          checked: false
        },
        {
          id: "symptom3",
          text: "3. Lack of interest in acquiring specialized knowledge",
          checked: false
        },
        {
          id: "symptom4",
          text: "4. Indecision - the habit of 'passing the buck' on all occasions",
          checked: false
        },
        {
          id: "symptom5",
          text: "5. The habit of relying upon alibis instead of creating definite plans",
          checked: false
        },
        {
          id: "symptom6",
          text: "6. Self-satisfaction - little remedy for this affliction",
          checked: false
        },
        {
          id: "symptom7",
          text: "7. Indifference - usually reflected in one's readiness to compromise",
          checked: false
        },
        {
          id: "symptom8",
          text: "8. Habit of blaming others for one's mistakes (accepting unfavorable circumstances)",
          checked: false
        }
      ]
    }
  },
  {
    id: "ch9-tool2",
    chapterId: "ch9",
    title: "Rejection Resilience Log (Fannie Hurst Method)",
    description: "Track rejections and persist like Fannie Hurst (36 rejections, then success)",
    type: "journal",
    content: {
      instructions: "Fannie Hurst endured FOUR YEARS and 36 REJECTIONS before her first story sold. Then she became one of the most successful writers. Track your rejections as badges of honor.",
      questions: [
        {
          id: "rejectionReceived",
          question: "What rejection/defeat did you experience?",
          placeholder: "Describe the 'no' you received",
          type: "textarea"
        },
        {
          id: "rejectionNumber",
          question: "What number rejection is this? (Count them up!)",
          placeholder: "Fannie Hurst was at #36 before her breakthrough",
          type: "number"
        },
        {
          id: "whatLearned",
          question: "What did you learn from this rejection?",
          placeholder: "Every 'no' teaches something valuable",
          type: "textarea"
        },
        {
          id: "nextAttempt",
          question: "What's your NEXT attempt? (Persistence means continuing!)",
          placeholder: "Describe your next action despite this rejection",
          type: "text"
        }
      ]
    }
  },
  {
    id: "ch9-tool3",
    chapterId: "ch9",
    title: "Desire Intensity Amplifier",
    description: "Strengthen your desire to fuel persistence (weak desire = weak persistence)",
    type: "exercise",
    content: {
      instructions: "WEAK DESIRE brings WEAK RESULTS, just as a small fire makes a small heat. Your persistence is only as strong as your desire. AMPLIFY IT!",
      questions: [
        {
          id: "currentDesireLevel",
          question: "Rate your current desire intensity (1-10):",
          placeholder: "Be honest - is it BURNING or just warm?",
          type: "number"
        },
        {
          id: "whyItMatters",
          question: "WHY must you achieve this? (Make it EMOTIONAL)",
          placeholder: "What's at stake? Who benefits? What's lost if you quit?",
          type: "textarea"
        },
        {
          id: "visualizeSuccess",
          question: "SEE yourself successful. How does it FEEL?",
          placeholder: "Describe the emotions of having achieved it",
          type: "textarea"
        },
        {
          id: "amplifiedDesire",
          question: "Re-rate your desire NOW after this exercise (1-10):",
          placeholder: "Did it intensify? That's your persistence fuel!",
          type: "number"
        }
      ]
    }
  },
  {
    id: "ch9-tool4",
    chapterId: "ch9",
    title: "4-Step Persistence Builder",
    description: "Develop persistence through Hill's exact 4-step method",
    type: "worksheet",
    content: {
      instructions: "These four steps are essential for building persistence. Work through each one with absolute definiteness.",
      worksheetFields: [
        {
          id: "step1Purpose",
          label: "Step 1: A definite purpose backed by BURNING DESIRE for its fulfillment",
          placeholder: "State your definite purpose and WHY you burn for it",
          type: "textarea"
        },
        {
          id: "step2Plans",
          label: "Step 2: A definite plan, expressed in continuous ACTION",
          placeholder: "Your specific plan + actions you're taking NOW",
          type: "textarea"
        },
        {
          id: "step3ClosedMind",
          label: "Step 3: A mind CLOSED TIGHTLY against all negative/discouraging influences",
          placeholder: "How are you protecting your mind from negativity?",
          type: "textarea"
        },
        {
          id: "step4MasterMind",
          label: "Step 4: A friendly alliance (Master Mind) for encouragement",
          placeholder: "Who are your Master Mind allies? How do they encourage you?",
          type: "textarea"
        }
      ]
    }
  }
];

// Chapter 10: Power of the Master Mind - Key Insights
export const chapter10Insights: KeyInsight = {
  id: "ch10-insights",
  chapterId: "ch10",
  title: "Power of the Master Mind: The Driving Force",
  summary: "Power is organized and intelligently directed knowledge. The Master Mind is a coordination of knowledge and effort in a spirit of harmony between two or more people for attainment of a definite purpose. Carnegie's 50-person Master Mind created a steel empire worth hundreds of millions.",
  principles: [
    "Power is organized knowledge expressed through intelligent ACTION",
    "The Master Mind coordinates knowledge and effort in perfect harmony",
    "Carnegie's 50-person alliance created the US Steel Corporation empire",
    "Two types of power: economic (money coordination) and psychic (mind coordination)",
    "No accumulation of great power is possible without a Master Mind",
    "When two minds come together, a third invisible force is created"
  ],
  keyTakeaways: [
    "POWER is organized knowledge, expressed through intelligent efforts, and DIRECTED through organized plans",
    "Master Mind: coordination of knowledge and effort, in a spirit of harmony, between two or more people",
    "Andrew Carnegie's Master Mind of 50 men created US Steel Corporation worth hundreds of millions",
    "Two characteristics of Master Mind: (1) ECONOMIC (coordinating money/effort) (2) PSYCHIC (coordination of minds)",
    "No individual may have great power without availing himself of the Master Mind",
    "When two minds come together, they create a THIRD intangible force - a Master Mind greater than either individual"
  ],
  practicalApplications: [
    "Form your Master Mind alliance of people whose knowledge complements yours",
    "Meet regularly with your Master Mind in a spirit of perfect harmony",
    "Apply both economic and psychic advantages of the alliance",
    "Study Carnegie's 50-person alliance as your model",
    "Remember: economic power comes from coordinated effort and knowledge",
    "Tap into the invisible 'third mind' created when minds harmonize"
  ]
};

// Chapter 10: Practical Tools
export const chapter10Tools: PracticalTool[] = [
  {
    id: "ch10-tool1",
    chapterId: "ch10",
    title: "Master Mind Alliance Builder",
    description: "Form your Master Mind group using Carnegie's model",
    type: "worksheet",
    content: {
      instructions: "Carnegie had 50 people in his Master Mind. You don't need 50 - but you DO need people whose knowledge and effort coordinate with yours in HARMONY.",
      worksheetFields: [
        {
          id: "definitePurpose",
          label: "What is the DEFINITE PURPOSE of your Master Mind?",
          placeholder: "What specific goal will this alliance pursue?",
          type: "textarea"
        },
        {
          id: "member1",
          label: "Master Mind Member 1: Name & Specialized Knowledge",
          placeholder: "Who are they and what do they bring to the alliance?",
          type: "text"
        },
        {
          id: "member2",
          label: "Master Mind Member 2: Name & Specialized Knowledge",
          placeholder: "Who are they and what do they bring to the alliance?",
          type: "text"
        },
        {
          id: "member3",
          label: "Master Mind Member 3: Name & Specialized Knowledge",
          placeholder: "Who are they and what do they bring to the alliance?",
          type: "text"
        },
        {
          id: "meetingSchedule",
          label: "When/how often will your Master Mind meet?",
          placeholder: "Regular meetings are essential - set the schedule",
          type: "text"
        }
      ]
    }
  },
  {
    id: "ch10-tool2",
    chapterId: "ch10",
    title: "Harmony Level Monitor",
    description: "Track the spirit of harmony in your Master Mind alliance",
    type: "exercise",
    content: {
      instructions: "Master Mind requires HARMONY. Without harmony, there is no Master Mind - only a group of individuals. Monitor and maintain harmony.",
      questions: [
        {
          id: "harmonyRating",
          question: "Rate the current harmony in your Master Mind (1-10):",
          placeholder: "Perfect harmony = 10, Discord = 1",
          type: "number"
        },
        {
          id: "evidenceOfHarmony",
          question: "What evidence shows harmony (or lack of it)?",
          placeholder: "Cooperation? Support? Or conflict and competition?",
          type: "textarea"
        },
        {
          id: "harmonyActions",
          question: "What will you do to strengthen harmony?",
          placeholder: "Specific actions to build/restore perfect harmony",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch10-tool3",
    chapterId: "ch10",
    title: "Economic Power Calculator",
    description: "Calculate the economic advantage of your Master Mind alliance",
    type: "worksheet",
    content: {
      instructions: "Economic advantage: Coordinated effort and knowledge for a definite purpose. What economic power does your alliance create?",
      worksheetFields: [
        {
          id: "combinedKnowledge",
          label: "List the COMBINED specialized knowledge of your alliance:",
          placeholder: "What knowledge does the group possess collectively?",
          type: "textarea"
        },
        {
          id: "combinedEffort",
          label: "Describe the COORDINATED effort your alliance can apply:",
          placeholder: "What can you accomplish together that you couldn't alone?",
          type: "textarea"
        },
        {
          id: "economicValue",
          label: "What is the economic value/power this creates?",
          placeholder: "Money, opportunities, resources - what power emerges?",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch10-tool4",
    chapterId: "ch10",
    title: "Third Mind Activator",
    description: "Access the invisible 'third mind' created when minds harmonize",
    type: "journal",
    content: {
      instructions: "When two minds come together in harmony, a THIRD intangible force appears - greater than either individual mind. This is the Master Mind principle in action.",
      questions: [
        {
          id: "mindsMeeting",
          question: "Whose minds came together in harmony?",
          placeholder: "You and who else met in perfect harmony?",
          type: "text"
        },
        {
          id: "thirdMindEvidence",
          question: "What evidence showed the 'third mind' at work?",
          placeholder: "New ideas? Solutions neither of you had alone? Sudden insights?",
          type: "textarea"
        },
        {
          id: "resultingPower",
          question: "What power/result emerged from this Master Mind session?",
          placeholder: "What did you accomplish or discover together?",
          type: "textarea"
        }
      ]
    }
  }
];

// Chapter 11: The Mystery of Sex Transmutation - Key Insights
export const chapter11Insights: KeyInsight = {
  id: "ch11-insights",
  chapterId: "ch11",
  title: "The Mystery of Sex Transmutation",
  summary: "Sex energy is the most powerful of human desires. When harnessed and redirected, this creative energy becomes a powerful force for achievement. The greatest leaders and geniuses possessed highly developed sex natures but learned to transmute this energy into creative effort.",
  principles: [
    "Sex energy is the most powerful human motivator - stronger than any other desire",
    "Transmutation redirects sex energy from physical to creative/business expression",
    "The Master Salesmen rating shows sex energy creates magnetic personality",
    "Men rarely achieve great success before age 40 - when they learn transmutation",
    "Love, romance, and sex are emotions that drive men to great achievement",
    "A man's greatest fortune is the woman who understands and inspires his creative genius"
  ],
  keyTakeaways: [
    "SEX DESIRE is the most powerful of human desires - when driven by this desire, men develop keenness of imagination unknown at other times",
    "Transmutation is the switching of the mind from thoughts of physical expression to some other form of creative effort",
    "The Master Salesmen rating revealed the most successful possessed highly developed sex natures with learned transmutation",
    "Men seldom succeed in an outstanding way before the age of 40-50 because they dissipate energies before learning transmutation",
    "The emotions of LOVE, SEX, and ROMANCE are the three sides of the eternal triangle of achievement",
    "When a man's wife understands and sympathizes with his creative genius, she becomes his greatest fortune"
  ],
  practicalApplications: [
    "Redirect sex energy into creative business/professional pursuits",
    "Develop controlled use of sex energy rather than dissipation",
    "Use love and romance as creative inspiration, not distraction",
    "Study the lives of great achievers who transmuted sex energy",
    "Recognize that sex magnetism creates personal attraction and influence",
    "Partner with someone who inspires rather than drains your creative energies"
  ]
};

// Chapter 11: Practical Tools
export const chapter11Tools: PracticalTool[] = [
  {
    id: "ch11-tool1",
    chapterId: "ch11",
    title: "Energy Transmutation Tracker",
    description: "Monitor how you redirect sex energy into creative achievement",
    type: "journal",
    content: {
      instructions: "Transmutation = switching the mind from thoughts of physical expression to creative effort. Track your practice of this principle.",
      questions: [
        {
          id: "energyLevel",
          question: "Rate your current sex energy level (1-10):",
          placeholder: "High energy is GOOD - it's the fuel for transmutation",
          type: "number"
        },
        {
          id: "howRedirected",
          question: "How did you TRANSMUTE this energy today?",
          placeholder: "Into what creative work, business effort, or achievement?",
          type: "textarea"
        },
        {
          id: "creativeResults",
          question: "What creative results emerged from this transmuted energy?",
          placeholder: "Ideas, productivity, breakthroughs - what did you create?",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch11-tool2",
    chapterId: "ch11",
    title: "Magnetic Personality Developer",
    description: "Build personal magnetism through controlled sex energy",
    type: "exercise",
    content: {
      instructions: "People with highly developed sex natures possess MAGNETISM - personal charm and attraction. This magnetism comes from controlled (transmuted) sex energy.",
      questions: [
        {
          id: "currentMagnetism",
          question: "Rate your current personal magnetism/charm (1-10):",
          placeholder: "How attractive and influential are you to others?",
          type: "number"
        },
        {
          id: "magnetismEvidence",
          question: "What evidence shows your personal magnetism at work?",
          placeholder: "How do people respond to your presence and influence?",
          type: "textarea"
        },
        {
          id: "developmentPlan",
          question: "How will you develop stronger magnetism through transmutation?",
          placeholder: "Specific practices to control and redirect sex energy",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch11-tool3",
    chapterId: "ch11",
    title: "Love-Romance-Sex Triangle",
    description: "Harness the three-sided creative force for achievement",
    type: "worksheet",
    content: {
      instructions: "Love, Romance, and Sex form the eternal triangle of creative achievement. When combined, they lift a person to great heights of genius.",
      worksheetFields: [
        {
          id: "loveInspiration",
          label: "LOVE: Who/what do you love that inspires your work?",
          placeholder: "Love provides the emotional foundation",
          type: "textarea"
        },
        {
          id: "romanceVision",
          label: "ROMANCE: What romantic vision drives your creative genius?",
          placeholder: "Romance adds color, beauty, and imagination",
          type: "textarea"
        },
        {
          id: "sexEnergy",
          label: "SEX: How are you transmuting sex energy into creative force?",
          placeholder: "Sex provides the physical energy for achievement",
          type: "textarea"
        },
        {
          id: "trianglePower",
          label: "What achievement emerges when all three combine?",
          placeholder: "The complete triangle creates unstoppable creative power",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch11-tool4",
    chapterId: "ch11",
    title: "Creative Partnership Evaluator",
    description: "Assess if your partner inspires or drains your creative genius",
    type: "worksheet",
    content: {
      instructions: "A man's wife can be his greatest fortune OR his greatest liability. Does your partner understand and inspire your creative work?",
      worksheetFields: [
        {
          id: "partnerUnderstanding",
          label: "Does your partner UNDERSTAND your creative purpose/genius?",
          placeholder: "Do they truly grasp what you're trying to achieve?",
          type: "textarea"
        },
        {
          id: "partnerSupport",
          label: "How does your partner SUPPORT or HINDER your work?",
          placeholder: "Specific ways they help or hurt your creative efforts",
          type: "textarea"
        },
        {
          id: "inspirationLevel",
          label: "Rate how much your partner INSPIRES your creativity (1-10):",
          placeholder: "Are they your greatest fortune or a drain on your energy?",
          type: "number"
        }
      ]
    }
  }
];

// Chapter 12: The Subconscious Mind - Key Insights
export const chapter12Insights: KeyInsight = {
  id: "ch12-insights",
  chapterId: "ch12",
  title: "The Subconscious Mind: The Connecting Link",
  summary: "The subconscious mind is the intermediary station between the conscious mind and Infinite Intelligence. You cannot completely control it, but you can voluntarily hand over any plan or desire through autosuggestion. It works day and night, translating impulses into their physical equivalent.",
  principles: [
    "The subconscious never rests - it draws upon Infinite Intelligence 24/7",
    "You control what reaches your subconscious through your five senses",
    "Only emotionalized thoughts influence the subconscious mind",
    "The Seven Major Positive Emotions should dominate your mind",
    "The Seven Negative Emotions must be eliminated from your mental diet",
    "Prayer reaches Infinite Intelligence when stated with faith and emotion"
  ],
  keyTakeaways: [
    "The SUBCONSCIOUS MIND is the intermediary station between the finite mind and Infinite Intelligence",
    "You CANNOT entirely control your subconscious, but you can voluntarily hand over any plan/desire/purpose through autosuggestion",
    "The subconscious mind works day and night, drawing upon Infinite Intelligence, translating impulses into physical equivalent",
    "Only thoughts MIXED WITH EMOTION influence the subconscious - positive or negative emotions!",
    "7 Major POSITIVE Emotions: DESIRE, FAITH, LOVE, SEX, ENTHUSIASM, ROMANCE, HOPE",
    "7 Major NEGATIVE Emotions: FEAR, JEALOUSY, HATRED, REVENGE, GREED, SUPERSTITION, ANGER - eliminate these!"
  ],
  practicalApplications: [
    "Feed your subconscious only emotionalized positive thoughts",
    "Use the 7 positive emotions to energize your desires and plans",
    "Eliminate all 7 negative emotions from your mental diet",
    "Give clear instructions to your subconscious through autosuggestion",
    "Trust your subconscious to work 24/7 drawing on Infinite Intelligence",
    "Pray/communicate with Infinite Intelligence through faith-filled emotion"
  ]
};

// Chapter 12: Practical Tools
export const chapter12Tools: PracticalTool[] = [
  {
    id: "ch12-tool1",
    chapterId: "ch12",
    title: "7 Positive Emotions Activator",
    description: "Harness the 7 major positive emotions to influence your subconscious",
    type: "worksheet",
    content: {
      instructions: "These 7 POSITIVE emotions are the only ones you should feed your subconscious. Use them to emotionalize all thoughts and desires.",
      worksheetFields: [
        {
          id: "desire",
          label: "1. DESIRE: What do you intensely desire right now?",
          placeholder: "Feel the burning desire as you write",
          type: "textarea"
        },
        {
          id: "faith",
          label: "2. FAITH: What do you believe with absolute certainty?",
          placeholder: "State your faith-filled conviction",
          type: "textarea"
        },
        {
          id: "love",
          label: "3. LOVE: What/who do you love that inspires you?",
          placeholder: "Connect to the emotion of love",
          type: "text"
        },
        {
          id: "enthusiasm",
          label: "5. ENTHUSIASM: What excites you about your goal?",
          placeholder: "Feel and express your enthusiasm",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch12-tool2",
    chapterId: "ch12",
    title: "Negative Emotion Eliminator",
    description: "Identify and purge the 7 negative emotions from your mind",
    type: "checklist",
    content: {
      instructions: "These 7 NEGATIVE emotions poison your subconscious. Check any that have entered your mind - then ELIMINATE them!",
      checklistItems: [
        {
          id: "fear",
          text: "1. FEAR (worry, anxiety, doubt)",
          checked: false
        },
        {
          id: "jealousy",
          text: "2. JEALOUSY (envy of others' success)",
          checked: false
        },
        {
          id: "hatred",
          text: "3. HATRED (intense dislike or resentment)",
          checked: false
        },
        {
          id: "revenge",
          text: "4. REVENGE (desire to get even or retaliate)",
          checked: false
        },
        {
          id: "greed",
          text: "5. GREED (excessive desire for more than you need)",
          checked: false
        },
        {
          id: "superstition",
          text: "6. SUPERSTITION (unfounded beliefs that create fear)",
          checked: false
        },
        {
          id: "anger",
          text: "7. ANGER (uncontrolled rage or irritation)",
          checked: false
        }
      ]
    }
  },
  {
    id: "ch12-tool3",
    chapterId: "ch12",
    title: "Subconscious Instruction Writer",
    description: "Give clear, emotionalized instructions to your subconscious",
    type: "worksheet",
    content: {
      instructions: "Your subconscious responds to clear instructions mixed with emotion. Write your desires as definite commands to your subconscious mind.",
      worksheetFields: [
        {
          id: "clearInstruction",
          label: "My instruction to my subconscious mind:",
          placeholder: "Be definite - what EXACTLY do you want it to accomplish?",
          type: "textarea"
        },
        {
          id: "emotionMixed",
          label: "Which positive emotion(s) are you mixing with this instruction?",
          placeholder: "Choose from the 7 positive emotions",
          type: "text"
        },
        {
          id: "repetitionSchedule",
          label: "When will you repeat this instruction daily?",
          placeholder: "Morning and night? Set your repetition schedule",
          type: "text"
        }
      ]
    }
  },
  {
    id: "ch12-tool4",
    chapterId: "ch12",
    title: "Infinite Intelligence Prayer",
    description: "Communicate with Infinite Intelligence through emotionalized prayer",
    type: "journal",
    content: {
      instructions: "Prayer is the medium through which you may draw upon the forces of Infinite Intelligence. But it must be expressed with FAITH and EMOTION.",
      questions: [
        {
          id: "prayerRequest",
          question: "What are you requesting from Infinite Intelligence?",
          placeholder: "State your definite desire or question",
          type: "textarea"
        },
        {
          id: "faithLevel",
          question: "Rate your FAITH that this will be answered (1-10):",
          placeholder: "Prayer without faith is meaningless",
          type: "number"
        },
        {
          id: "emotionalConnection",
          question: "What emotion did you feel while praying/requesting?",
          placeholder: "Describe the emotional intensity of your prayer",
          type: "textarea"
        },
        {
          id: "answerReceived",
          question: "What answer, insight, or guidance did you receive?",
          placeholder: "The subconscious relays answers from Infinite Intelligence",
          type: "textarea"
        }
      ]
    }
  }
];

// Chapter 13: The Brain - Key Insights
export const chapter13Insights: KeyInsight = {
  id: "ch13-insights",
  chapterId: "ch13",
  title: "The Brain: A Broadcasting and Receiving Station for Thought",
  summary: "The human brain is both a broadcasting and receiving station for thought vibrations. Through the principles of autosuggestion, the subconscious mind, and the Master Mind, you can stimulate your brain to pick up vibrations of thought from other minds and from Infinite Intelligence itself.",
  principles: [
    "Your brain broadcasts and receives thought vibrations like a radio station",
    "The subconscious is the 'sending station' of the brain",
    "Creative Imagination is the 'receiving set' for thought vibrations",
    "Emotion intensifies thought vibrations, making them more powerful",
    "The Master Mind magnifies thought broadcasting power exponentially",
    "You can tap into Infinite Intelligence by stimulating your brain through emotion"
  ],
  keyTakeaways: [
    "The human brain is both a BROADCASTING and RECEIVING station for the vibration of thought",
    "The SUBCONSCIOUS MIND is the 'sending station' of the brain, through which vibrations are broadcast",
    "The CREATIVE IMAGINATION is the 'receiving set' through which vibrations of thought are picked up from the ether",
    "When stimulated by EMOTION, thought vibrations are greatly increased in intensity and may travel from mind to mind",
    "The Master Mind principle MULTIPLIES the broadcasting range and power of thought vibrations",
    "Through the faculty of creative imagination, you may tune in to Infinite Intelligence and receive 'hunches' and 'inspirations'"
  ],
  practicalApplications: [
    "Stimulate your brain with emotion to intensify thought vibrations",
    "Use your subconscious as a broadcasting station for your desires",
    "Activate creative imagination to receive thought vibrations",
    "Join a Master Mind to amplify your broadcasting power",
    "Tune into Infinite Intelligence for hunches and inspiration",
    "Understand that thoughts are things with real vibratory power"
  ]
};

// Chapter 13: Practical Tools
export const chapter13Tools: PracticalTool[] = [
  {
    id: "ch13-tool1",
    chapterId: "ch13",
    title: "Thought Broadcasting Station",
    description: "Use your brain to broadcast emotionalized thought vibrations",
    type: "worksheet",
    content: {
      instructions: "Your brain is a BROADCASTING station. Your subconscious is the transmitter. EMOTION is the amplifier. What will you broadcast?",
      worksheetFields: [
        {
          id: "thoughtToBroadcast",
          label: "What definite thought/desire will you broadcast?",
          placeholder: "State the exact thought you're sending out",
          type: "textarea"
        },
        {
          id: "emotionAmplifier",
          label: "What emotion will AMPLIFY this thought vibration?",
          placeholder: "Emotion increases the intensity and reach",
          type: "text"
        },
        {
          id: "broadcastFrequency",
          label: "How often will you broadcast this thought?",
          placeholder: "Repetition strengthens the broadcast signal",
          type: "text"
        },
        {
          id: "intendedReceiver",
          label: "Who/what should receive this vibration?",
          placeholder: "Other minds? Infinite Intelligence? Be specific",
          type: "text"
        }
      ]
    }
  },
  {
    id: "ch13-tool2",
    chapterId: "ch13",
    title: "Thought Reception Logger",
    description: "Record thought vibrations received through creative imagination",
    type: "journal",
    content: {
      instructions: "Your CREATIVE IMAGINATION is your receiving set. It picks up thought vibrations from others and from Infinite Intelligence. Stay tuned in!",
      questions: [
        {
          id: "hunchReceived",
          question: "What 'hunch' or inspiration did you receive?",
          placeholder: "Describe the thought that came to you",
          type: "textarea"
        },
        {
          id: "sourceEstimate",
          question: "Where did this vibration seem to come from?",
          placeholder: "Another person's mind? Infinite Intelligence? Your subconscious?",
          type: "text"
        },
        {
          id: "conditionsWhen",
          question: "What were the conditions when you received it?",
          placeholder: "Were you emotionally charged? Relaxed? In meditation?",
          type: "textarea"
        },
        {
          id: "actionTaken",
          question: "What action did you take on this received thought?",
          placeholder: "Hunches are valuable only when acted upon!",
          type: "text"
        }
      ]
    }
  },
  {
    id: "ch13-tool3",
    chapterId: "ch13",
    title: "Emotion Intensity Amplifier",
    description: "Increase the vibratory power of your thoughts through emotion",
    type: "exercise",
    content: {
      instructions: "Thoughts vibrate at higher rates when mixed with EMOTION. This increases their broadcasting power and makes them more likely to be received.",
      questions: [
        {
          id: "baseThought",
          question: "What is your base thought/desire?",
          placeholder: "The thought before emotional amplification",
          type: "textarea"
        },
        {
          id: "emotionAdded",
          question: "What emotion are you adding to this thought?",
          placeholder: "Choose a powerful positive emotion",
          type: "text"
        },
        {
          id: "intensityBefore",
          question: "Rate thought intensity BEFORE emotion (1-10):",
          placeholder: "How powerful was it without emotion?",
          type: "number"
        },
        {
          id: "intensityAfter",
          question: "Rate thought intensity AFTER adding emotion (1-10):",
          placeholder: "How much more powerful is it now?",
          type: "number"
        }
      ]
    }
  },
  {
    id: "ch13-tool4",
    chapterId: "ch13",
    title: "Master Mind Amplification Meter",
    description: "Measure how Master Mind multiplies your broadcasting power",
    type: "worksheet",
    content: {
      instructions: "The Master Mind MULTIPLIES your brain's broadcasting power. When minds coordinate in harmony, the vibratory rate increases exponentially.",
      worksheetFields: [
        {
          id: "soloThoughtPower",
          label: "Rate your thought broadcasting power when ALONE (1-10):",
          placeholder: "Your individual broadcasting strength",
          type: "number"
        },
        {
          id: "masterMindMembers",
          label: "How many minds are in your Master Mind alliance?",
          placeholder: "Number of coordinated minds",
          type: "number"
        },
        {
          id: "amplifiedPower",
          label: "Rate your broadcasting power IN Master Mind (1-10):",
          placeholder: "The multiplied power when minds harmonize",
          type: "number"
        },
        {
          id: "evidenceOfAmplification",
          label: "What evidence shows this amplified power?",
          placeholder: "Results, hunches, breakthroughs that came from the alliance",
          type: "textarea"
        }
      ]
    }
  }
];

// Chapter 14: The Sixth Sense - Key Insights
export const chapter14Insights: KeyInsight = {
  id: "ch14-insights",
  chapterId: "ch14",
  title: "The Sixth Sense",
  summary: "The Sixth Sense is the apex of the philosophy - the 'receiving set' through which ideas, hunches, and inspirations flash into the mind. It is the medium of contact between the finite mind and Infinite Intelligence, developed through mastery of the previous twelve principles and meditation.",
  principles: [
    "The Sixth Sense cannot be described to those who haven't mastered the previous principles",
    "It serves as a 'guardian angel' warning of dangers and opportunities",
    "Understanding comes through meditation and mind development from within",
    "It is a mixture of both the mental and the spiritual",
    "The Sixth Sense is the point where the mind contacts Universal Mind/Infinite Intelligence",
    "It grows stronger with age, typically after 40-50 years, through meditation and serious thought"
  ],
  keyTakeaways: [
    "Napoleon Hill used 'Invisible Counselors' - imaginary council meetings with great figures to reshape his character",
    "Through auto-suggestion and imagination, he addressed Edison, Ford, Lincoln, Emerson, Darwin, and others nightly",
    "After months, these figures became 'apparently real' with individual characteristics",
    "The practice led to ideas, knowledge, and inspiration through the sixth sense",
    "Great leaders like Napoleon, Joan of Arc, Edison, and Ford understood and used this principle",
    "The sixth sense comes slowly through application of other principles - rarely before age 40",
    "Hunches and inspirations are the sixth sense in action, especially during emotional emergencies"
  ],
  practicalApplications: [
    "Create your own 'Invisible Counselors' council of admired figures",
    "Hold imaginary meetings to impress desired traits on your subconscious",
    "Use auto-suggestion to acquire characteristics from your role models",
    "Pay attention to hunches, especially during emergencies or emotional moments",
    "Develop the practice through meditation and self-examination",
    "Bring difficult problems to your imaginary counselors for insight",
    "Trust the 'guardian angel' guidance that comes through developed sixth sense"
  ]
};

// Chapter 14: Practical Tools
export const chapter14Tools: PracticalTool[] = [
  {
    id: "ch14-tool1",
    chapterId: "ch14",
    title: "Invisible Counselors Council Setup",
    description: "Create your personal council of advisors from history's greatest minds",
    type: "worksheet",
    content: {
      instructions: "Select 5-9 people (living or dead) whose qualities you wish to develop. Napoleon Hill chose Emerson, Paine, Edison, Darwin, Lincoln, Burbank, Napoleon, Ford, and Carnegie. Choose those most relevant to YOUR goals.",
      worksheetFields: [
        {
          id: "counselor1",
          label: "Counselor #1 - Name and Quality to Acquire",
          placeholder: "e.g., Steve Jobs - Innovation and design thinking",
          type: "text"
        },
        {
          id: "counselor2",
          label: "Counselor #2 - Name and Quality to Acquire",
          placeholder: "e.g., Marie Curie - Scientific rigor and persistence",
          type: "text"
        },
        {
          id: "counselor3",
          label: "Counselor #3 - Name and Quality to Acquire",
          placeholder: "e.g., Maya Angelou - Eloquence and wisdom",
          type: "text"
        },
        {
          id: "counselor4",
          label: "Counselor #4 - Name and Quality to Acquire",
          placeholder: "Choose someone whose traits align with your purpose",
          type: "text"
        },
        {
          id: "counselor5",
          label: "Counselor #5 - Name and Quality to Acquire",
          placeholder: "Optional - add more as needed",
          type: "text"
        },
        {
          id: "meetingPurpose",
          label: "What is your definite purpose for these council meetings?",
          placeholder: "e.g., Rebuild my character to embody courage, wisdom, and creative vision",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch14-tool2",
    chapterId: "ch14",
    title: "Nightly Council Meeting Script",
    description: "Structured script for your imaginary council sessions",
    type: "journal",
    content: {
      instructions: "Before sleep, close your eyes and visualize your counselors seated around a table. Address each one, requesting the specific quality you desire. Write their 'response' or any insights that come.",
      questions: [
        {
          id: "setting",
          question: "Describe your council chamber (visualize in detail):",
          placeholder: "A grand library with leather chairs, fireplace...",
          type: "textarea"
        },
        {
          id: "address1",
          question: "What did you ask of Counselor #1?",
          placeholder: "e.g., 'Mr. Edison, I wish to acquire your spirit of FAITH and persistence...'",
          type: "textarea"
        },
        {
          id: "response1",
          question: "What insight or 'response' came?",
          placeholder: "Record any thoughts, images, or feelings that arose",
          type: "textarea"
        },
        {
          id: "address2",
          question: "What did you ask of Counselor #2?",
          placeholder: "Be specific about the quality you seek",
          type: "textarea"
        },
        {
          id: "insights",
          question: "What hunches or ideas came from tonight's meeting?",
          placeholder: "Solutions to problems, new perspectives, creative ideas",
          type: "textarea"
        }
      ]
    }
  },
  {
    id: "ch14-tool3",
    chapterId: "ch14",
    title: "Sixth Sense Hunch Tracker",
    description: "Document and validate your hunches and inspirations",
    type: "journal",
    content: {
      instructions: "The sixth sense speaks through hunches, especially during emergencies. Track them to build trust in your intuitive guidance.",
      questions: [
        {
          id: "hunchDescription",
          question: "Describe the hunch/inspiration you received:",
          placeholder: "A sudden idea, warning, or flash of insight",
          type: "textarea"
        },
        {
          id: "circumstances",
          question: "What were the circumstances? (Emergency? Emotion? Meditation?)",
          placeholder: "Were you in danger? Deeply focused? Emotionally charged?",
          type: "text"
        },
        {
          id: "actionTaken",
          question: "What action did you take on this hunch?",
          placeholder: "Did you follow it or ignore it?",
          type: "textarea"
        },
        {
          id: "outcome",
          question: "What was the outcome?",
          placeholder: "Did following (or ignoring) it prove wise?",
          type: "textarea"
        },
        {
          id: "validation",
          question: "Was this hunch validated? (Yes/No/Unknown)",
          placeholder: "Did events prove the sixth sense was guiding you correctly?",
          type: "text"
        }
      ]
    }
  },
  {
    id: "ch14-tool4",
    chapterId: "ch14",
    title: "Auto-Suggestion Character Builder",
    description: "Use auto-suggestion to impress desired traits on your subconscious",
    type: "exercise",
    content: {
      instructions: "Hill used imagination and auto-suggestion to rebuild his character. Select ONE trait to develop this month through nightly auto-suggestion.",
      questions: [
        {
          id: "traitDesired",
          question: "What character trait do you desire to develop?",
          placeholder: "e.g., Courage, persistence, eloquence, patience, vision",
          type: "text"
        },
        {
          id: "roleModel",
          question: "Who exemplifies this trait? (Your counselor)",
          placeholder: "Which of your invisible counselors embodies this quality?",
          type: "text"
        },
        {
          id: "autoSuggestionStatement",
          question: "Write your auto-suggestion statement (speak it nightly):",
          placeholder: "e.g., 'I am acquiring the unshakeable courage of Nelson Mandela. Each day I embody...'",
          type: "textarea"
        },
        {
          id: "visualPractice",
          question: "How will you visualize this trait being active in your life?",
          placeholder: "See yourself demonstrating this quality in specific situations",
          type: "textarea"
        },
        {
          id: "evidenceOfGrowth",
          question: "What evidence shows you're developing this trait?",
          placeholder: "Behaviors, decisions, or responses that demonstrate growth",
          type: "textarea"
        }
      ]
    }
  }
];

// Centralized mapping of chapter IDs to insights
export const chapterInsightsMap: Record<string, KeyInsight> = {
  ch1: chapter1Insights,
  ch2: chapter2Insights,
  ch3: chapter3Insights,
  ch4: chapter4Insights,
  ch5: chapter5Insights,
  ch6: chapter6Insights,
  ch7: chapter7Insights,
  ch8: chapter8Insights,
  ch9: chapter9Insights,
  ch10: chapter10Insights,
  ch11: chapter11Insights,
  ch12: chapter12Insights,
  ch13: chapter13Insights,
  ch14: chapter14Insights,
};

// Centralized mapping of chapter IDs to tools
export const chapterToolsMap: Record<string, PracticalTool[]> = {
  ch1: chapter1Tools,
  ch2: chapter2Tools,
  ch3: chapter3Tools,
  ch4: chapter4Tools,
  ch5: chapter5Tools,
  ch6: chapter6Tools,
  ch7: chapter7Tools,
  ch8: chapter8Tools,
  ch9: chapter9Tools,
  ch10: chapter10Tools,
  ch11: chapter11Tools,
  ch12: chapter12Tools,
  ch13: chapter13Tools,
  ch14: chapter14Tools,
};