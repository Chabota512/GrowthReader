import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const chapterProgress = pgTable("chapter_progress", {
  chapterId: varchar("chapter_id").primaryKey(),
  userId: varchar("user_id"),
  scrollPercent: real("scroll_percent").notNull().default(0),
  tickPercent: real("tick_percent").notNull().default(0),
  completedSections: text("completed_sections").array().notNull().default(sql`ARRAY[]::text[]`),
  lastReadAt: timestamp("last_read_at").notNull().defaultNow(),
  audioPosition: real("audio_position").notNull().default(0),
  audioSpeed: real("audio_speed").notNull().default(1.0),
  audioVoiceName: text("audio_voice_name"),
  audioVoiceModelId: varchar("audio_voice_model_id"),
  isAudioPlaying: boolean("is_audio_playing").notNull().default(false),
});

export const features = pgTable("features", {
  id: varchar("id").primaryKey(),
  chapterId: varchar("chapter_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(),
  unlockAtPercent: real("unlock_at_percent").notNull().default(0),
  isUnlocked: boolean("is_unlocked").notNull().default(false),
  isPinned: boolean("is_pinned").notNull().default(false),
});

export const sections = pgTable("sections", {
  id: varchar("id").primaryKey(),
  chapterId: varchar("chapter_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  order: integer("order").notNull(),
});

export const toolResponses = pgTable("tool_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chapterId: varchar("chapter_id").notNull(),
  toolId: varchar("tool_id").notNull(),
  responses: jsonb("responses").notNull(),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
});

export const conversations = pgTable("conversations", {
  chapterId: varchar("chapter_id").primaryKey(),
  messages: jsonb("messages").notNull().default(sql`'[]'::jsonb`),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const highlights = pgTable("highlights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  bookId: varchar("book_id").notNull(),
  chapterId: varchar("chapter_id").notNull(),
  sectionId: varchar("section_id").notNull(),
  text: text("text").notNull(),
  color: text("color").notNull(),
  startOffset: integer("start_offset").notNull(),
  endOffset: integer("end_offset").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  bookId: varchar("book_id").notNull(),
  chapterId: varchar("chapter_id").notNull(),
  sectionId: varchar("section_id").notNull(),
  selectedText: text("selected_text"),
  content: text("content").notNull(),
  highlightId: varchar("highlight_id"),
  startOffset: integer("start_offset"),
  endOffset: integer("end_offset"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const bookmarks = pgTable("bookmarks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  bookId: varchar("book_id").notNull(),
  chapterId: varchar("chapter_id").notNull(),
  sectionId: varchar("section_id").notNull(),
  label: text("label").notNull(),
  text: text("text"),
  position: integer("position").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const flashcards = pgTable("flashcards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  bookId: varchar("book_id").notNull(),
  chapterId: varchar("chapter_id").notNull(),
  sectionId: varchar("section_id"),
  front: text("front").notNull(),
  back: text("back").notNull(),
  sourceText: text("source_text"),
  masteryLevel: integer("mastery_level").notNull().default(0),
  nextReviewAt: timestamp("next_review_at").notNull().defaultNow(),
  reviewCount: integer("review_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  lastReviewedAt: timestamp("last_reviewed_at"),
});

export const drawings = pgTable("drawings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  bookId: varchar("book_id").notNull(),
  chapterId: varchar("chapter_id").notNull(),
  type: text("type").notNull(),
  color: text("color").notNull(),
  strokeWidth: real("stroke_width").notNull(),
  points: jsonb("points").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const voiceModels = pgTable("voice_models", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  name: text("name").notNull(),
  type: text("type").notNull(),
  audioPath: text("audio_path").notNull(),
  modelPath: text("model_path"),
  status: text("status").notNull(),
  duration: real("duration").notNull().default(0),
  isActive: boolean("is_active").notNull().default(false),
  description: text("description"),
  originalFileName: text("original_file_name"),
  language: text("language"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const wants = pgTable("wants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  chapterId: varchar("chapter_id").notNull(),
  title: text("title").notNull(),
  image: text("image"),
  reminderTime: text("reminder_time"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const actionLogs = pgTable("action_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wantId: varchar("want_id").notNull(),
  userId: varchar("user_id"),
  note: text("note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reframes = pgTable("reframes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wantId: varchar("want_id").notNull(),
  userId: varchar("user_id"),
  setback: text("setback").notNull(),
  pepTalk: text("pep_talk").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const impossibleReplacements = pgTable("impossible_replacements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wantId: varchar("want_id").notNull(),
  userId: varchar("user_id"),
  replacementPhrase: text("replacement_phrase").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const sixStepFormulas = pgTable("six_step_formulas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wantId: varchar("want_id").notNull(),
  userId: varchar("user_id"),
  exactAmount: text("exact_amount").notNull(),
  exchangeValue: text("exchange_value").notNull(),
  deadline: text("deadline").notNull(),
  plan: text("plan").notNull(),
  generatedStatement: text("generated_statement").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const visualizationLogs = pgTable("visualization_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wantId: varchar("want_id").notNull(),
  userId: varchar("user_id"),
  duration: integer("duration").notNull(),
  visualizationNotes: text("visualization_notes").notNull(),
  sensoryDetails: text("sensory_details"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const voiceAffirmations = pgTable("voice_affirmations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wantId: varchar("want_id").notNull(),
  userId: varchar("user_id"),
  audioUrl: text("audio_url").notNull(),
  transcription: text("transcription"),
  emotionScore: integer("emotion_score").notNull(),
  volumeVariance: real("volume_variance"),
  pitchLift: real("pitch_lift"),
  aiSuggestion: text("ai_suggestion"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const milestones = pgTable("milestones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wantId: varchar("want_id").notNull(),
  userId: varchar("user_id"),
  title: text("title").notNull(),
  targetDate: text("target_date"),
  isCompleted: boolean("is_completed").notNull().default(false),
  order: integer("order").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const selfAnalysisResponses = pgTable("self_analysis_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wantId: varchar("want_id").notNull(),
  userId: varchar("user_id"),
  questionId: text("question_id").notNull(),
  questionText: text("question_text").notNull(),
  response: text("response").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const burnedBoats = pgTable("burned_boats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wantId: varchar("want_id").notNull(),
  userId: varchar("user_id"),
  backupPlan: text("backup_plan").notNull(),
  commitment: text("commitment"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const storyBookmarks = pgTable("story_bookmarks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chapterId: varchar("chapter_id").notNull(),
  userId: varchar("user_id"),
  storyId: text("story_id").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const storyReflections = pgTable("story_reflections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chapterId: varchar("chapter_id").notNull(),
  userId: varchar("user_id"),
  storyId: text("story_id").notNull(),
  reflection: text("reflection").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const visionBoards = pgTable("vision_boards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  wantId: varchar("want_id").notNull(),
  userId: varchar("user_id"),
  images: jsonb("images").notNull(),
  overlayText: text("overlay_text"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Book types (for client-side use)
export interface Book {
  id: string;
  title: string;
  author: string;
  coverImage?: string;
  description?: string;
  category?: string;
  totalPages: number;
  chapters: Chapter[];
}

export interface Feature {
  id: string;
  chapterId: string;
  title: string;
  description: string;
  type: "read" | "insights" | "tools" | "ai-coach";
  unlockAtPercent: number;
  isUnlocked: boolean;
  isPinned: boolean;
}

export interface Section {
  id: string;
  chapterId: string;
  title: string;
  content: string;
  order: number;
}

export interface ChapterProgress {
  chapterId: string;
  userId?: string;
  scrollPercent: number;
  tickPercent: number;
  completedSections: string[];
  lastReadAt: number;
  audioPosition: number;
  audioSpeed: number;
  audioVoiceName: string | undefined;
  audioVoiceModelId: string | undefined;
  isAudioPlaying: boolean;
}

export interface Chapter {
  id: string;
  bookId: string;
  chapterNumber: number;
  title: string;
  content: string;
  sections: Section[];
  features: Feature[];
}

export interface Highlight {
  id: string;
  userId?: string;
  bookId: string;
  chapterId: string;
  sectionId: string;
  text: string;
  color: "yellow" | "green" | "blue" | "pink";
  startOffset: number;
  endOffset: number;
  createdAt: number;
  updatedAt: number;
}

export interface Note {
  id: string;
  userId?: string;
  bookId: string;
  chapterId: string;
  sectionId: string;
  selectedText?: string;
  content: string;
  highlightId?: string;
  startOffset?: number;
  endOffset?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Bookmark {
  id: string;
  userId?: string;
  bookId: string;
  chapterId: string;
  sectionId: string;
  label: string;
  text?: string;
  position: number;
  createdAt: number;
}

export interface Flashcard {
  id: string;
  userId?: string;
  bookId: string;
  chapterId: string;
  sectionId?: string;
  front: string;
  back: string;
  sourceText?: string;
  masteryLevel: number;
  nextReviewAt: number;
  reviewCount: number;
  createdAt: number;
  updatedAt: number;
  lastReviewedAt?: number;
}

export interface Drawing {
  id: string;
  userId?: string;
  bookId: string;
  chapterId: string;
  type: "freehand" | "rectangle" | "circle" | "arrow";
  color: string;
  strokeWidth: number;
  points: { x: number; y: number }[];
  createdAt: number;
}

export interface VoiceModel {
  id: string;
  userId?: string;
  name: string;
  type: 'trained' | 'builtin' | 'imported';
  audioPath: string;
  modelPath?: string;
  status: 'recording' | 'uploaded' | 'training' | 'ready' | 'failed';
  duration: number;
  isActive: boolean;
  description?: string;
  originalFileName?: string;
  language?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Want {
  id: string;
  userId?: string;
  chapterId: string;
  title: string;
  image?: string;
  reminderTime?: string;
  createdAt: number;
  updatedAt: number;
}

export interface ActionLog {
  id: string;
  wantId: string;
  userId?: string;
  note?: string;
  createdAt: number;
}

export interface Reframe {
  id: string;
  wantId: string;
  userId?: string;
  setback: string;
  pepTalk: string;
  createdAt: number;
}

export interface ImpossibleReplacement {
  id: string;
  wantId: string;
  userId?: string;
  replacementPhrase: string;
  createdAt: number;
}

export interface SixStepFormula {
  id: string;
  wantId: string;
  userId?: string;
  exactAmount: string;
  exchangeValue: string;
  deadline: string;
  plan: string;
  generatedStatement: string;
  createdAt: number;
  updatedAt: number;
}

export interface VisualizationLog {
  id: string;
  wantId: string;
  userId?: string;
  duration: number;
  visualizationNotes: string;
  sensoryDetails?: string;
  createdAt: number;
}

export interface VoiceAffirmation {
  id: string;
  wantId: string;
  userId?: string;
  audioUrl: string;
  transcription?: string;
  emotionScore: number;
  volumeVariance?: number;
  pitchLift?: number;
  aiSuggestion?: string;
  createdAt: number;
}

export interface Milestone {
  id: string;
  wantId: string;
  userId?: string;
  title: string;
  targetDate?: string;
  isCompleted: boolean;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface SelfAnalysisResponse {
  id: string;
  wantId: string;
  userId?: string;
  questionId: string;
  questionText: string;
  response: string;
  createdAt: number;
}

export interface BurnedBoat {
  id: string;
  wantId: string;
  userId?: string;
  backupPlan: string;
  commitment?: string;
  createdAt: number;
}

export interface StoryBookmark {
  id: string;
  chapterId: string;
  userId?: string;
  storyId: string;
  createdAt: number;
}

export interface StoryReflection {
  id: string;
  chapterId: string;
  userId?: string;
  storyId: string;
  reflection: string;
  createdAt: number;
  updatedAt: number;
}

export interface VisionBoardImage {
  id: string;
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface VisionBoard {
  id: string;
  wantId: string;
  userId?: string;
  images: VisionBoardImage[];
  overlayText?: string;
  createdAt: number;
  updatedAt: number;
}

// Insert types (omitting auto-generated fields)
export type InsertHighlight = Omit<Highlight, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertNote = Omit<Note, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertBookmark = Omit<Bookmark, 'id' | 'createdAt'>;
export type InsertFlashcard = Omit<Flashcard, 'id' | 'createdAt' | 'updatedAt' | 'lastReviewedAt'>;
export type InsertDrawing = Omit<Drawing, 'id' | 'createdAt'>;
export type InsertVoiceModel = Omit<VoiceModel, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertWant = Omit<Want, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertActionLog = Omit<ActionLog, 'id' | 'createdAt'>;
export type InsertReframe = Omit<Reframe, 'id' | 'createdAt'>;
export type InsertImpossibleReplacement = Omit<ImpossibleReplacement, 'id' | 'createdAt'>;
export type InsertSixStepFormula = Omit<SixStepFormula, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertVisualizationLog = Omit<VisualizationLog, 'id' | 'createdAt'>;
export type InsertVoiceAffirmation = Omit<VoiceAffirmation, 'id' | 'createdAt'>;
export type InsertMilestone = Omit<Milestone, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertSelfAnalysisResponse = Omit<SelfAnalysisResponse, 'id' | 'createdAt'>;
export type InsertBurnedBoat = Omit<BurnedBoat, 'id' | 'createdAt'>;
export type InsertStoryBookmark = Omit<StoryBookmark, 'id' | 'createdAt'>;
export type InsertStoryReflection = Omit<StoryReflection, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertVisionBoard = Omit<VisionBoard, 'id' | 'createdAt' | 'updatedAt'>;

export interface ReadingProgress {
  bookId: string;
  currentChapter: number;
  currentPage: number;
  totalPages: number;
  percentComplete: number;
  lastRead: number;
}

export interface ReadingStats {
  totalReadingTime: number; // in hours
  currentStreak: number; // in days
  longestStreak: number;
  booksCompleted: number;
  chaptersRead: number;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  bookReferences: { bookId: string; chapter: number }[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  source?: "book" | "external";
  timestamp: number;
}

// Think and Grow Rich Seed Data
export const thinkAndGrowRichChapters = [
  { id: "ch1", bookId: "tagr", chapterNumber: 1, title: "Thoughts Are Things", imageUrl: "/chapter-images/ch1-thoughts-are-things.jpg" },
  { id: "ch2", bookId: "tagr", chapterNumber: 2, title: "Desire", imageUrl: "/chapter-images/ch2-desire.jpg" },
  { id: "ch3", bookId: "tagr", chapterNumber: 3, title: "Faith", imageUrl: "/chapter-images/ch3-faith.jpg" },
  { id: "ch4", bookId: "tagr", chapterNumber: 4, title: "Auto-Suggestion", imageUrl: "/chapter-images/ch4-auto-suggestion.jpg" },
  { id: "ch5", bookId: "tagr", chapterNumber: 5, title: "Specialized Knowledge", imageUrl: "/chapter-images/ch5-specialized-knowledge.jpg" },
  { id: "ch6", bookId: "tagr", chapterNumber: 6, title: "Imagination", imageUrl: "/chapter-images/ch6-imagination.jpg" },
  { id: "ch7", bookId: "tagr", chapterNumber: 7, title: "Organized Planning", imageUrl: "/chapter-images/ch7-organized-planning.jpg" },
  { id: "ch8", bookId: "tagr", chapterNumber: 8, title: "Decision", imageUrl: "/chapter-images/ch8-decision.jpg" },
  { id: "ch9", bookId: "tagr", chapterNumber: 9, title: "Persistence", imageUrl: "/chapter-images/ch9-persistence.jpg" },
  { id: "ch10", bookId: "tagr", chapterNumber: 10, title: "Power of the Master Mind", imageUrl: "/chapter-images/ch10-master-mind.jpg" },
  { id: "ch11", bookId: "tagr", chapterNumber: 11, title: "The Mystery of Sex Transmutation", imageUrl: "/chapter-images/ch11-sex-transmutation.jpg" },
  { id: "ch12", bookId: "tagr", chapterNumber: 12, title: "The Subconscious Mind", imageUrl: "/chapter-images/ch12-subconscious-mind.jpg" },
  { id: "ch13", bookId: "tagr", chapterNumber: 13, title: "The Brain", imageUrl: "/chapter-images/ch13-brain.jpg" },
  { id: "ch14", bookId: "tagr", chapterNumber: 14, title: "The Sixth Sense", imageUrl: "/chapter-images/ch14-sixth-sense.jpg" },
];

export const thinkAndGrowRichSections: Section[] = [
  { id: "ch1s1", chapterId: "ch1", title: "Introduction to Thoughts", content: "The power of thought is the key to success...", order: 1 },
  { id: "ch1s2", chapterId: "ch1", title: "The Mind and Success", content: "Your mind is a powerful tool...", order: 2 },
  { id: "ch1s3", chapterId: "ch1", title: "Manifestation Principles", content: "Thoughts materialize into reality...", order: 3 },
  
  { id: "ch2s1", chapterId: "ch2", title: "Defining Your Desire", content: "Clear, definite desire is the starting point...", order: 1 },
  { id: "ch2s2", chapterId: "ch2", title: "The Burning Desire", content: "Intense desire fuels achievement...", order: 2 },
  { id: "ch2s3", chapterId: "ch2", title: "Six Steps to Riches", content: "Follow these proven steps...", order: 3 },
  
  { id: "ch3s1", chapterId: "ch3", title: "Understanding Faith", content: "Faith is the head chemist of the mind...", order: 1 },
  { id: "ch3s2", chapterId: "ch3", title: "Building Self-Confidence", content: "Develop unshakeable belief in yourself...", order: 2 },
  { id: "ch3s3", chapterId: "ch3", title: "The Faith Formula", content: "How to develop faith systematically...", order: 3 },
  
  { id: "ch4s1", chapterId: "ch4", title: "What is Auto-Suggestion", content: "The principle of self-suggestion...", order: 1 },
  { id: "ch4s2", chapterId: "ch4", title: "The Subconscious Connection", content: "Communicating with your subconscious...", order: 2 },
  { id: "ch4s3", chapterId: "ch4", title: "Practical Applications", content: "Using auto-suggestion daily...", order: 3 },
  
  { id: "ch5s1", chapterId: "ch5", title: "Types of Knowledge", content: "General vs. specialized knowledge...", order: 1 },
  { id: "ch5s2", chapterId: "ch5", title: "Acquiring Knowledge", content: "How to gain specialized knowledge...", order: 2 },
  { id: "ch5s3", chapterId: "ch5", title: "Organizing Your Knowledge", content: "Making knowledge work for you...", order: 3 },
  
  { id: "ch6s1", chapterId: "ch6", title: "The Creative Imagination", content: "The workshop of the mind...", order: 1 },
  { id: "ch6s2", chapterId: "ch6", title: "Synthetic Imagination", content: "Combining old concepts in new ways...", order: 2 },
  { id: "ch6s3", chapterId: "ch6", title: "Stimulating Imagination", content: "Techniques to enhance creativity...", order: 3 },
  
  { id: "ch7s1", chapterId: "ch7", title: "The Master Plan", content: "Creating your blueprint for success...", order: 1 },
  { id: "ch7s2", chapterId: "ch7", title: "Forming Alliances", content: "Building your success team...", order: 2 },
  { id: "ch7s3", chapterId: "ch7", title: "Leadership Qualities", content: "Essential traits of leaders...", order: 3 },
  
  { id: "ch8s1", chapterId: "ch8", title: "The Power of Decision", content: "Decisive people succeed...", order: 1 },
  { id: "ch8s2", chapterId: "ch8", title: "Overcoming Procrastination", content: "Acting with speed and purpose...", order: 2 },
  { id: "ch8s3", chapterId: "ch8", title: "Freedom Through Decision", content: "How decisions shape destiny...", order: 3 },
  
  { id: "ch9s1", chapterId: "ch9", title: "The Meaning of Persistence", content: "Sustained effort leads to victory...", order: 1 },
  { id: "ch9s2", chapterId: "ch9", title: "Building Persistence", content: "Developing the persistence habit...", order: 2 },
  { id: "ch9s3", chapterId: "ch9", title: "Symptoms of Lack", content: "Overcoming weakness in persistence...", order: 3 },
  
  { id: "ch10s1", chapterId: "ch10", title: "The Master Mind Principle", content: "Power through harmonious cooperation...", order: 1 },
  { id: "ch10s2", chapterId: "ch10", title: "Economic Advantages", content: "Financial benefits of mastermind alliances...", order: 2 },
  { id: "ch10s3", chapterId: "ch10", title: "Psychic Benefits", content: "Mental and spiritual power multiplication...", order: 3 },
  
  { id: "ch11s1", chapterId: "ch11", title: "Sex Energy", content: "The most powerful human desire...", order: 1 },
  { id: "ch11s2", chapterId: "ch11", title: "Transmutation Process", content: "Converting energy to achievement...", order: 2 },
  { id: "ch11s3", chapterId: "ch11", title: "Creative Genius", content: "Unlocking extraordinary capabilities...", order: 3 },
  
  { id: "ch12s1", chapterId: "ch12", title: "Understanding the Subconscious", content: "The connecting link to Infinite Intelligence...", order: 1 },
  { id: "ch12s2", chapterId: "ch12", title: "Positive vs. Negative", content: "Feeding your subconscious properly...", order: 2 },
  { id: "ch12s3", chapterId: "ch12", title: "The Seven Major Emotions", content: "Controlling emotional states...", order: 3 },
  
  { id: "ch13s1", chapterId: "ch13", title: "The Brain as Receiver", content: "Broadcasting and receiving thoughts...", order: 1 },
  { id: "ch13s2", chapterId: "ch13", title: "Creative Imagination Link", content: "Connecting to universal intelligence...", order: 2 },
  { id: "ch13s3", chapterId: "ch13", title: "Practical Applications", content: "Using the brain's full potential...", order: 3 },
  
  { id: "ch14s1", chapterId: "ch14", title: "The Sixth Sense Defined", content: "The receiving set for Infinite Intelligence...", order: 1 },
  { id: "ch14s2", chapterId: "ch14", title: "Invisible Counselors", content: "Using imagination and auto-suggestion to reshape character...", order: 2 },
  { id: "ch14s3", chapterId: "ch14", title: "Developing the Sixth Sense", content: "Meditation, age, and mastery of previous principles...", order: 3 },
];

export const thinkAndGrowRichFeatures: Feature[] = [
  { id: "ch1f1", chapterId: "ch1", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch1f2", chapterId: "ch1", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch1f3", chapterId: "ch1", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch1f4", chapterId: "ch1", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch2f1", chapterId: "ch2", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch2f2", chapterId: "ch2", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch2f3", chapterId: "ch2", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch2f4", chapterId: "ch2", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch3f1", chapterId: "ch3", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch3f2", chapterId: "ch3", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch3f3", chapterId: "ch3", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch3f4", chapterId: "ch3", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch4f1", chapterId: "ch4", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch4f2", chapterId: "ch4", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch4f3", chapterId: "ch4", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch4f4", chapterId: "ch4", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch5f1", chapterId: "ch5", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch5f2", chapterId: "ch5", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch5f3", chapterId: "ch5", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch5f4", chapterId: "ch5", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch6f1", chapterId: "ch6", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch6f2", chapterId: "ch6", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch6f3", chapterId: "ch6", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch6f4", chapterId: "ch6", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch7f1", chapterId: "ch7", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch7f2", chapterId: "ch7", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch7f3", chapterId: "ch7", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch7f4", chapterId: "ch7", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch8f1", chapterId: "ch8", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch8f2", chapterId: "ch8", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch8f3", chapterId: "ch8", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch8f4", chapterId: "ch8", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch9f1", chapterId: "ch9", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch9f2", chapterId: "ch9", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch9f3", chapterId: "ch9", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch9f4", chapterId: "ch9", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch10f1", chapterId: "ch10", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch10f2", chapterId: "ch10", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch10f3", chapterId: "ch10", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch10f4", chapterId: "ch10", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch11f1", chapterId: "ch11", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch11f2", chapterId: "ch11", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch11f3", chapterId: "ch11", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch11f4", chapterId: "ch11", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch12f1", chapterId: "ch12", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch12f2", chapterId: "ch12", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch12f3", chapterId: "ch12", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch12f4", chapterId: "ch12", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch13f1", chapterId: "ch13", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch13f2", chapterId: "ch13", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch13f3", chapterId: "ch13", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch13f4", chapterId: "ch13", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  
  { id: "ch14f1", chapterId: "ch14", title: "Read Chapter", description: "Access the full chapter content", type: "read", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch14f2", chapterId: "ch14", title: "Key Insights", description: "Discover the main takeaways", type: "insights", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch14f3", chapterId: "ch14", title: "Practical Tools", description: "Apply the principles with worksheets", type: "tools", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
  { id: "ch14f4", chapterId: "ch14", title: "AI Coach", description: "Get personalized guidance", type: "ai-coach", unlockAtPercent: 0, isUnlocked: true, isPinned: false },
];
