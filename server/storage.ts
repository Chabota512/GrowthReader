import { type User, type InsertUser, type ChapterProgress, type Feature, type Section, type Highlight, type Note, type Bookmark, type Flashcard, type Drawing, type VoiceModel, type Want, type ActionLog, type Reframe, type ImpossibleReplacement, type InsertWant, type InsertActionLog, type InsertReframe, type InsertImpossibleReplacement, type StoryBookmark, type StoryReflection, type VisionBoard, type InsertStoryBookmark, type InsertStoryReflection, type InsertVisionBoard, thinkAndGrowRichFeatures } from "@shared/schema";
import { type ToolResponseData, type ChapterConversation, type ConversationMessage } from "@shared/chapterContent";
import { randomUUID } from "crypto";
import { parseAllChapters } from "./parseChapters";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getChapterProgress(chapterId: string): Promise<ChapterProgress | null>;
  getOrCreateChapterProgress(chapterId: string): Promise<ChapterProgress>;
  getEffectiveProgress(chapterId: string): Promise<number>;
  updateChapterProgress(chapterId: string, progress: Partial<ChapterProgress>): Promise<ChapterProgress>;
  markSectionAsRead(chapterId: string, sectionId: string): Promise<ChapterProgress>;
  
  getChapterFeatures(chapterId: string): Promise<Feature[]>;
  unlockFeature(featureId: string): Promise<Feature>;
  pinFeature(featureId: string, pinned: boolean): Promise<Feature>;
  getPinnedFeatures(): Promise<Feature[]>;
  
  getChapterSections(chapterId: string): Promise<Section[]>;
  getSectionById(sectionId: string): Promise<Section | null>;
  
  // Tool responses
  saveToolResponse(chapterId: string, toolId: string, responses: Record<string, string | boolean>): Promise<ToolResponseData>;
  getToolResponse(chapterId: string, toolId: string): Promise<ToolResponseData | null>;
  getAllToolResponses(chapterId: string): Promise<ToolResponseData[]>;
  
  // AI Conversations
  saveConversationMessage(chapterId: string, message: Omit<ConversationMessage, "id">): Promise<ConversationMessage>;
  getChapterConversation(chapterId: string): Promise<ChapterConversation | null>;
  getAllConversations(): Promise<ChapterConversation[]>;
  clearConversation(chapterId: string): Promise<void>;
  
  // Highlights
  createHighlight(highlight: Omit<Highlight, "id" | "createdAt" | "updatedAt">): Promise<Highlight>;
  getHighlights(chapterId: string): Promise<Highlight[]>;
  updateHighlight(id: string, updates: Partial<Highlight>): Promise<Highlight>;
  deleteHighlight(id: string): Promise<void>;
  
  // Notes
  createNote(note: Omit<Note, "id" | "createdAt" | "updatedAt">): Promise<Note>;
  getNotes(chapterId?: string): Promise<Note[]>;
  updateNote(id: string, updates: Partial<Note>): Promise<Note>;
  deleteNote(id: string): Promise<void>;
  
  // Bookmarks
  createBookmark(bookmark: Omit<Bookmark, "id" | "createdAt">): Promise<Bookmark>;
  getBookmarks(chapterId: string): Promise<Bookmark[]>;
  deleteBookmark(id: string): Promise<void>;
  
  // Flashcards
  createFlashcard(flashcard: Omit<Flashcard, "id" | "createdAt" | "updatedAt">): Promise<Flashcard>;
  getFlashcards(chapterId?: string): Promise<Flashcard[]>;
  updateFlashcard(id: string, updates: Partial<Flashcard>): Promise<Flashcard>;
  deleteFlashcard(id: string): Promise<void>;
  
  // Drawings
  createDrawing(drawing: Omit<Drawing, "id" | "createdAt">): Promise<Drawing>;
  getDrawings(chapterId: string): Promise<Drawing[]>;
  deleteDrawing(id: string): Promise<void>;
  
  // Voice Models
  createVoiceModel(voiceModel: Omit<import("@shared/schema").VoiceModel, "id" | "createdAt" | "updatedAt">): Promise<import("@shared/schema").VoiceModel>;
  getVoiceModel(id: string): Promise<import("@shared/schema").VoiceModel | null>;
  getVoiceModels(): Promise<import("@shared/schema").VoiceModel[]>;
  updateVoiceModel(id: string, updates: Partial<import("@shared/schema").VoiceModel>): Promise<import("@shared/schema").VoiceModel>;
  deleteVoiceModel(id: string): Promise<void>;
  
  // Wants
  createWant(want: InsertWant): Promise<Want>;
  getWants(chapterId: string): Promise<Want[]>;
  getWant(id: string): Promise<Want | null>;
  updateWant(id: string, updates: Partial<Want>): Promise<Want>;
  deleteWant(id: string): Promise<void>;
  
  // Action Logs
  createActionLog(actionLog: InsertActionLog): Promise<ActionLog>;
  getActionLogs(wantId: string): Promise<ActionLog[]>;
  deleteActionLog(id: string): Promise<void>;
  
  // Reframes
  createReframe(reframe: InsertReframe): Promise<Reframe>;
  getReframes(wantId: string): Promise<Reframe[]>;
  deleteReframe(id: string): Promise<void>;
  
  // Impossible Replacements
  createImpossibleReplacement(replacement: InsertImpossibleReplacement): Promise<ImpossibleReplacement>;
  getImpossibleReplacement(wantId: string): Promise<ImpossibleReplacement | null>;
  deleteImpossibleReplacement(id: string): Promise<void>;
  
  // Six Step Formulas
  createSixStepFormula(formula: import("@shared/schema").InsertSixStepFormula): Promise<import("@shared/schema").SixStepFormula>;
  getSixStepFormula(wantId: string): Promise<import("@shared/schema").SixStepFormula | null>;
  updateSixStepFormula(id: string, updates: Partial<import("@shared/schema").SixStepFormula>): Promise<import("@shared/schema").SixStepFormula>;
  deleteSixStepFormula(id: string): Promise<void>;
  
  // Visualization Logs
  createVisualizationLog(log: import("@shared/schema").InsertVisualizationLog): Promise<import("@shared/schema").VisualizationLog>;
  getVisualizationLogs(wantId: string): Promise<import("@shared/schema").VisualizationLog[]>;
  deleteVisualizationLog(id: string): Promise<void>;
  
  // Voice Affirmations
  createVoiceAffirmation(affirmation: import("@shared/schema").InsertVoiceAffirmation): Promise<import("@shared/schema").VoiceAffirmation>;
  getVoiceAffirmations(wantId: string): Promise<import("@shared/schema").VoiceAffirmation[]>;
  deleteVoiceAffirmation(id: string): Promise<void>;
  
  // Milestones
  createMilestone(milestone: import("@shared/schema").InsertMilestone): Promise<import("@shared/schema").Milestone>;
  getMilestones(wantId: string): Promise<import("@shared/schema").Milestone[]>;
  updateMilestone(id: string, updates: Partial<import("@shared/schema").Milestone>): Promise<import("@shared/schema").Milestone>;
  deleteMilestone(id: string): Promise<void>;
  
  // Self Analysis Responses
  createSelfAnalysisResponse(response: import("@shared/schema").InsertSelfAnalysisResponse): Promise<import("@shared/schema").SelfAnalysisResponse>;
  getSelfAnalysisResponses(wantId: string): Promise<import("@shared/schema").SelfAnalysisResponse[]>;
  deleteSelfAnalysisResponse(id: string): Promise<void>;
  
  // Burned Boats
  createBurnedBoat(boat: import("@shared/schema").InsertBurnedBoat): Promise<import("@shared/schema").BurnedBoat>;
  getBurnedBoats(wantId: string): Promise<import("@shared/schema").BurnedBoat[]>;
  deleteBurnedBoat(id: string): Promise<void>;
  
  // Story Bookmarks
  createStoryBookmark(bookmark: InsertStoryBookmark): Promise<StoryBookmark>;
  getStoryBookmarks(chapterId: string, userId?: string): Promise<StoryBookmark[]>;
  deleteStoryBookmark(id: string): Promise<void>;
  
  // Story Reflections
  createStoryReflection(reflection: InsertStoryReflection): Promise<StoryReflection>;
  getStoryReflections(chapterId: string, userId?: string): Promise<StoryReflection[]>;
  getStoryReflection(id: string): Promise<StoryReflection | null>;
  updateStoryReflection(id: string, updates: Partial<StoryReflection>): Promise<StoryReflection>;
  deleteStoryReflection(id: string): Promise<void>;
  
  // Vision Boards
  createVisionBoard(visionBoard: InsertVisionBoard): Promise<VisionBoard>;
  getVisionBoard(wantId: string): Promise<VisionBoard | null>;
  updateVisionBoard(id: string, updates: Partial<VisionBoard>): Promise<VisionBoard>;
  deleteVisionBoard(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private chapterProgress: Map<string, ChapterProgress>;
  private features: Map<string, Feature>;
  private sections: Map<string, Section>;
  private toolResponses: Map<string, ToolResponseData>; // key: `${chapterId}-${toolId}`
  private conversations: Map<string, ChapterConversation>; // key: chapterId
  private highlights: Map<string, Highlight>;
  private notes: Map<string, Note>;
  private bookmarks: Map<string, Bookmark>;
  private flashcards: Map<string, Flashcard>;
  private drawings: Map<string, Drawing>;
  private voiceModels: Map<string, VoiceModel>;
  private wants: Map<string, Want>;
  private actionLogs: Map<string, ActionLog>;
  private reframes: Map<string, Reframe>;
  private impossibleReplacements: Map<string, ImpossibleReplacement>;
  private sixStepFormulas: Map<string, import("@shared/schema").SixStepFormula>;
  private visualizationLogs: Map<string, import("@shared/schema").VisualizationLog>;
  private voiceAffirmations: Map<string, import("@shared/schema").VoiceAffirmation>;
  private milestones: Map<string, import("@shared/schema").Milestone>;
  private selfAnalysisResponses: Map<string, import("@shared/schema").SelfAnalysisResponse>;
  private burnedBoats: Map<string, import("@shared/schema").BurnedBoat>;
  private storyBookmarks: Map<string, StoryBookmark>;
  private storyReflections: Map<string, StoryReflection>;
  private visionBoards: Map<string, VisionBoard>;

  constructor() {
    this.users = new Map();
    this.chapterProgress = new Map();
    this.features = new Map();
    this.sections = new Map();
    this.toolResponses = new Map();
    this.conversations = new Map();
    this.highlights = new Map();
    this.notes = new Map();
    this.bookmarks = new Map();
    this.flashcards = new Map();
    this.drawings = new Map();
    this.voiceModels = new Map();
    this.wants = new Map();
    this.actionLogs = new Map();
    this.reframes = new Map();
    this.impossibleReplacements = new Map();
    this.sixStepFormulas = new Map();
    this.visualizationLogs = new Map();
    this.voiceAffirmations = new Map();
    this.milestones = new Map();
    this.selfAnalysisResponses = new Map();
    this.burnedBoats = new Map();
    this.storyBookmarks = new Map();
    this.storyReflections = new Map();
    this.visionBoards = new Map();

    const chaptersData = parseAllChapters();
    chaptersData.forEach((chapterData, chapterId) => {
      for (const section of chapterData.sections) {
        this.sections.set(section.id, section);
      }
    });

    for (const feature of thinkAndGrowRichFeatures) {
      this.features.set(feature.id, feature);
    }

    // Initialize built-in voice models
    const builtinVoices: VoiceModel[] = [
      {
        id: 'builtin-narrator-1',
        name: 'Professional Narrator',
        type: 'builtin',
        audioPath: '',
        modelPath: 'builtin/narrator-professional',
        status: 'ready',
        duration: 0,
        isActive: false,
        description: 'Clear, professional voice ideal for audiobook narration',
        language: 'en-US',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      {
        id: 'builtin-narrator-2',
        name: 'Warm Reader',
        type: 'builtin',
        audioPath: '',
        modelPath: 'builtin/narrator-warm',
        status: 'ready',
        duration: 0,
        isActive: false,
        description: 'Warm, engaging voice perfect for self-help books',
        language: 'en-US',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      {
        id: 'builtin-narrator-3',
        name: 'Deep Voice',
        type: 'builtin',
        audioPath: '',
        modelPath: 'builtin/narrator-deep',
        status: 'ready',
        duration: 0,
        isActive: false,
        description: 'Deep, authoritative voice for impactful reading',
        language: 'en-US',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }
    ];

    for (const voice of builtinVoices) {
      this.voiceModels.set(voice.id, voice);
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Chapter Progress methods
  async getChapterProgress(chapterId: string): Promise<ChapterProgress | null> {
    return this.chapterProgress.get(chapterId) || null;
  }

  async getOrCreateChapterProgress(chapterId: string): Promise<ChapterProgress> {
    const existing = this.chapterProgress.get(chapterId);
    if (existing) {
      return existing;
    }

    const defaultProgress: ChapterProgress = {
      chapterId,
      scrollPercent: 0,
      tickPercent: 0,
      completedSections: [],
      lastReadAt: Date.now(),
      audioPosition: 0,
      audioSpeed: 1.0,
      audioVoiceName: undefined,
      audioVoiceModelId: undefined,
      isAudioPlaying: false
    };

    this.chapterProgress.set(chapterId, defaultProgress);
    return defaultProgress;
  }

  async getEffectiveProgress(chapterId: string): Promise<number> {
    const progress = await this.getChapterProgress(chapterId);
    if (!progress) {
      return 0;
    }
    return Math.max(progress.scrollPercent, progress.tickPercent);
  }

  async updateChapterProgress(chapterId: string, progress: Partial<ChapterProgress>): Promise<ChapterProgress> {
    const existing = this.chapterProgress.get(chapterId);
    
    // Explicitly ignore tickPercent from the passed progress (belt-and-suspenders safety)
    const { tickPercent, ...progressWithoutTick } = progress;
    
    const updated: ChapterProgress = {
      chapterId,
      scrollPercent: 0,
      tickPercent: 0,
      completedSections: [],
      audioPosition: 0,
      audioSpeed: 1.0,
      audioVoiceName: undefined,
      audioVoiceModelId: undefined,
      isAudioPlaying: false,
      ...existing,
      ...progressWithoutTick,
      lastReadAt: Date.now(),
    };
    this.chapterProgress.set(chapterId, updated);

    // Auto-unlock features based on effective progress
    await this.autoUnlockFeatures(chapterId);

    return updated;
  }

  async markSectionAsRead(chapterId: string, sectionId: string): Promise<ChapterProgress> {
    // Validate sectionId exists
    const section = await this.getSectionById(sectionId);
    if (!section) {
      throw new Error("Section not found");
    }

    // Validate section belongs to the chapter
    if (section.chapterId !== chapterId) {
      throw new Error("Section does not belong to this chapter");
    }

    const existing = this.chapterProgress.get(chapterId) || {
      chapterId,
      scrollPercent: 0,
      tickPercent: 0,
      completedSections: [],
      lastReadAt: Date.now(),
      audioPosition: 0,
      audioSpeed: 1.0,
      audioVoiceName: undefined,
      audioVoiceModelId: undefined,
      isAudioPlaying: false
    };

    const completedSections = existing.completedSections.includes(sectionId)
      ? existing.completedSections
      : [...existing.completedSections, sectionId];

    // Get all sections for this chapter
    const chapterSections = Array.from(this.sections.values()).filter(
      (section) => section.chapterId === chapterId
    );
    const totalSections = chapterSections.length;

    // Only count completed sections that actually belong to this chapter
    const validCompletedSections = completedSections.filter(sectionId => {
      const section = this.sections.get(sectionId);
      return section && section.chapterId === chapterId;
    });

    // Calculate tickPercent and clamp to max of 100
    const tickPercent = totalSections > 0 
      ? Math.min((validCompletedSections.length / totalSections) * 100, 100)
      : 0;

    const updated: ChapterProgress = {
      ...existing,
      completedSections,
      tickPercent,
      lastReadAt: Date.now(),
    };

    this.chapterProgress.set(chapterId, updated);

    // Auto-unlock features based on effective progress
    await this.autoUnlockFeatures(chapterId);

    return updated;
  }

  private async autoUnlockFeatures(chapterId: string): Promise<void> {
    const effectiveProgress = await this.getEffectiveProgress(chapterId);
    const chapterFeatures = await this.getChapterFeatures(chapterId);

    for (const feature of chapterFeatures) {
      if (!feature.isUnlocked && effectiveProgress >= feature.unlockAtPercent) {
        const updated = { ...feature, isUnlocked: true };
        this.features.set(feature.id, updated);
      }
    }
  }

  // Feature methods
  async getChapterFeatures(chapterId: string): Promise<Feature[]> {
    return Array.from(this.features.values()).filter(
      (feature) => feature.chapterId === chapterId
    );
  }

  async unlockFeature(featureId: string): Promise<Feature> {
    const feature = this.features.get(featureId);
    if (!feature) {
      throw new Error(`Feature with id ${featureId} not found`);
    }

    // Validate that the user has sufficient progress to unlock
    const effectiveProgress = await this.getEffectiveProgress(feature.chapterId);
    if (effectiveProgress < feature.unlockAtPercent) {
      throw new Error(
        `Insufficient progress to unlock feature. Required: ${feature.unlockAtPercent}%, Current: ${effectiveProgress}%`
      );
    }

    const updated = { ...feature, isUnlocked: true };
    this.features.set(featureId, updated);
    return updated;
  }

  async pinFeature(featureId: string, pinned: boolean): Promise<Feature> {
    const feature = this.features.get(featureId);
    if (!feature) {
      throw new Error(`Feature with id ${featureId} not found`);
    }
    const updated = { ...feature, isPinned: pinned };
    this.features.set(featureId, updated);
    return updated;
  }

  async getPinnedFeatures(): Promise<Feature[]> {
    return Array.from(this.features.values()).filter((feature) => feature.isPinned);
  }

  // Section methods
  async getChapterSections(chapterId: string): Promise<Section[]> {
    return Array.from(this.sections.values())
      .filter((section) => section.chapterId === chapterId)
      .sort((a, b) => a.order - b.order);
  }

  async getSectionById(sectionId: string): Promise<Section | null> {
    return this.sections.get(sectionId) || null;
  }

  // Tool Response methods
  async saveToolResponse(chapterId: string, toolId: string, responses: Record<string, string | boolean>): Promise<ToolResponseData> {
    const key = `${chapterId}-${toolId}`;
    const toolResponse: ToolResponseData = {
      chapterId,
      toolId,
      responses,
      lastUpdated: Date.now()
    };
    this.toolResponses.set(key, toolResponse);
    return toolResponse;
  }

  async getToolResponse(chapterId: string, toolId: string): Promise<ToolResponseData | null> {
    const key = `${chapterId}-${toolId}`;
    return this.toolResponses.get(key) || null;
  }

  async getAllToolResponses(chapterId: string): Promise<ToolResponseData[]> {
    return Array.from(this.toolResponses.values())
      .filter((response) => response.chapterId === chapterId);
  }

  // AI Conversation methods
  async saveConversationMessage(chapterId: string, message: Omit<ConversationMessage, "id">): Promise<ConversationMessage> {
    const newMessage: ConversationMessage = {
      ...message,
      id: randomUUID()
    };

    const existing = this.conversations.get(chapterId);
    if (existing) {
      existing.messages.push(newMessage);
      existing.updatedAt = Date.now();
      this.conversations.set(chapterId, existing);
    } else {
      const newConversation: ChapterConversation = {
        chapterId,
        messages: [newMessage],
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      this.conversations.set(chapterId, newConversation);
    }

    return newMessage;
  }

  async getChapterConversation(chapterId: string): Promise<ChapterConversation | null> {
    return this.conversations.get(chapterId) || null;
  }

  async getAllConversations(): Promise<ChapterConversation[]> {
    return Array.from(this.conversations.values())
      .filter(conv => conv.messages.length > 0)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async clearConversation(chapterId: string): Promise<void> {
    this.conversations.delete(chapterId);
  }

  // Highlight methods
  async createHighlight(highlight: Omit<Highlight, "id" | "createdAt" | "updatedAt">): Promise<Highlight> {
    const id = randomUUID();
    const now = Date.now();
    const newHighlight: Highlight = {
      ...highlight,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.highlights.set(id, newHighlight);
    return newHighlight;
  }

  async getHighlights(chapterId: string): Promise<Highlight[]> {
    return Array.from(this.highlights.values())
      .filter((highlight) => highlight.chapterId === chapterId)
      .sort((a, b) => a.startOffset - b.startOffset);
  }

  async updateHighlight(id: string, updates: Partial<Highlight>): Promise<Highlight> {
    const existing = this.highlights.get(id);
    if (!existing) {
      throw new Error(`Highlight with id ${id} not found`);
    }
    const updated: Highlight = {
      ...existing,
      color: updates.color ?? existing.color,
      text: updates.text ?? existing.text,
      startOffset: updates.startOffset ?? existing.startOffset,
      endOffset: updates.endOffset ?? existing.endOffset,
      updatedAt: Date.now()
    };
    this.highlights.set(id, updated);
    return updated;
  }

  async deleteHighlight(id: string): Promise<void> {
    if (!this.highlights.has(id)) {
      throw new Error(`Highlight with id ${id} not found`);
    }
    this.highlights.delete(id);
  }

  // Note methods
  async createNote(note: Omit<Note, "id" | "createdAt" | "updatedAt">): Promise<Note> {
    const id = randomUUID();
    const now = Date.now();
    const newNote: Note = {
      ...note,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.notes.set(id, newNote);
    return newNote;
  }

  async getNotes(chapterId?: string): Promise<Note[]> {
    const allNotes = Array.from(this.notes.values());
    if (chapterId) {
      return allNotes
        .filter((note) => note.chapterId === chapterId)
        .sort((a, b) => b.createdAt - a.createdAt);
    }
    return allNotes.sort((a, b) => b.createdAt - a.createdAt);
  }

  async updateNote(id: string, updates: Partial<Note>): Promise<Note> {
    const existing = this.notes.get(id);
    if (!existing) {
      throw new Error(`Note with id ${id} not found`);
    }
    const updated: Note = {
      ...existing,
      content: updates.content ?? existing.content,
      selectedText: updates.selectedText !== undefined ? updates.selectedText : existing.selectedText,
      highlightId: updates.highlightId !== undefined ? updates.highlightId : existing.highlightId,
      startOffset: updates.startOffset !== undefined ? updates.startOffset : existing.startOffset,
      endOffset: updates.endOffset !== undefined ? updates.endOffset : existing.endOffset,
      updatedAt: Date.now()
    };
    this.notes.set(id, updated);
    return updated;
  }

  async deleteNote(id: string): Promise<void> {
    if (!this.notes.has(id)) {
      throw new Error(`Note with id ${id} not found`);
    }
    this.notes.delete(id);
  }

  // Bookmark methods
  async createBookmark(bookmark: Omit<Bookmark, "id" | "createdAt">): Promise<Bookmark> {
    const id = randomUUID();
    const newBookmark: Bookmark = {
      ...bookmark,
      id,
      createdAt: Date.now()
    };
    this.bookmarks.set(id, newBookmark);
    return newBookmark;
  }

  async getBookmarks(chapterId: string): Promise<Bookmark[]> {
    return Array.from(this.bookmarks.values())
      .filter((bookmark) => bookmark.chapterId === chapterId)
      .sort((a, b) => a.position - b.position);
  }

  async deleteBookmark(id: string): Promise<void> {
    if (!this.bookmarks.has(id)) {
      throw new Error(`Bookmark with id ${id} not found`);
    }
    this.bookmarks.delete(id);
  }

  // Flashcard methods
  async createFlashcard(flashcard: Omit<Flashcard, "id" | "createdAt" | "updatedAt">): Promise<Flashcard> {
    const id = randomUUID();
    const now = Date.now();
    const newFlashcard: Flashcard = {
      ...flashcard,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.flashcards.set(id, newFlashcard);
    return newFlashcard;
  }

  async getFlashcards(chapterId?: string): Promise<Flashcard[]> {
    const allFlashcards = Array.from(this.flashcards.values());
    if (chapterId) {
      return allFlashcards
        .filter((flashcard) => flashcard.chapterId === chapterId)
        .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
    }
    return allFlashcards.sort((a, b) => a.nextReviewAt - b.nextReviewAt);
  }

  async updateFlashcard(id: string, updates: Partial<Flashcard>): Promise<Flashcard> {
    const existing = this.flashcards.get(id);
    if (!existing) {
      throw new Error(`Flashcard with id ${id} not found`);
    }
    const updated: Flashcard = {
      ...existing,
      front: updates.front ?? existing.front,
      back: updates.back ?? existing.back,
      sourceText: updates.sourceText !== undefined ? updates.sourceText : existing.sourceText,
      masteryLevel: updates.masteryLevel ?? existing.masteryLevel,
      nextReviewAt: updates.nextReviewAt ?? existing.nextReviewAt,
      reviewCount: updates.reviewCount ?? existing.reviewCount,
      lastReviewedAt: updates.lastReviewedAt !== undefined ? updates.lastReviewedAt : existing.lastReviewedAt,
      updatedAt: Date.now()
    };
    this.flashcards.set(id, updated);
    return updated;
  }

  async deleteFlashcard(id: string): Promise<void> {
    if (!this.flashcards.has(id)) {
      throw new Error(`Flashcard with id ${id} not found`);
    }
    this.flashcards.delete(id);
  }

  // Drawing methods
  async createDrawing(drawing: Omit<Drawing, "id" | "createdAt">): Promise<Drawing> {
    const id = randomUUID();
    const newDrawing: Drawing = {
      ...drawing,
      id,
      createdAt: Date.now()
    };
    this.drawings.set(id, newDrawing);
    return newDrawing;
  }

  async getDrawings(chapterId: string): Promise<Drawing[]> {
    return Array.from(this.drawings.values())
      .filter((drawing) => drawing.chapterId === chapterId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async deleteDrawing(id: string): Promise<void> {
    if (!this.drawings.has(id)) {
      throw new Error(`Drawing with id ${id} not found`);
    }
    this.drawings.delete(id);
  }

  // Voice Model methods
  async createVoiceModel(voiceModel: Omit<VoiceModel, "id" | "createdAt" | "updatedAt">): Promise<VoiceModel> {
    const id = randomUUID();
    const now = Date.now();
    const newVoiceModel: VoiceModel = {
      ...voiceModel,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.voiceModels.set(id, newVoiceModel);
    return newVoiceModel;
  }

  async getVoiceModel(id: string): Promise<VoiceModel | null> {
    return this.voiceModels.get(id) || null;
  }

  async getVoiceModels(): Promise<VoiceModel[]> {
    return Array.from(this.voiceModels.values())
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async updateVoiceModel(id: string, updates: Partial<VoiceModel>): Promise<VoiceModel> {
    const existing = this.voiceModels.get(id);
    if (!existing) {
      throw new Error(`Voice model with id ${id} not found`);
    }
    const updated: VoiceModel = {
      ...existing,
      ...updates,
      updatedAt: Date.now()
    };
    this.voiceModels.set(id, updated);
    return updated;
  }

  async deleteVoiceModel(id: string): Promise<void> {
    if (!this.voiceModels.has(id)) {
      throw new Error(`Voice model with id ${id} not found`);
    }
    this.voiceModels.delete(id);
  }

  // Want methods
  async createWant(want: InsertWant): Promise<Want> {
    const id = randomUUID();
    const now = Date.now();
    const newWant: Want = {
      ...want,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.wants.set(id, newWant);
    return newWant;
  }

  async getWants(chapterId: string): Promise<Want[]> {
    return Array.from(this.wants.values())
      .filter((want) => want.chapterId === chapterId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async getWant(id: string): Promise<Want | null> {
    return this.wants.get(id) || null;
  }

  async updateWant(id: string, updates: Partial<Want>): Promise<Want> {
    const existing = this.wants.get(id);
    if (!existing) {
      throw new Error(`Want with id ${id} not found`);
    }
    const updated: Want = {
      ...existing,
      ...updates,
      updatedAt: Date.now()
    };
    this.wants.set(id, updated);
    return updated;
  }

  async deleteWant(id: string): Promise<void> {
    if (!this.wants.has(id)) {
      throw new Error(`Want with id ${id} not found`);
    }
    this.wants.delete(id);
  }

  // Action Log methods
  async createActionLog(actionLog: InsertActionLog): Promise<ActionLog> {
    const id = randomUUID();
    const newActionLog: ActionLog = {
      ...actionLog,
      id,
      createdAt: Date.now()
    };
    this.actionLogs.set(id, newActionLog);
    return newActionLog;
  }

  async getActionLogs(wantId: string): Promise<ActionLog[]> {
    return Array.from(this.actionLogs.values())
      .filter((log) => log.wantId === wantId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async deleteActionLog(id: string): Promise<void> {
    if (!this.actionLogs.has(id)) {
      throw new Error(`Action log with id ${id} not found`);
    }
    this.actionLogs.delete(id);
  }

  // Reframe methods
  async createReframe(reframe: InsertReframe): Promise<Reframe> {
    const id = randomUUID();
    const newReframe: Reframe = {
      ...reframe,
      id,
      createdAt: Date.now()
    };
    this.reframes.set(id, newReframe);
    return newReframe;
  }

  async getReframes(wantId: string): Promise<Reframe[]> {
    return Array.from(this.reframes.values())
      .filter((reframe) => reframe.wantId === wantId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async deleteReframe(id: string): Promise<void> {
    if (!this.reframes.has(id)) {
      throw new Error(`Reframe with id ${id} not found`);
    }
    this.reframes.delete(id);
  }

  // Impossible Replacement methods
  async createImpossibleReplacement(replacement: InsertImpossibleReplacement): Promise<ImpossibleReplacement> {
    const id = randomUUID();
    const newReplacement: ImpossibleReplacement = {
      ...replacement,
      id,
      createdAt: Date.now()
    };
    this.impossibleReplacements.set(id, newReplacement);
    return newReplacement;
  }

  async getImpossibleReplacement(wantId: string): Promise<ImpossibleReplacement | null> {
    return Array.from(this.impossibleReplacements.values())
      .find((replacement) => replacement.wantId === wantId) || null;
  }

  async deleteImpossibleReplacement(id: string): Promise<void> {
    if (!this.impossibleReplacements.has(id)) {
      throw new Error(`Impossible replacement with id ${id} not found`);
    }
    this.impossibleReplacements.delete(id);
  }

  // Six Step Formula methods
  async createSixStepFormula(formula: import("@shared/schema").InsertSixStepFormula): Promise<import("@shared/schema").SixStepFormula> {
    const id = randomUUID();
    const now = Date.now();
    const newFormula: import("@shared/schema").SixStepFormula = {
      ...formula,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.sixStepFormulas.set(id, newFormula);
    return newFormula;
  }

  async getSixStepFormula(wantId: string): Promise<import("@shared/schema").SixStepFormula | null> {
    return Array.from(this.sixStepFormulas.values())
      .find((formula) => formula.wantId === wantId) || null;
  }

  async updateSixStepFormula(id: string, updates: Partial<import("@shared/schema").SixStepFormula>): Promise<import("@shared/schema").SixStepFormula> {
    const existing = this.sixStepFormulas.get(id);
    if (!existing) {
      throw new Error(`Six step formula with id ${id} not found`);
    }
    const updated: import("@shared/schema").SixStepFormula = {
      ...existing,
      ...updates,
      updatedAt: Date.now()
    };
    this.sixStepFormulas.set(id, updated);
    return updated;
  }

  async deleteSixStepFormula(id: string): Promise<void> {
    if (!this.sixStepFormulas.has(id)) {
      throw new Error(`Six step formula with id ${id} not found`);
    }
    this.sixStepFormulas.delete(id);
  }

  // Visualization Log methods
  async createVisualizationLog(log: import("@shared/schema").InsertVisualizationLog): Promise<import("@shared/schema").VisualizationLog> {
    const id = randomUUID();
    const newLog: import("@shared/schema").VisualizationLog = {
      ...log,
      id,
      createdAt: Date.now()
    };
    this.visualizationLogs.set(id, newLog);
    return newLog;
  }

  async getVisualizationLogs(wantId: string): Promise<import("@shared/schema").VisualizationLog[]> {
    return Array.from(this.visualizationLogs.values())
      .filter((log) => log.wantId === wantId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async deleteVisualizationLog(id: string): Promise<void> {
    if (!this.visualizationLogs.has(id)) {
      throw new Error(`Visualization log with id ${id} not found`);
    }
    this.visualizationLogs.delete(id);
  }

  // Voice Affirmation methods
  async createVoiceAffirmation(affirmation: import("@shared/schema").InsertVoiceAffirmation): Promise<import("@shared/schema").VoiceAffirmation> {
    const id = randomUUID();
    const newAffirmation: import("@shared/schema").VoiceAffirmation = {
      ...affirmation,
      id,
      createdAt: Date.now()
    };
    this.voiceAffirmations.set(id, newAffirmation);
    return newAffirmation;
  }

  async getVoiceAffirmations(wantId: string): Promise<import("@shared/schema").VoiceAffirmation[]> {
    return Array.from(this.voiceAffirmations.values())
      .filter((affirmation) => affirmation.wantId === wantId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async deleteVoiceAffirmation(id: string): Promise<void> {
    if (!this.voiceAffirmations.has(id)) {
      throw new Error(`Voice affirmation with id ${id} not found`);
    }
    this.voiceAffirmations.delete(id);
  }

  // Milestone methods
  async createMilestone(milestone: import("@shared/schema").InsertMilestone): Promise<import("@shared/schema").Milestone> {
    const id = randomUUID();
    const now = Date.now();
    const newMilestone: import("@shared/schema").Milestone = {
      ...milestone,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.milestones.set(id, newMilestone);
    return newMilestone;
  }

  async getMilestones(wantId: string): Promise<import("@shared/schema").Milestone[]> {
    return Array.from(this.milestones.values())
      .filter((milestone) => milestone.wantId === wantId)
      .sort((a, b) => a.order - b.order);
  }

  async updateMilestone(id: string, updates: Partial<import("@shared/schema").Milestone>): Promise<import("@shared/schema").Milestone> {
    const existing = this.milestones.get(id);
    if (!existing) {
      throw new Error(`Milestone with id ${id} not found`);
    }
    const updated: import("@shared/schema").Milestone = {
      ...existing,
      ...updates,
      updatedAt: Date.now()
    };
    this.milestones.set(id, updated);
    return updated;
  }

  async deleteMilestone(id: string): Promise<void> {
    if (!this.milestones.has(id)) {
      throw new Error(`Milestone with id ${id} not found`);
    }
    this.milestones.delete(id);
  }

  // Self Analysis Response methods
  async createSelfAnalysisResponse(response: import("@shared/schema").InsertSelfAnalysisResponse): Promise<import("@shared/schema").SelfAnalysisResponse> {
    const id = randomUUID();
    const newResponse: import("@shared/schema").SelfAnalysisResponse = {
      ...response,
      id,
      createdAt: Date.now()
    };
    this.selfAnalysisResponses.set(id, newResponse);
    return newResponse;
  }

  async getSelfAnalysisResponses(wantId: string): Promise<import("@shared/schema").SelfAnalysisResponse[]> {
    return Array.from(this.selfAnalysisResponses.values())
      .filter((response) => response.wantId === wantId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async deleteSelfAnalysisResponse(id: string): Promise<void> {
    if (!this.selfAnalysisResponses.has(id)) {
      throw new Error(`Self analysis response with id ${id} not found`);
    }
    this.selfAnalysisResponses.delete(id);
  }

  // Burned Boat methods
  async createBurnedBoat(boat: import("@shared/schema").InsertBurnedBoat): Promise<import("@shared/schema").BurnedBoat> {
    const id = randomUUID();
    const newBoat: import("@shared/schema").BurnedBoat = {
      ...boat,
      id,
      createdAt: Date.now()
    };
    this.burnedBoats.set(id, newBoat);
    return newBoat;
  }

  async getBurnedBoats(wantId: string): Promise<import("@shared/schema").BurnedBoat[]> {
    return Array.from(this.burnedBoats.values())
      .filter((boat) => boat.wantId === wantId)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async deleteBurnedBoat(id: string): Promise<void> {
    if (!this.burnedBoats.has(id)) {
      throw new Error(`Burned boat with id ${id} not found`);
    }
    this.burnedBoats.delete(id);
  }

  // Story Bookmarks
  async createStoryBookmark(bookmark: InsertStoryBookmark): Promise<StoryBookmark> {
    const id = randomUUID();
    const newBookmark: StoryBookmark = {
      ...bookmark,
      id,
      createdAt: Date.now()
    };
    this.storyBookmarks.set(id, newBookmark);
    return newBookmark;
  }

  async getStoryBookmarks(chapterId: string, userId?: string): Promise<StoryBookmark[]> {
    return Array.from(this.storyBookmarks.values())
      .filter((bookmark) => bookmark.chapterId === chapterId && (!userId || bookmark.userId === userId))
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async deleteStoryBookmark(id: string): Promise<void> {
    if (!this.storyBookmarks.has(id)) {
      throw new Error(`Story bookmark with id ${id} not found`);
    }
    this.storyBookmarks.delete(id);
  }

  // Story Reflections
  async createStoryReflection(reflection: InsertStoryReflection): Promise<StoryReflection> {
    const id = randomUUID();
    const now = Date.now();
    const newReflection: StoryReflection = {
      ...reflection,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.storyReflections.set(id, newReflection);
    return newReflection;
  }

  async getStoryReflections(chapterId: string, userId?: string): Promise<StoryReflection[]> {
    return Array.from(this.storyReflections.values())
      .filter((reflection) => reflection.chapterId === chapterId && (!userId || reflection.userId === userId))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async getStoryReflection(id: string): Promise<StoryReflection | null> {
    return this.storyReflections.get(id) || null;
  }

  async updateStoryReflection(id: string, updates: Partial<StoryReflection>): Promise<StoryReflection> {
    const existing = this.storyReflections.get(id);
    if (!existing) {
      throw new Error(`Story reflection with id ${id} not found`);
    }
    const updated: StoryReflection = {
      ...existing,
      ...updates,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: Date.now()
    };
    this.storyReflections.set(id, updated);
    return updated;
  }

  async deleteStoryReflection(id: string): Promise<void> {
    if (!this.storyReflections.has(id)) {
      throw new Error(`Story reflection with id ${id} not found`);
    }
    this.storyReflections.delete(id);
  }

  // Vision Boards
  async createVisionBoard(visionBoard: InsertVisionBoard): Promise<VisionBoard> {
    const id = randomUUID();
    const now = Date.now();
    const newVisionBoard: VisionBoard = {
      ...visionBoard,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.visionBoards.set(id, newVisionBoard);
    return newVisionBoard;
  }

  async getVisionBoard(wantId: string): Promise<VisionBoard | null> {
    return Array.from(this.visionBoards.values()).find((board) => board.wantId === wantId) || null;
  }

  async updateVisionBoard(id: string, updates: Partial<VisionBoard>): Promise<VisionBoard> {
    const existing = this.visionBoards.get(id);
    if (!existing) {
      throw new Error(`Vision board with id ${id} not found`);
    }
    const updated: VisionBoard = {
      ...existing,
      ...updates,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: Date.now()
    };
    this.visionBoards.set(id, updated);
    return updated;
  }

  async deleteVisionBoard(id: string): Promise<void> {
    if (!this.visionBoards.has(id)) {
      throw new Error(`Vision board with id ${id} not found`);
    }
    this.visionBoards.delete(id);
  }
}

import { db } from "./db";
import { eq, and, desc, asc, sql as drizzleSql } from "drizzle-orm";
import * as schema from "@shared/schema";

export class DbStorage implements IStorage {
  private isInitialized = false;
  private mem: MemStorage = new MemStorage();

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    const chaptersData = parseAllChapters();
    
    for (const [chapterId, chapterData] of Array.from(chaptersData.entries())) {
      for (const section of chapterData.sections) {
        const existing = await db.query.sections.findFirst({
          where: eq(schema.sections.id, section.id)
        });
        
        if (!existing) {
          await db.insert(schema.sections).values({
            id: section.id,
            chapterId: section.chapterId,
            title: section.title,
            content: section.content,
            order: section.order
          });
        }
      }
    }

    for (const feature of thinkAndGrowRichFeatures) {
      const existing = await db.query.features.findFirst({
        where: eq(schema.features.id, feature.id)
      });
      
      if (!existing) {
        await db.insert(schema.features).values({
          id: feature.id,
          chapterId: feature.chapterId,
          title: feature.title,
          description: feature.description,
          type: feature.type as "read" | "insights" | "tools" | "ai-coach",
          unlockAtPercent: feature.unlockAtPercent,
          isUnlocked: feature.isUnlocked,
          isPinned: feature.isPinned
        });
      }
    }

    const builtinVoices: VoiceModel[] = [
      {
        id: 'builtin-narrator-1',
        name: 'Professional Narrator',
        type: 'builtin',
        audioPath: '',
        modelPath: 'builtin/narrator-professional',
        status: 'ready',
        duration: 0,
        isActive: false,
        description: 'Clear, professional voice ideal for audiobook narration',
        language: 'en-US',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      {
        id: 'builtin-narrator-2',
        name: 'Warm Reader',
        type: 'builtin',
        audioPath: '',
        modelPath: 'builtin/narrator-warm',
        status: 'ready',
        duration: 0,
        isActive: false,
        description: 'Warm, engaging voice perfect for self-help books',
        language: 'en-US',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      {
        id: 'builtin-narrator-3',
        name: 'Deep Voice',
        type: 'builtin',
        audioPath: '',
        modelPath: 'builtin/narrator-deep',
        status: 'ready',
        duration: 0,
        isActive: false,
        description: 'Deep, authoritative voice for impactful reading',
        language: 'en-US',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }
    ];

    for (const voice of builtinVoices) {
      const existing = await db.query.voiceModels.findFirst({
        where: eq(schema.voiceModels.id, voice.id)
      });
      
      if (!existing) {
        await db.insert(schema.voiceModels).values({
          id: voice.id,
          userId: voice.userId,
          name: voice.name,
          type: voice.type as 'trained' | 'builtin' | 'imported',
          audioPath: voice.audioPath,
          modelPath: voice.modelPath,
          status: voice.status as 'recording' | 'uploaded' | 'training' | 'ready' | 'failed',
          duration: voice.duration,
          isActive: voice.isActive,
          description: voice.description,
          originalFileName: voice.originalFileName,
          language: voice.language,
          createdAt: new Date(voice.createdAt),
          updatedAt: new Date(voice.updatedAt)
        });
      }
    }

    this.isInitialized = true;
  }

  async getUser(id: string): Promise<User | undefined> {
    const user = await db.query.users.findFirst({
      where: eq(schema.users.id, id)
    });
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const user = await db.query.users.findFirst({
      where: eq(schema.users.username, username)
    });
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(schema.users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getChapterProgress(chapterId: string): Promise<ChapterProgress | null> {
    const progress = await db.query.chapterProgress.findFirst({
      where: eq(schema.chapterProgress.chapterId, chapterId)
    });
    
    if (!progress) return null;
    
    return {
      chapterId: progress.chapterId,
      userId: progress.userId ?? undefined,
      scrollPercent: progress.scrollPercent,
      tickPercent: progress.tickPercent,
      completedSections: progress.completedSections,
      lastReadAt: progress.lastReadAt.getTime(),
      audioPosition: progress.audioPosition,
      audioSpeed: progress.audioSpeed,
      audioVoiceName: progress.audioVoiceName ?? undefined,
      audioVoiceModelId: progress.audioVoiceModelId ?? undefined,
      isAudioPlaying: progress.isAudioPlaying
    };
  }

  async getOrCreateChapterProgress(chapterId: string): Promise<ChapterProgress> {
    const existing = await this.getChapterProgress(chapterId);
    if (existing) return existing;

    const [progress] = await db.insert(schema.chapterProgress)
      .values({
        chapterId,
        scrollPercent: 0,
        tickPercent: 0,
        completedSections: [],
        lastReadAt: new Date(),
        audioPosition: 0,
        audioSpeed: 1.0,
        audioVoiceName: null,
        audioVoiceModelId: null,
        isAudioPlaying: false
      })
      .returning();

    return {
      chapterId: progress.chapterId,
      userId: progress.userId ?? undefined,
      scrollPercent: progress.scrollPercent,
      tickPercent: progress.tickPercent,
      completedSections: progress.completedSections,
      lastReadAt: progress.lastReadAt.getTime(),
      audioPosition: progress.audioPosition,
      audioSpeed: progress.audioSpeed,
      audioVoiceName: progress.audioVoiceName ?? undefined,
      audioVoiceModelId: progress.audioVoiceModelId ?? undefined,
      isAudioPlaying: progress.isAudioPlaying
    };
  }

  async getEffectiveProgress(chapterId: string): Promise<number> {
    const progress = await this.getChapterProgress(chapterId);
    if (!progress) return 0;
    return Math.max(progress.scrollPercent, progress.tickPercent);
  }

  async updateChapterProgress(chapterId: string, progress: Partial<ChapterProgress>): Promise<ChapterProgress> {
    const { tickPercent, ...progressWithoutTick } = progress;
    
    const existing = await this.getChapterProgress(chapterId);
    
    const updateData: any = {
      lastReadAt: new Date()
    };
    
    if (progressWithoutTick.scrollPercent !== undefined) updateData.scrollPercent = progressWithoutTick.scrollPercent;
    if (progressWithoutTick.audioPosition !== undefined) updateData.audioPosition = progressWithoutTick.audioPosition;
    if (progressWithoutTick.audioSpeed !== undefined) updateData.audioSpeed = progressWithoutTick.audioSpeed;
    if (progressWithoutTick.audioVoiceName !== undefined) updateData.audioVoiceName = progressWithoutTick.audioVoiceName ?? null;
    if (progressWithoutTick.audioVoiceModelId !== undefined) updateData.audioVoiceModelId = progressWithoutTick.audioVoiceModelId ?? null;
    if (progressWithoutTick.isAudioPlaying !== undefined) updateData.isAudioPlaying = progressWithoutTick.isAudioPlaying;
    if (progressWithoutTick.completedSections !== undefined) updateData.completedSections = progressWithoutTick.completedSections;

    if (existing) {
      const [updated] = await db.update(schema.chapterProgress)
        .set(updateData)
        .where(eq(schema.chapterProgress.chapterId, chapterId))
        .returning();
        
      await this.autoUnlockFeatures(chapterId);
      
      return {
        chapterId: updated.chapterId,
        userId: updated.userId ?? undefined,
        scrollPercent: updated.scrollPercent,
        tickPercent: updated.tickPercent,
        completedSections: updated.completedSections,
        lastReadAt: updated.lastReadAt.getTime(),
        audioPosition: updated.audioPosition,
        audioSpeed: updated.audioSpeed,
        audioVoiceName: updated.audioVoiceName ?? undefined,
        audioVoiceModelId: updated.audioVoiceModelId ?? undefined,
        isAudioPlaying: updated.isAudioPlaying
      };
    } else {
      return await this.getOrCreateChapterProgress(chapterId);
    }
  }

  async markSectionAsRead(chapterId: string, sectionId: string): Promise<ChapterProgress> {
    const section = await this.getSectionById(sectionId);
    if (!section) {
      throw new Error("Section not found");
    }

    if (section.chapterId !== chapterId) {
      throw new Error("Section does not belong to this chapter");
    }

    let progress = await this.getChapterProgress(chapterId);
    if (!progress) {
      progress = await this.getOrCreateChapterProgress(chapterId);
    }

    const completedSections = progress.completedSections.includes(sectionId)
      ? progress.completedSections
      : [...progress.completedSections, sectionId];

    const chapterSections = await this.getChapterSections(chapterId);
    const totalSections = chapterSections.length;

    const validCompletedSections = completedSections.filter(id => {
      return chapterSections.some(s => s.id === id);
    });

    const tickPercent = totalSections > 0 
      ? Math.min((validCompletedSections.length / totalSections) * 100, 100)
      : 0;

    const [updated] = await db.update(schema.chapterProgress)
      .set({
        completedSections,
        tickPercent,
        lastReadAt: new Date()
      })
      .where(eq(schema.chapterProgress.chapterId, chapterId))
      .returning();

    await this.autoUnlockFeatures(chapterId);

    return {
      chapterId: updated.chapterId,
      userId: updated.userId ?? undefined,
      scrollPercent: updated.scrollPercent,
      tickPercent: updated.tickPercent,
      completedSections: updated.completedSections,
      lastReadAt: updated.lastReadAt.getTime(),
      audioPosition: updated.audioPosition,
      audioSpeed: updated.audioSpeed,
      audioVoiceName: updated.audioVoiceName ?? undefined,
      audioVoiceModelId: updated.audioVoiceModelId ?? undefined,
      isAudioPlaying: updated.isAudioPlaying
    };
  }

  private async autoUnlockFeatures(chapterId: string): Promise<void> {
    const effectiveProgress = await this.getEffectiveProgress(chapterId);
    const chapterFeatures = await this.getChapterFeatures(chapterId);

    for (const feature of chapterFeatures) {
      if (!feature.isUnlocked && effectiveProgress >= feature.unlockAtPercent) {
        await db.update(schema.features)
          .set({ isUnlocked: true })
          .where(eq(schema.features.id, feature.id));
      }
    }
  }

  async getChapterFeatures(chapterId: string): Promise<Feature[]> {
    const features = await db.query.features.findMany({
      where: eq(schema.features.chapterId, chapterId)
    });
    
    return features.map(f => ({
      id: f.id,
      chapterId: f.chapterId,
      title: f.title,
      description: f.description,
      type: f.type as "read" | "insights" | "tools" | "ai-coach",
      unlockAtPercent: f.unlockAtPercent,
      isUnlocked: f.isUnlocked,
      isPinned: f.isPinned
    }));
  }

  async unlockFeature(featureId: string): Promise<Feature> {
    const feature = await db.query.features.findFirst({
      where: eq(schema.features.id, featureId)
    });
    
    if (!feature) {
      throw new Error(`Feature with id ${featureId} not found`);
    }

    const effectiveProgress = await this.getEffectiveProgress(feature.chapterId);
    if (effectiveProgress < feature.unlockAtPercent) {
      throw new Error(
        `Insufficient progress to unlock feature. Required: ${feature.unlockAtPercent}%, Current: ${effectiveProgress}%`
      );
    }

    const [updated] = await db.update(schema.features)
      .set({ isUnlocked: true })
      .where(eq(schema.features.id, featureId))
      .returning();

    return {
      id: updated.id,
      chapterId: updated.chapterId,
      title: updated.title,
      description: updated.description,
      type: updated.type as "read" | "insights" | "tools" | "ai-coach",
      unlockAtPercent: updated.unlockAtPercent,
      isUnlocked: updated.isUnlocked,
      isPinned: updated.isPinned
    };
  }

  async pinFeature(featureId: string, pinned: boolean): Promise<Feature> {
    const feature = await db.query.features.findFirst({
      where: eq(schema.features.id, featureId)
    });
    
    if (!feature) {
      throw new Error(`Feature with id ${featureId} not found`);
    }

    const [updated] = await db.update(schema.features)
      .set({ isPinned: pinned })
      .where(eq(schema.features.id, featureId))
      .returning();

    return {
      id: updated.id,
      chapterId: updated.chapterId,
      title: updated.title,
      description: updated.description,
      type: updated.type as "read" | "insights" | "tools" | "ai-coach",
      unlockAtPercent: updated.unlockAtPercent,
      isUnlocked: updated.isUnlocked,
      isPinned: updated.isPinned
    };
  }

  async getPinnedFeatures(): Promise<Feature[]> {
    const features = await db.query.features.findMany({
      where: eq(schema.features.isPinned, true)
    });
    
    return features.map(f => ({
      id: f.id,
      chapterId: f.chapterId,
      title: f.title,
      description: f.description,
      type: f.type as "read" | "insights" | "tools" | "ai-coach",
      unlockAtPercent: f.unlockAtPercent,
      isUnlocked: f.isUnlocked,
      isPinned: f.isPinned
    }));
  }

  async getChapterSections(chapterId: string): Promise<Section[]> {
    const sections = await db.query.sections.findMany({
      where: eq(schema.sections.chapterId, chapterId),
      orderBy: [asc(schema.sections.order)]
    });
    
    return sections;
  }

  async getSectionById(sectionId: string): Promise<Section | null> {
    const section = await db.query.sections.findFirst({
      where: eq(schema.sections.id, sectionId)
    });
    
    return section || null;
  }

  async saveToolResponse(chapterId: string, toolId: string, responses: Record<string, string | boolean>): Promise<ToolResponseData> {
    const existing = await db.query.toolResponses.findFirst({
      where: and(
        eq(schema.toolResponses.chapterId, chapterId),
        eq(schema.toolResponses.toolId, toolId)
      )
    });

    if (existing) {
      const [updated] = await db.update(schema.toolResponses)
        .set({
          responses,
          lastUpdated: new Date()
        })
        .where(eq(schema.toolResponses.id, existing.id))
        .returning();
        
      return {
        chapterId: updated.chapterId,
        toolId: updated.toolId,
        responses: updated.responses as Record<string, string | boolean>,
        lastUpdated: updated.lastUpdated.getTime()
      };
    } else {
      const [created] = await db.insert(schema.toolResponses)
        .values({
          chapterId,
          toolId,
          responses,
          lastUpdated: new Date()
        })
        .returning();
        
      return {
        chapterId: created.chapterId,
        toolId: created.toolId,
        responses: created.responses as Record<string, string | boolean>,
        lastUpdated: created.lastUpdated.getTime()
      };
    }
  }

  async getToolResponse(chapterId: string, toolId: string): Promise<ToolResponseData | null> {
    const response = await db.query.toolResponses.findFirst({
      where: and(
        eq(schema.toolResponses.chapterId, chapterId),
        eq(schema.toolResponses.toolId, toolId)
      )
    });
    
    if (!response) return null;
    
    return {
      chapterId: response.chapterId,
      toolId: response.toolId,
      responses: response.responses as Record<string, string | boolean>,
      lastUpdated: response.lastUpdated.getTime()
    };
  }

  async getAllToolResponses(chapterId: string): Promise<ToolResponseData[]> {
    const responses = await db.query.toolResponses.findMany({
      where: eq(schema.toolResponses.chapterId, chapterId)
    });
    
    return responses.map(r => ({
      chapterId: r.chapterId,
      toolId: r.toolId,
      responses: r.responses as Record<string, string | boolean>,
      lastUpdated: r.lastUpdated.getTime()
    }));
  }

  async saveConversationMessage(chapterId: string, message: Omit<ConversationMessage, "id">): Promise<ConversationMessage> {
    const newMessage: ConversationMessage = {
      ...message,
      id: randomUUID()
    };

    const existing = await db.query.conversations.findFirst({
      where: eq(schema.conversations.chapterId, chapterId)
    });

    if (existing) {
      const messages = (existing.messages as ConversationMessage[]) || [];
      messages.push(newMessage);
      
      await db.update(schema.conversations)
        .set({
          messages,
          updatedAt: new Date()
        })
        .where(eq(schema.conversations.chapterId, chapterId));
    } else {
      await db.insert(schema.conversations)
        .values({
          chapterId,
          messages: [newMessage],
          createdAt: new Date(),
          updatedAt: new Date()
        });
    }

    return newMessage;
  }

  async getChapterConversation(chapterId: string): Promise<ChapterConversation | null> {
    const conversation = await db.query.conversations.findFirst({
      where: eq(schema.conversations.chapterId, chapterId)
    });
    
    if (!conversation) return null;
    
    return {
      chapterId: conversation.chapterId,
      messages: (conversation.messages as ConversationMessage[]) || [],
      createdAt: conversation.createdAt.getTime(),
      updatedAt: conversation.updatedAt.getTime()
    };
  }

  async getAllConversations(): Promise<ChapterConversation[]> {
    const conversations = await db.query.conversations.findMany({
      orderBy: [desc(schema.conversations.updatedAt)]
    });
    
    return conversations
      .map(c => ({
        chapterId: c.chapterId,
        messages: (c.messages as ConversationMessage[]) || [],
        createdAt: c.createdAt.getTime(),
        updatedAt: c.updatedAt.getTime()
      }))
      .filter(c => c.messages.length > 0);
  }

  async clearConversation(chapterId: string): Promise<void> {
    await db.delete(schema.conversations)
      .where(eq(schema.conversations.chapterId, chapterId));
  }

  async createHighlight(highlight: Omit<Highlight, "id" | "createdAt" | "updatedAt">): Promise<Highlight> {
    const [created] = await db.insert(schema.highlights)
      .values({
        userId: highlight.userId ?? null,
        bookId: highlight.bookId,
        chapterId: highlight.chapterId,
        sectionId: highlight.sectionId,
        text: highlight.text,
        color: highlight.color,
        startOffset: highlight.startOffset,
        endOffset: highlight.endOffset,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      userId: created.userId ?? undefined,
      bookId: created.bookId,
      chapterId: created.chapterId,
      sectionId: created.sectionId,
      text: created.text,
      color: created.color as "yellow" | "green" | "blue" | "pink",
      startOffset: created.startOffset,
      endOffset: created.endOffset,
      createdAt: created.createdAt.getTime(),
      updatedAt: created.updatedAt.getTime()
    };
  }

  async getHighlights(chapterId: string): Promise<Highlight[]> {
    const highlights = await db.query.highlights.findMany({
      where: eq(schema.highlights.chapterId, chapterId),
      orderBy: [asc(schema.highlights.startOffset)]
    });
    
    return highlights.map(h => ({
      id: h.id,
      userId: h.userId ?? undefined,
      bookId: h.bookId,
      chapterId: h.chapterId,
      sectionId: h.sectionId,
      text: h.text,
      color: h.color as "yellow" | "green" | "blue" | "pink",
      startOffset: h.startOffset,
      endOffset: h.endOffset,
      createdAt: h.createdAt.getTime(),
      updatedAt: h.updatedAt.getTime()
    }));
  }

  async updateHighlight(id: string, updates: Partial<Highlight>): Promise<Highlight> {
    const existing = await db.query.highlights.findFirst({
      where: eq(schema.highlights.id, id)
    });
    
    if (!existing) {
      throw new Error(`Highlight with id ${id} not found`);
    }

    const [updated] = await db.update(schema.highlights)
      .set({
        color: updates.color ?? existing.color,
        text: updates.text ?? existing.text,
        startOffset: updates.startOffset ?? existing.startOffset,
        endOffset: updates.endOffset ?? existing.endOffset,
        updatedAt: new Date()
      })
      .where(eq(schema.highlights.id, id))
      .returning();
      
    return {
      id: updated.id,
      userId: updated.userId ?? undefined,
      bookId: updated.bookId,
      chapterId: updated.chapterId,
      sectionId: updated.sectionId,
      text: updated.text,
      color: updated.color as "yellow" | "green" | "blue" | "pink",
      startOffset: updated.startOffset,
      endOffset: updated.endOffset,
      createdAt: updated.createdAt.getTime(),
      updatedAt: updated.updatedAt.getTime()
    };
  }

  async deleteHighlight(id: string): Promise<void> {
    const result = await db.delete(schema.highlights)
      .where(eq(schema.highlights.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Highlight with id ${id} not found`);
    }
  }

  async createNote(note: Omit<Note, "id" | "createdAt" | "updatedAt">): Promise<Note> {
    const [created] = await db.insert(schema.notes)
      .values({
        userId: note.userId ?? null,
        bookId: note.bookId,
        chapterId: note.chapterId,
        sectionId: note.sectionId,
        selectedText: note.selectedText ?? null,
        content: note.content,
        highlightId: note.highlightId ?? null,
        startOffset: note.startOffset ?? null,
        endOffset: note.endOffset ?? null,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      userId: created.userId ?? undefined,
      bookId: created.bookId,
      chapterId: created.chapterId,
      sectionId: created.sectionId,
      selectedText: created.selectedText ?? undefined,
      content: created.content,
      highlightId: created.highlightId ?? undefined,
      startOffset: created.startOffset ?? undefined,
      endOffset: created.endOffset ?? undefined,
      createdAt: created.createdAt.getTime(),
      updatedAt: created.updatedAt.getTime()
    };
  }

  async getNotes(chapterId?: string): Promise<Note[]> {
    const notes = chapterId
      ? await db.query.notes.findMany({
          where: eq(schema.notes.chapterId, chapterId),
          orderBy: [desc(schema.notes.createdAt)]
        })
      : await db.query.notes.findMany({
          orderBy: [desc(schema.notes.createdAt)]
        });
    
    return notes.map(n => ({
      id: n.id,
      userId: n.userId ?? undefined,
      bookId: n.bookId,
      chapterId: n.chapterId,
      sectionId: n.sectionId,
      selectedText: n.selectedText ?? undefined,
      content: n.content,
      highlightId: n.highlightId ?? undefined,
      startOffset: n.startOffset ?? undefined,
      endOffset: n.endOffset ?? undefined,
      createdAt: n.createdAt.getTime(),
      updatedAt: n.updatedAt.getTime()
    }));
  }

  async updateNote(id: string, updates: Partial<Note>): Promise<Note> {
    const existing = await db.query.notes.findFirst({
      where: eq(schema.notes.id, id)
    });
    
    if (!existing) {
      throw new Error(`Note with id ${id} not found`);
    }

    const [updated] = await db.update(schema.notes)
      .set({
        content: updates.content ?? existing.content,
        selectedText: updates.selectedText !== undefined ? (updates.selectedText ?? null) : existing.selectedText,
        highlightId: updates.highlightId !== undefined ? (updates.highlightId ?? null) : existing.highlightId,
        startOffset: updates.startOffset !== undefined ? (updates.startOffset ?? null) : existing.startOffset,
        endOffset: updates.endOffset !== undefined ? (updates.endOffset ?? null) : existing.endOffset,
        updatedAt: new Date()
      })
      .where(eq(schema.notes.id, id))
      .returning();
      
    return {
      id: updated.id,
      userId: updated.userId ?? undefined,
      bookId: updated.bookId,
      chapterId: updated.chapterId,
      sectionId: updated.sectionId,
      selectedText: updated.selectedText ?? undefined,
      content: updated.content,
      highlightId: updated.highlightId ?? undefined,
      startOffset: updated.startOffset ?? undefined,
      endOffset: updated.endOffset ?? undefined,
      createdAt: updated.createdAt.getTime(),
      updatedAt: updated.updatedAt.getTime()
    };
  }

  async deleteNote(id: string): Promise<void> {
    const result = await db.delete(schema.notes)
      .where(eq(schema.notes.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Note with id ${id} not found`);
    }
  }

  async createBookmark(bookmark: Omit<Bookmark, "id" | "createdAt">): Promise<Bookmark> {
    const [created] = await db.insert(schema.bookmarks)
      .values({
        userId: bookmark.userId ?? null,
        bookId: bookmark.bookId,
        chapterId: bookmark.chapterId,
        sectionId: bookmark.sectionId,
        label: bookmark.label,
        text: bookmark.text ?? null,
        position: bookmark.position,
        createdAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      userId: created.userId ?? undefined,
      bookId: created.bookId,
      chapterId: created.chapterId,
      sectionId: created.sectionId,
      label: created.label,
      text: created.text ?? undefined,
      position: created.position,
      createdAt: created.createdAt.getTime()
    };
  }

  async getBookmarks(chapterId: string): Promise<Bookmark[]> {
    const bookmarks = await db.query.bookmarks.findMany({
      where: eq(schema.bookmarks.chapterId, chapterId),
      orderBy: [asc(schema.bookmarks.position)]
    });
    
    return bookmarks.map(b => ({
      id: b.id,
      userId: b.userId ?? undefined,
      bookId: b.bookId,
      chapterId: b.chapterId,
      sectionId: b.sectionId,
      label: b.label,
      text: b.text ?? undefined,
      position: b.position,
      createdAt: b.createdAt.getTime()
    }));
  }

  async deleteBookmark(id: string): Promise<void> {
    const result = await db.delete(schema.bookmarks)
      .where(eq(schema.bookmarks.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Bookmark with id ${id} not found`);
    }
  }

  async createFlashcard(flashcard: Omit<Flashcard, "id" | "createdAt" | "updatedAt">): Promise<Flashcard> {
    const [created] = await db.insert(schema.flashcards)
      .values({
        userId: flashcard.userId ?? null,
        bookId: flashcard.bookId,
        chapterId: flashcard.chapterId,
        sectionId: flashcard.sectionId ?? null,
        front: flashcard.front,
        back: flashcard.back,
        sourceText: flashcard.sourceText ?? null,
        masteryLevel: flashcard.masteryLevel,
        nextReviewAt: new Date(flashcard.nextReviewAt),
        reviewCount: flashcard.reviewCount,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastReviewedAt: flashcard.lastReviewedAt ? new Date(flashcard.lastReviewedAt) : null
      })
      .returning();
      
    return {
      id: created.id,
      userId: created.userId ?? undefined,
      bookId: created.bookId,
      chapterId: created.chapterId,
      sectionId: created.sectionId ?? undefined,
      front: created.front,
      back: created.back,
      sourceText: created.sourceText ?? undefined,
      masteryLevel: created.masteryLevel,
      nextReviewAt: created.nextReviewAt.getTime(),
      reviewCount: created.reviewCount,
      createdAt: created.createdAt.getTime(),
      updatedAt: created.updatedAt.getTime(),
      lastReviewedAt: created.lastReviewedAt?.getTime()
    };
  }

  async getFlashcards(chapterId?: string): Promise<Flashcard[]> {
    const flashcards = chapterId
      ? await db.query.flashcards.findMany({
          where: eq(schema.flashcards.chapterId, chapterId),
          orderBy: [asc(schema.flashcards.nextReviewAt)]
        })
      : await db.query.flashcards.findMany({
          orderBy: [asc(schema.flashcards.nextReviewAt)]
        });
    
    return flashcards.map(f => ({
      id: f.id,
      userId: f.userId ?? undefined,
      bookId: f.bookId,
      chapterId: f.chapterId,
      sectionId: f.sectionId ?? undefined,
      front: f.front,
      back: f.back,
      sourceText: f.sourceText ?? undefined,
      masteryLevel: f.masteryLevel,
      nextReviewAt: f.nextReviewAt.getTime(),
      reviewCount: f.reviewCount,
      createdAt: f.createdAt.getTime(),
      updatedAt: f.updatedAt.getTime(),
      lastReviewedAt: f.lastReviewedAt?.getTime()
    }));
  }

  async updateFlashcard(id: string, updates: Partial<Flashcard>): Promise<Flashcard> {
    const existing = await db.query.flashcards.findFirst({
      where: eq(schema.flashcards.id, id)
    });
    
    if (!existing) {
      throw new Error(`Flashcard with id ${id} not found`);
    }

    const updateData: any = {
      updatedAt: new Date()
    };
    
    if (updates.front !== undefined) updateData.front = updates.front;
    if (updates.back !== undefined) updateData.back = updates.back;
    if (updates.sourceText !== undefined) updateData.sourceText = updates.sourceText ?? null;
    if (updates.masteryLevel !== undefined) updateData.masteryLevel = updates.masteryLevel;
    if (updates.nextReviewAt !== undefined) updateData.nextReviewAt = new Date(updates.nextReviewAt);
    if (updates.reviewCount !== undefined) updateData.reviewCount = updates.reviewCount;
    if (updates.lastReviewedAt !== undefined) updateData.lastReviewedAt = updates.lastReviewedAt ? new Date(updates.lastReviewedAt) : null;

    const [updated] = await db.update(schema.flashcards)
      .set(updateData)
      .where(eq(schema.flashcards.id, id))
      .returning();
      
    return {
      id: updated.id,
      userId: updated.userId ?? undefined,
      bookId: updated.bookId,
      chapterId: updated.chapterId,
      sectionId: updated.sectionId ?? undefined,
      front: updated.front,
      back: updated.back,
      sourceText: updated.sourceText ?? undefined,
      masteryLevel: updated.masteryLevel,
      nextReviewAt: updated.nextReviewAt.getTime(),
      reviewCount: updated.reviewCount,
      createdAt: updated.createdAt.getTime(),
      updatedAt: updated.updatedAt.getTime(),
      lastReviewedAt: updated.lastReviewedAt?.getTime()
    };
  }

  async deleteFlashcard(id: string): Promise<void> {
    const result = await db.delete(schema.flashcards)
      .where(eq(schema.flashcards.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Flashcard with id ${id} not found`);
    }
  }

  async createDrawing(drawing: Omit<Drawing, "id" | "createdAt">): Promise<Drawing> {
    const [created] = await db.insert(schema.drawings)
      .values({
        userId: drawing.userId ?? null,
        bookId: drawing.bookId,
        chapterId: drawing.chapterId,
        type: drawing.type,
        color: drawing.color,
        strokeWidth: drawing.strokeWidth,
        points: drawing.points,
        createdAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      userId: created.userId ?? undefined,
      bookId: created.bookId,
      chapterId: created.chapterId,
      type: created.type as "freehand" | "rectangle" | "circle" | "arrow",
      color: created.color,
      strokeWidth: created.strokeWidth,
      points: created.points as { x: number; y: number }[],
      createdAt: created.createdAt.getTime()
    };
  }

  async getDrawings(chapterId: string): Promise<Drawing[]> {
    const drawings = await db.query.drawings.findMany({
      where: eq(schema.drawings.chapterId, chapterId),
      orderBy: [desc(schema.drawings.createdAt)]
    });
    
    return drawings.map(d => ({
      id: d.id,
      userId: d.userId ?? undefined,
      bookId: d.bookId,
      chapterId: d.chapterId,
      type: d.type as "freehand" | "rectangle" | "circle" | "arrow",
      color: d.color,
      strokeWidth: d.strokeWidth,
      points: d.points as { x: number; y: number }[],
      createdAt: d.createdAt.getTime()
    }));
  }

  async deleteDrawing(id: string): Promise<void> {
    const result = await db.delete(schema.drawings)
      .where(eq(schema.drawings.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Drawing with id ${id} not found`);
    }
  }

  async createVoiceModel(voiceModel: Omit<VoiceModel, "id" | "createdAt" | "updatedAt">): Promise<VoiceModel> {
    const [created] = await db.insert(schema.voiceModels)
      .values({
        userId: voiceModel.userId ?? null,
        name: voiceModel.name,
        type: voiceModel.type,
        audioPath: voiceModel.audioPath,
        modelPath: voiceModel.modelPath ?? null,
        status: voiceModel.status,
        duration: voiceModel.duration,
        isActive: voiceModel.isActive,
        description: voiceModel.description ?? null,
        originalFileName: voiceModel.originalFileName ?? null,
        language: voiceModel.language ?? null,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      userId: created.userId ?? undefined,
      name: created.name,
      type: created.type as 'trained' | 'builtin' | 'imported',
      audioPath: created.audioPath,
      modelPath: created.modelPath ?? undefined,
      status: created.status as 'recording' | 'uploaded' | 'training' | 'ready' | 'failed',
      duration: created.duration,
      isActive: created.isActive,
      description: created.description ?? undefined,
      originalFileName: created.originalFileName ?? undefined,
      language: created.language ?? undefined,
      createdAt: created.createdAt.getTime(),
      updatedAt: created.updatedAt.getTime()
    };
  }

  async getVoiceModel(id: string): Promise<VoiceModel | null> {
    const voiceModel = await db.query.voiceModels.findFirst({
      where: eq(schema.voiceModels.id, id)
    });
    
    if (!voiceModel) return null;
    
    return {
      id: voiceModel.id,
      userId: voiceModel.userId ?? undefined,
      name: voiceModel.name,
      type: voiceModel.type as 'trained' | 'builtin' | 'imported',
      audioPath: voiceModel.audioPath,
      modelPath: voiceModel.modelPath ?? undefined,
      status: voiceModel.status as 'recording' | 'uploaded' | 'training' | 'ready' | 'failed',
      duration: voiceModel.duration,
      isActive: voiceModel.isActive,
      description: voiceModel.description ?? undefined,
      originalFileName: voiceModel.originalFileName ?? undefined,
      language: voiceModel.language ?? undefined,
      createdAt: voiceModel.createdAt.getTime(),
      updatedAt: voiceModel.updatedAt.getTime()
    };
  }

  async getVoiceModels(): Promise<VoiceModel[]> {
    const voiceModels = await db.query.voiceModels.findMany({
      orderBy: [desc(schema.voiceModels.createdAt)]
    });
    
    return voiceModels.map(v => ({
      id: v.id,
      userId: v.userId ?? undefined,
      name: v.name,
      type: v.type as 'trained' | 'builtin' | 'imported',
      audioPath: v.audioPath,
      modelPath: v.modelPath ?? undefined,
      status: v.status as 'recording' | 'uploaded' | 'training' | 'ready' | 'failed',
      duration: v.duration,
      isActive: v.isActive,
      description: v.description ?? undefined,
      originalFileName: v.originalFileName ?? undefined,
      language: v.language ?? undefined,
      createdAt: v.createdAt.getTime(),
      updatedAt: v.updatedAt.getTime()
    }));
  }

  async updateVoiceModel(id: string, updates: Partial<VoiceModel>): Promise<VoiceModel> {
    const existing = await db.query.voiceModels.findFirst({
      where: eq(schema.voiceModels.id, id)
    });
    
    if (!existing) {
      throw new Error(`Voice model with id ${id} not found`);
    }

    const updateData: any = {
      updatedAt: new Date()
    };
    
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.type !== undefined) updateData.type = updates.type;
    if (updates.audioPath !== undefined) updateData.audioPath = updates.audioPath;
    if (updates.modelPath !== undefined) updateData.modelPath = updates.modelPath ?? null;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.duration !== undefined) updateData.duration = updates.duration;
    if (updates.isActive !== undefined) updateData.isActive = updates.isActive;
    if (updates.description !== undefined) updateData.description = updates.description ?? null;
    if (updates.originalFileName !== undefined) updateData.originalFileName = updates.originalFileName ?? null;
    if (updates.language !== undefined) updateData.language = updates.language ?? null;

    const [updated] = await db.update(schema.voiceModels)
      .set(updateData)
      .where(eq(schema.voiceModels.id, id))
      .returning();
      
    return {
      id: updated.id,
      userId: updated.userId ?? undefined,
      name: updated.name,
      type: updated.type as 'trained' | 'builtin' | 'imported',
      audioPath: updated.audioPath,
      modelPath: updated.modelPath ?? undefined,
      status: updated.status as 'recording' | 'uploaded' | 'training' | 'ready' | 'failed',
      duration: updated.duration,
      isActive: updated.isActive,
      description: updated.description ?? undefined,
      originalFileName: updated.originalFileName ?? undefined,
      language: updated.language ?? undefined,
      createdAt: updated.createdAt.getTime(),
      updatedAt: updated.updatedAt.getTime()
    };
  }

  async deleteVoiceModel(id: string): Promise<void> {
    const result = await db.delete(schema.voiceModels)
      .where(eq(schema.voiceModels.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Voice model with id ${id} not found`);
    }
  }

  async createWant(want: InsertWant): Promise<Want> {
    const [created] = await db.insert(schema.wants)
      .values({
        userId: want.userId ?? null,
        chapterId: want.chapterId,
        title: want.title,
        image: want.image ?? null,
        reminderTime: want.reminderTime ?? null,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      userId: created.userId ?? undefined,
      chapterId: created.chapterId,
      title: created.title,
      image: created.image ?? undefined,
      reminderTime: created.reminderTime ?? undefined,
      createdAt: created.createdAt.getTime(),
      updatedAt: created.updatedAt.getTime()
    };
  }

  async getWants(chapterId: string): Promise<Want[]> {
    const wants = await db.query.wants.findMany({
      where: eq(schema.wants.chapterId, chapterId),
      orderBy: [desc(schema.wants.createdAt)]
    });
    
    return wants.map(w => ({
      id: w.id,
      userId: w.userId ?? undefined,
      chapterId: w.chapterId,
      title: w.title,
      image: w.image ?? undefined,
      reminderTime: w.reminderTime ?? undefined,
      createdAt: w.createdAt.getTime(),
      updatedAt: w.updatedAt.getTime()
    }));
  }

  async getWant(id: string): Promise<Want | null> {
    const want = await db.query.wants.findFirst({
      where: eq(schema.wants.id, id)
    });
    
    if (!want) return null;
    
    return {
      id: want.id,
      userId: want.userId ?? undefined,
      chapterId: want.chapterId,
      title: want.title,
      image: want.image ?? undefined,
      reminderTime: want.reminderTime ?? undefined,
      createdAt: want.createdAt.getTime(),
      updatedAt: want.updatedAt.getTime()
    };
  }

  async updateWant(id: string, updates: Partial<Want>): Promise<Want> {
    const existing = await db.query.wants.findFirst({
      where: eq(schema.wants.id, id)
    });
    
    if (!existing) {
      throw new Error(`Want with id ${id} not found`);
    }

    const updateData: any = {
      updatedAt: new Date()
    };
    
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.image !== undefined) updateData.image = updates.image ?? null;
    if (updates.reminderTime !== undefined) updateData.reminderTime = updates.reminderTime ?? null;

    const [updated] = await db.update(schema.wants)
      .set(updateData)
      .where(eq(schema.wants.id, id))
      .returning();
      
    return {
      id: updated.id,
      userId: updated.userId ?? undefined,
      chapterId: updated.chapterId,
      title: updated.title,
      image: updated.image ?? undefined,
      reminderTime: updated.reminderTime ?? undefined,
      createdAt: updated.createdAt.getTime(),
      updatedAt: updated.updatedAt.getTime()
    };
  }

  async deleteWant(id: string): Promise<void> {
    const result = await db.delete(schema.wants)
      .where(eq(schema.wants.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Want with id ${id} not found`);
    }
  }

  async createActionLog(actionLog: InsertActionLog): Promise<ActionLog> {
    const [created] = await db.insert(schema.actionLogs)
      .values({
        wantId: actionLog.wantId,
        userId: actionLog.userId ?? null,
        note: actionLog.note ?? null,
        createdAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      wantId: created.wantId,
      userId: created.userId ?? undefined,
      note: created.note ?? undefined,
      createdAt: created.createdAt.getTime()
    };
  }

  async getActionLogs(wantId: string): Promise<ActionLog[]> {
    const actionLogs = await db.query.actionLogs.findMany({
      where: eq(schema.actionLogs.wantId, wantId),
      orderBy: [desc(schema.actionLogs.createdAt)]
    });
    
    return actionLogs.map(a => ({
      id: a.id,
      wantId: a.wantId,
      userId: a.userId ?? undefined,
      note: a.note ?? undefined,
      createdAt: a.createdAt.getTime()
    }));
  }

  async deleteActionLog(id: string): Promise<void> {
    const result = await db.delete(schema.actionLogs)
      .where(eq(schema.actionLogs.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Action log with id ${id} not found`);
    }
  }

  async createReframe(reframe: InsertReframe): Promise<Reframe> {
    const [created] = await db.insert(schema.reframes)
      .values({
        wantId: reframe.wantId,
        userId: reframe.userId ?? null,
        setback: reframe.setback,
        pepTalk: reframe.pepTalk,
        createdAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      wantId: created.wantId,
      userId: created.userId ?? undefined,
      setback: created.setback,
      pepTalk: created.pepTalk,
      createdAt: created.createdAt.getTime()
    };
  }

  async getReframes(wantId: string): Promise<Reframe[]> {
    const reframes = await db.query.reframes.findMany({
      where: eq(schema.reframes.wantId, wantId),
      orderBy: [desc(schema.reframes.createdAt)]
    });
    
    return reframes.map(r => ({
      id: r.id,
      wantId: r.wantId,
      userId: r.userId ?? undefined,
      setback: r.setback,
      pepTalk: r.pepTalk,
      createdAt: r.createdAt.getTime()
    }));
  }

  async deleteReframe(id: string): Promise<void> {
    const result = await db.delete(schema.reframes)
      .where(eq(schema.reframes.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Reframe with id ${id} not found`);
    }
  }

  async createImpossibleReplacement(replacement: InsertImpossibleReplacement): Promise<ImpossibleReplacement> {
    const [created] = await db.insert(schema.impossibleReplacements)
      .values({
        wantId: replacement.wantId,
        userId: replacement.userId ?? null,
        replacementPhrase: replacement.replacementPhrase,
        createdAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      wantId: created.wantId,
      userId: created.userId ?? undefined,
      replacementPhrase: created.replacementPhrase,
      createdAt: created.createdAt.getTime()
    };
  }

  async getImpossibleReplacement(wantId: string): Promise<ImpossibleReplacement | null> {
    const replacement = await db.query.impossibleReplacements.findFirst({
      where: eq(schema.impossibleReplacements.wantId, wantId)
    });
    
    if (!replacement) return null;
    
    return {
      id: replacement.id,
      wantId: replacement.wantId,
      userId: replacement.userId ?? undefined,
      replacementPhrase: replacement.replacementPhrase,
      createdAt: replacement.createdAt.getTime()
    };
  }

  async deleteImpossibleReplacement(id: string): Promise<void> {
    const result = await db.delete(schema.impossibleReplacements)
      .where(eq(schema.impossibleReplacements.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Impossible replacement with id ${id} not found`);
    }
  }

  // Six Step Formula methods
  async createSixStepFormula(formula: import("@shared/schema").InsertSixStepFormula): Promise<import("@shared/schema").SixStepFormula> {
    const [created] = await db.insert(schema.sixStepFormulas)
      .values({
        wantId: formula.wantId,
        userId: formula.userId ?? null,
        exactAmount: formula.exactAmount,
        exchangeValue: formula.exchangeValue,
        deadline: formula.deadline,
        plan: formula.plan,
        generatedStatement: formula.generatedStatement,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      wantId: created.wantId,
      userId: created.userId ?? undefined,
      exactAmount: created.exactAmount,
      exchangeValue: created.exchangeValue,
      deadline: created.deadline,
      plan: created.plan,
      generatedStatement: created.generatedStatement,
      createdAt: created.createdAt.getTime(),
      updatedAt: created.updatedAt.getTime()
    };
  }

  async getSixStepFormula(wantId: string): Promise<import("@shared/schema").SixStepFormula | null> {
    const formula = await db.query.sixStepFormulas.findFirst({
      where: eq(schema.sixStepFormulas.wantId, wantId)
    });
    
    if (!formula) return null;
    
    return {
      id: formula.id,
      wantId: formula.wantId,
      userId: formula.userId ?? undefined,
      exactAmount: formula.exactAmount,
      exchangeValue: formula.exchangeValue,
      deadline: formula.deadline,
      plan: formula.plan,
      generatedStatement: formula.generatedStatement,
      createdAt: formula.createdAt.getTime(),
      updatedAt: formula.updatedAt.getTime()
    };
  }

  async updateSixStepFormula(id: string, updates: Partial<import("@shared/schema").SixStepFormula>): Promise<import("@shared/schema").SixStepFormula> {
    const [updated] = await db.update(schema.sixStepFormulas)
      .set({
        exactAmount: updates.exactAmount,
        exchangeValue: updates.exchangeValue,
        deadline: updates.deadline,
        plan: updates.plan,
        generatedStatement: updates.generatedStatement,
        updatedAt: new Date()
      })
      .where(eq(schema.sixStepFormulas.id, id))
      .returning();
      
    if (!updated) {
      throw new Error(`Six step formula with id ${id} not found`);
    }
    
    return {
      id: updated.id,
      wantId: updated.wantId,
      userId: updated.userId ?? undefined,
      exactAmount: updated.exactAmount,
      exchangeValue: updated.exchangeValue,
      deadline: updated.deadline,
      plan: updated.plan,
      generatedStatement: updated.generatedStatement,
      createdAt: updated.createdAt.getTime(),
      updatedAt: updated.updatedAt.getTime()
    };
  }

  async deleteSixStepFormula(id: string): Promise<void> {
    const result = await db.delete(schema.sixStepFormulas)
      .where(eq(schema.sixStepFormulas.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Six step formula with id ${id} not found`);
    }
  }

  // Visualization Log methods
  async createVisualizationLog(log: import("@shared/schema").InsertVisualizationLog): Promise<import("@shared/schema").VisualizationLog> {
    const [created] = await db.insert(schema.visualizationLogs)
      .values({
        wantId: log.wantId,
        userId: log.userId ?? null,
        duration: log.duration,
        visualizationNotes: log.visualizationNotes,
        sensoryDetails: log.sensoryDetails ?? null,
        createdAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      wantId: created.wantId,
      userId: created.userId ?? undefined,
      duration: created.duration,
      visualizationNotes: created.visualizationNotes,
      sensoryDetails: created.sensoryDetails ?? undefined,
      createdAt: created.createdAt.getTime()
    };
  }

  async getVisualizationLogs(wantId: string): Promise<import("@shared/schema").VisualizationLog[]> {
    const logs = await db.query.visualizationLogs.findMany({
      where: eq(schema.visualizationLogs.wantId, wantId),
      orderBy: desc(schema.visualizationLogs.createdAt)
    });
    
    return logs.map(log => ({
      id: log.id,
      wantId: log.wantId,
      userId: log.userId ?? undefined,
      duration: log.duration,
      visualizationNotes: log.visualizationNotes,
      sensoryDetails: log.sensoryDetails ?? undefined,
      createdAt: log.createdAt.getTime()
    }));
  }

  async deleteVisualizationLog(id: string): Promise<void> {
    const result = await db.delete(schema.visualizationLogs)
      .where(eq(schema.visualizationLogs.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Visualization log with id ${id} not found`);
    }
  }

  // Voice Affirmation methods
  async createVoiceAffirmation(affirmation: import("@shared/schema").InsertVoiceAffirmation): Promise<import("@shared/schema").VoiceAffirmation> {
    const [created] = await db.insert(schema.voiceAffirmations)
      .values({
        wantId: affirmation.wantId,
        userId: affirmation.userId ?? null,
        audioUrl: affirmation.audioUrl,
        transcription: affirmation.transcription ?? null,
        emotionScore: affirmation.emotionScore,
        volumeVariance: affirmation.volumeVariance ?? null,
        pitchLift: affirmation.pitchLift ?? null,
        aiSuggestion: affirmation.aiSuggestion ?? null,
        createdAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      wantId: created.wantId,
      userId: created.userId ?? undefined,
      audioUrl: created.audioUrl,
      transcription: created.transcription ?? undefined,
      emotionScore: created.emotionScore,
      volumeVariance: created.volumeVariance ?? undefined,
      pitchLift: created.pitchLift ?? undefined,
      aiSuggestion: created.aiSuggestion ?? undefined,
      createdAt: created.createdAt.getTime()
    };
  }

  async getVoiceAffirmations(wantId: string): Promise<import("@shared/schema").VoiceAffirmation[]> {
    const affirmations = await db.query.voiceAffirmations.findMany({
      where: eq(schema.voiceAffirmations.wantId, wantId),
      orderBy: desc(schema.voiceAffirmations.createdAt)
    });
    
    return affirmations.map(affirmation => ({
      id: affirmation.id,
      wantId: affirmation.wantId,
      userId: affirmation.userId ?? undefined,
      audioUrl: affirmation.audioUrl,
      transcription: affirmation.transcription ?? undefined,
      emotionScore: affirmation.emotionScore,
      volumeVariance: affirmation.volumeVariance ?? undefined,
      pitchLift: affirmation.pitchLift ?? undefined,
      aiSuggestion: affirmation.aiSuggestion ?? undefined,
      createdAt: affirmation.createdAt.getTime()
    }));
  }

  async deleteVoiceAffirmation(id: string): Promise<void> {
    const result = await db.delete(schema.voiceAffirmations)
      .where(eq(schema.voiceAffirmations.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Voice affirmation with id ${id} not found`);
    }
  }

  // Milestone methods
  async createMilestone(milestone: import("@shared/schema").InsertMilestone): Promise<import("@shared/schema").Milestone> {
    const [created] = await db.insert(schema.milestones)
      .values({
        wantId: milestone.wantId,
        userId: milestone.userId ?? null,
        title: milestone.title,
        targetDate: milestone.targetDate ?? null,
        isCompleted: milestone.isCompleted,
        order: milestone.order,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      wantId: created.wantId,
      userId: created.userId ?? undefined,
      title: created.title,
      targetDate: created.targetDate ?? undefined,
      isCompleted: created.isCompleted,
      order: created.order,
      createdAt: created.createdAt.getTime(),
      updatedAt: created.updatedAt.getTime()
    };
  }

  async getMilestones(wantId: string): Promise<import("@shared/schema").Milestone[]> {
    const milestones = await db.query.milestones.findMany({
      where: eq(schema.milestones.wantId, wantId),
      orderBy: asc(schema.milestones.order)
    });
    
    return milestones.map(milestone => ({
      id: milestone.id,
      wantId: milestone.wantId,
      userId: milestone.userId ?? undefined,
      title: milestone.title,
      targetDate: milestone.targetDate ?? undefined,
      isCompleted: milestone.isCompleted,
      order: milestone.order,
      createdAt: milestone.createdAt.getTime(),
      updatedAt: milestone.updatedAt.getTime()
    }));
  }

  async updateMilestone(id: string, updates: Partial<import("@shared/schema").Milestone>): Promise<import("@shared/schema").Milestone> {
    const [updated] = await db.update(schema.milestones)
      .set({
        title: updates.title,
        targetDate: updates.targetDate ?? null,
        isCompleted: updates.isCompleted,
        order: updates.order,
        updatedAt: new Date()
      })
      .where(eq(schema.milestones.id, id))
      .returning();
      
    if (!updated) {
      throw new Error(`Milestone with id ${id} not found`);
    }
    
    return {
      id: updated.id,
      wantId: updated.wantId,
      userId: updated.userId ?? undefined,
      title: updated.title,
      targetDate: updated.targetDate ?? undefined,
      isCompleted: updated.isCompleted,
      order: updated.order,
      createdAt: updated.createdAt.getTime(),
      updatedAt: updated.updatedAt.getTime()
    };
  }

  async deleteMilestone(id: string): Promise<void> {
    const result = await db.delete(schema.milestones)
      .where(eq(schema.milestones.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Milestone with id ${id} not found`);
    }
  }

  // Self Analysis Response methods
  async createSelfAnalysisResponse(response: import("@shared/schema").InsertSelfAnalysisResponse): Promise<import("@shared/schema").SelfAnalysisResponse> {
    const [created] = await db.insert(schema.selfAnalysisResponses)
      .values({
        wantId: response.wantId,
        userId: response.userId ?? null,
        questionId: response.questionId,
        questionText: response.questionText,
        response: response.response,
        createdAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      wantId: created.wantId,
      userId: created.userId ?? undefined,
      questionId: created.questionId,
      questionText: created.questionText,
      response: created.response,
      createdAt: created.createdAt.getTime()
    };
  }

  async getSelfAnalysisResponses(wantId: string): Promise<import("@shared/schema").SelfAnalysisResponse[]> {
    const responses = await db.query.selfAnalysisResponses.findMany({
      where: eq(schema.selfAnalysisResponses.wantId, wantId),
      orderBy: desc(schema.selfAnalysisResponses.createdAt)
    });
    
    return responses.map(response => ({
      id: response.id,
      wantId: response.wantId,
      userId: response.userId ?? undefined,
      questionId: response.questionId,
      questionText: response.questionText,
      response: response.response,
      createdAt: response.createdAt.getTime()
    }));
  }

  async deleteSelfAnalysisResponse(id: string): Promise<void> {
    const result = await db.delete(schema.selfAnalysisResponses)
      .where(eq(schema.selfAnalysisResponses.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Self analysis response with id ${id} not found`);
    }
  }

  // Burned Boat methods
  async createBurnedBoat(boat: import("@shared/schema").InsertBurnedBoat): Promise<import("@shared/schema").BurnedBoat> {
    const [created] = await db.insert(schema.burnedBoats)
      .values({
        wantId: boat.wantId,
        userId: boat.userId ?? null,
        backupPlan: boat.backupPlan,
        commitment: boat.commitment ?? null,
        createdAt: new Date()
      })
      .returning();
      
    return {
      id: created.id,
      wantId: created.wantId,
      userId: created.userId ?? undefined,
      backupPlan: created.backupPlan,
      commitment: created.commitment ?? undefined,
      createdAt: created.createdAt.getTime()
    };
  }

  async getBurnedBoats(wantId: string): Promise<import("@shared/schema").BurnedBoat[]> {
    const boats = await db.query.burnedBoats.findMany({
      where: eq(schema.burnedBoats.wantId, wantId),
      orderBy: desc(schema.burnedBoats.createdAt)
    });
    
    return boats.map(boat => ({
      id: boat.id,
      wantId: boat.wantId,
      userId: boat.userId ?? undefined,
      backupPlan: boat.backupPlan,
      commitment: boat.commitment ?? undefined,
      createdAt: boat.createdAt.getTime()
    }));
  }

  async deleteBurnedBoat(id: string): Promise<void> {
    const result = await db.delete(schema.burnedBoats)
      .where(eq(schema.burnedBoats.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Burned boat with id ${id} not found`);
    }
  }

  // Story Bookmarks - Using MemStorage (no DB table yet)
  async createStoryBookmark(bookmark: InsertStoryBookmark): Promise<StoryBookmark> {
    return this.mem.createStoryBookmark(bookmark);
  }

  async getStoryBookmarks(chapterId: string, userId?: string): Promise<StoryBookmark[]> {
    return this.mem.getStoryBookmarks(chapterId, userId);
  }

  async deleteStoryBookmark(id: string): Promise<void> {
    return this.mem.deleteStoryBookmark(id);
  }

  // Story Reflections - Using MemStorage (no DB table yet)
  async createStoryReflection(reflection: InsertStoryReflection): Promise<StoryReflection> {
    return this.mem.createStoryReflection(reflection);
  }

  async getStoryReflections(chapterId: string, userId?: string): Promise<StoryReflection[]> {
    return this.mem.getStoryReflections(chapterId, userId);
  }

  async getStoryReflection(id: string): Promise<StoryReflection | null> {
    return this.mem.getStoryReflection(id);
  }

  async updateStoryReflection(id: string, updates: Partial<StoryReflection>): Promise<StoryReflection> {
    return this.mem.updateStoryReflection(id, updates);
  }

  async deleteStoryReflection(id: string): Promise<void> {
    return this.mem.deleteStoryReflection(id);
  }

  // Vision Boards - Using MemStorage (no DB table yet)
  async createVisionBoard(visionBoard: InsertVisionBoard): Promise<VisionBoard> {
    return this.mem.createVisionBoard(visionBoard);
  }

  async getVisionBoard(wantId: string): Promise<VisionBoard | null> {
    return this.mem.getVisionBoard(wantId);
  }

  async updateVisionBoard(id: string, updates: Partial<VisionBoard>): Promise<VisionBoard> {
    return this.mem.updateVisionBoard(id, updates);
  }

  async deleteVisionBoard(id: string): Promise<void> {
    return this.mem.deleteVisionBoard(id);
  }
}

const dbStorage = new DbStorage();
dbStorage.initialize().catch(err => console.error('Failed to initialize database storage:', err));
export const storage = dbStorage;
