// Chapter data with key insights and doables for Think and Grow Rich

export interface ChapterInsightsData {
  chapterId: string;
  subtitle: string;
  keyInsights: string[];
  doablesCount: number;
  practicalTools?: PracticalTool[]; // Added optional property for practical tools
}

export interface PracticalTool {
  id: string;
  chapterId: string;
  title: string;
  description: string;
  type: string;
  config?: any; // Placeholder for tool-specific configuration
}

export const chapterInsights: ChapterInsightsData[] = [
  {
    chapterId: "ch1",
    subtitle: "Thoughts are things",
    keyInsights: [
      "A burning, specific want is the starter motor—vague wishes don't count.",
      "You don't need money, education, or contacts; you need stubborn persistence after you name the want.",
      "Opportunity often shows up wearing overalls and looking like work, loss, or rejection—never stop at the first \"no.\"",
      "Thoughts are things; hold the definite purpose long enough and the outside world starts rearranging to match it."
    ],
    doablesCount: 6,
    practicalTools: [
      {
        id: "ch1-wants-workspace",
        chapterId: "ch1",
        title: "Want Builder",
        description: "Build and refine your burning desires",
        type: "card-workspace",
        config: {
          cardConfig: {
            hasPhoto: true,
            hasReminderTime: true,
            placeholder: "What do you deeply desire?",
            maxCards: 10
          },
          workspaceFeatures: {
            beadChain: true,
            aiCoach: true,
            streakTracking: true
          },
          visualizations: [
            { type: "streak", showProgress: true }
          ]
        }
      }
    ],
  },
  {
    chapterId: "ch2",
    subtitle: "Desire",
    keyInsights: [
      "A wish is weak; a DEFINITE DESIRE with an exact dollar figure and deadline is the ignition switch.",
      "You must give something specific in return—no \"something for nothing.\"",
      "Write, read, and FEEL the statement twice a day until it becomes an obsession; emotion is the fuel.",
      "Burn the boats: cut every escape route so the only option is to persist until the money shows up.",
      "Money consciousness is a state of mind; if you can't see the cash in your imagination, you won't see it in your bank."
    ],
    doablesCount: 6
  },
  {
    chapterId: "ch3",
    subtitle: "Faith",
    keyInsights: [
      "Faith is not inherited; it is manufactured on demand by repeating a statement until the subconscious accepts it as fact.",
      "The subconscious can't tell real from vividly imagined—feed it the picture plus emotion and it starts arranging the outside world to match.",
      "Self-confidence is a five-line daily script you write and recite; miss a day and the spell weakens.",
      "Fear thoughts get the same VIP pass as faith thoughts—whatever you repeat most becomes the blueprint the mind builds from.",
      "Act, talk, walk, and decide as if the goal is already in your pocket; the outer rehearsal tricks the inner belief into solidity."
    ],
    doablesCount: 6
  },
  {
    chapterId: "ch4",
    subtitle: "Auto-suggestion",
    keyInsights: [
      "No thought—positive or negative—reaches the subconscious without auto-suggestion; the conscious mind is the gatekeeper and you alone decide what gets through.",
      "Repetition is the delivery truck: read your written statement aloud twice daily until the words are soaked with emotion, or nothing ships.",
      "Emotion is the postage stamp; plain, unfeeling words are returned to sender.",
      "You can legitimately \"trick\" the subconscious by acting and speaking as if the money is already yours—belief formed in advance forces the plan to appear.",
      "The subconscious works on orders; give it constructive instructions with faith and persistence, or it will happily act on the destructive ones you let slide."
    ],
    doablesCount: 6
  },
  {
    chapterId: "ch5",
    subtitle: "Specialized Knowledge",
    keyInsights: [
      "General knowledge is worthless until organised into practical plans aimed at a definite money goal.",
      "You don't need the knowledge in your own head—you need a system to locate, borrow, and apply it (Ford's push-buttons).",
      "Continuous, specialised self-education (night school, courses, mentors) is the cheapest high-ROI investment on earth.",
      "Package and present your knowledge like a product; the quality of the wrapper determines the price you can charge."
    ],
    },
  {
    chapterId: "ch6",
    subtitle: "Imagination",
    keyInsights: [
      "Imagination has two workshops: synthetic (re-arranges old) and creative (receives new from Infinite Intelligence).",
      "Ideas are the beginning points of all fortunes; every physical thing started as energy shaped by thought.",
      "Creative imagination only switches on when the conscious mind is highly stimulated—desire, sex, love, music, solitude are fuels.",
      "An idea gains power only when it is mixed with a definite plan and sold to someone who can execute or finance it."
    ]
  },
  {
    chapterId: "ch7",
    subtitle: "Organized Planning",
    keyInsights: [
      "Master-Mind is not optional – \"Compliance with this instruction is absolutely essential.\"",
      "A plan is worthless if it lives only in your head – plans must be the joint creation, checked and approved by the group.",
      "Temporary defeat simply signals an unsound plan – replace it with a new plan until you find one that DOES WORK.",
      "Leadership is decided, not inherited – Decide at the outset whether you intend to become a leader or remain a follower.",
      "Annual, honest self-audit is the compass – 28 questions, decrease in faults, increase in virtues."
    ]
  },
  {
    chapterId: "ch8",
    subtitle: "Decision",
    keyInsights: [
      "Procrastination is the first cause of failure – Lack of decision was near the head of the list of the 30 major causes.",
      "Million-dollar habit: decide fast, change slow – every one of them had the habit of reaching decisions promptly, changing slowly.",
      "Opinions are cheap currency – shield yourself – Keep your own counsel except Master-Mind members.",
      "Courage is the price of every great decision – great decisions reached by assuming great risks.",
      "Deeds, not words, prove the decision – Tell the world what you intend to do, but first SHOW IT."
    ]
  },
  {
    chapterId: "ch9",
    subtitle: "Persistence",
    keyInsights: [
      "Persistence is a state of mind that can be cultivated; its raw fuel is a burning desire backed by a definite purpose.",
      "The four-step habit loop (purpose → plan → closed mind → alliance) is the only known bridge between desire and its monetary equivalent.",
      "Temporary defeat is a signal to replace the plan, not to abandon the goal – replace it with a new plan until you find one that DOES WORK.",
      "Rejection is a metric, not a verdict – Fannie Hurst's 36-slip story shows the market capitulates only after the individual refuses to quit.",
      "Poverty consciousness occupies any mind not deliberately occupied by money consciousness."
    ]
  },
  {
    chapterId: "ch10",
    subtitle: "Power of the Master Mind",
    keyInsights: [
      "Power = organized effort of two or more minds working in perfect harmony toward a definite end.",
      "The Master Mind creates a third, invisible psychic force that feeds every member with increased thought-energy.",
      "Carnegie's entire fortune was attributed to a 50-man Master Mind circle; no individual brain can supply the required knowledge or energy alone.",
      "Harmony is non-negotiable – the instant discord appears the psychic circuit breaks and power drops to single-battery level.",
      "Infinite Intelligence is contacted only through the coordinated, harmonious vibration of multiple minds."
    ]
  },
  {
    chapterId: "ch11",
    subtitle: "The Mystery of Sex Transmutation",
    keyInsights: [
      "Sex energy is the most powerful of human desires; when transmuted it becomes creative genius.",
      "The emotion of sex contains infinite energy that can be channeled into any creative endeavor.",
      "Men who accumulate great fortunes are usually driven by the influence of a woman they love.",
      "Transmutation means switching the mind from thoughts of physical expression to thoughts of creative action."
    ],
    doablesCount: 5
  },
  {
    chapterId: "ch12",
    subtitle: "The Subconscious Mind",
    keyInsights: [
      "Only emotionalized thought (desire + faith) is translated into physical form.",
      "The subconscious never sleeps; give it clear, written orders nightly or it feeds on whatever drifts in.",
      "Prayer without faith is just noise – fear mixed in cancels the request.",
      "You must voluntarily plant the plan; neglect lets weeds (negative impulses) take root.",
      "Seven positive emotions are the language the subconscious understands; any single negative dominant destroys constructive aid."
    ],
    doablesCount: 5
  },
  {
    chapterId: "ch13",
    subtitle: "The Brain",
    keyInsights: [
      "Every brain is a dual radio: broadcasting station (subconscious) + receiving set (creative imagination).",
      "High-vibration emotions (sex, love, enthusiasm) \"step up\" thought so it can be picked up by other brains and by Infinite Intelligence.",
      "Group harmony multiplies mental voltage exactly like batteries in series.",
      "Creative Imagination is the tuner; without elevated emotion it remains deaf to outside ideas.",
      "Round-table discussion of three is the simplest practical application of the Master-Mind broadcasting principle."
    ]
  },
  {
    chapterId: "ch14",
    subtitle: "The Sixth Sense",
    keyInsights: [
      "The Sixth Sense = Creative Imagination acting as a voluntary receiver from Infinite Intelligence.",
      "Invisible Counselors technique (nightly emulation) rebuilds your character by auto-suggestion while opening the channel for hunches.",
      "Guardian-angel warnings (danger or opportunity) begin to arrive only after the other twelve principles are habitual.",
      "Maturity + meditation + years of use are required; the faculty cannot be switched on at will before age forty-fifty in most cases.",
      "Emulation of greatness is the fastest way to lift personal vibration to the level where the sixth sense becomes practical."
    ],
    doablesCount: 5
  }
];

export function getChapterInsights(chapterId: string): ChapterInsightsData | undefined {
  return chapterInsights.find(c => c.chapterId === chapterId);
}