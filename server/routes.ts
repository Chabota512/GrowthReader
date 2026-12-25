import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { ttsService } from "./tts-service";
import { parseAllChapters } from "./parseChapters";
import { getChapterContext } from "./ragService";
import { queryWithContext, queryExternal } from "./geminiService";
import type { ChatMessage } from "./geminiService";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { localStorage } from "./localStorage";
import say from "say";
import { openVoiceClient } from "./openvoice-client";
import { 
  chapterInsightsMap, 
  chapterToolsMap
} from "@shared/chapterContent";

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize built-in voices if they don't exist
  const existingVoices = await storage.getVoiceModels();
  if (existingVoices.filter(v => v.type === 'builtin').length === 0) {
    // Add default built-in voices
    await storage.createVoiceModel({
      name: "Natural Voice",
      type: 'builtin',
      description: "Clear and natural-sounding voice",
      audioPath: '/builtin/natural.pth',
      duration: 0,
      status: 'ready',
      isActive: false,
    });
    
    await storage.createVoiceModel({
      name: "Professional Voice",
      type: 'builtin',
      description: "Formal and professional tone",
      audioPath: '/builtin/professional.pth',
      duration: 0,
      status: 'ready',
      isActive: false,
    });
  }

  // Validation schemas
  const uuidSchema = z.string().min(1);

  const updateProgressSchema = z.object({
    scrollPercent: z.number().min(0).max(100),
  });

  const pinFeatureSchema = z.object({
    pinned: z.boolean(),
  });

  const updateAudioStateSchema = z.object({
    audioSpeed: z.number().min(0.5).max(2.0).optional(),
    audioVoiceName: z.string().optional(),
    audioVoiceModelId: z.string().optional(),
    audioPosition: z.number().min(0).optional(),
    isAudioPlaying: z.boolean().optional(),
  });

  const createHighlightSchema = z.object({
    bookId: z.string(),
    chapterId: z.string(),
    sectionId: z.string(),
    text: z.string(),
    color: z.enum(["yellow", "green", "blue", "pink"]),
    startOffset: z.number().min(0),
    endOffset: z.number().min(0),
  });

  const updateHighlightSchema = z.object({
    color: z.enum(["yellow", "green", "blue", "pink"]).optional(),
  });

  const createNoteSchema = z.object({
    bookId: z.string(),
    chapterId: z.string(),
    sectionId: z.string(),
    content: z.string(),
    selectedText: z.string().optional(),
    highlightId: z.string().optional(),
    startOffset: z.number().optional(),
    endOffset: z.number().optional(),
  });

  const updateNoteSchema = z.object({
    content: z.string().optional(),
  });

  const createBookmarkSchema = z.object({
    bookId: z.string(),
    chapterId: z.string(),
    sectionId: z.string(),
    label: z.string(),
    text: z.string().optional(),
    position: z.number().min(0),
  });

  const createFlashcardSchema = z.object({
    bookId: z.string(),
    chapterId: z.string(),
    sectionId: z.string().optional(),
    front: z.string(),
    back: z.string(),
    sourceText: z.string().optional(),
    masteryLevel: z.number().min(0).max(5).default(0),
    nextReviewAt: z.number(),
    reviewCount: z.number().min(0).default(0),
  });

  const updateFlashcardSchema = z.object({
    front: z.string().optional(),
    back: z.string().optional(),
    masteryLevel: z.number().min(0).max(5).optional(),
    nextReviewAt: z.number().optional(),
    reviewCount: z.number().optional(),
    lastReviewedAt: z.number().optional(),
  });

  const ttsGenerateSchema = z.object({
    text: z.string().min(1).max(5000),
    voiceId: z.string().optional(),
  });

  const createWantSchema = z.object({
    chapterId: z.string(),
    title: z.string().min(1),
    image: z.string().optional(),
    reminderTime: z.string().optional(),
  });

  const updateWantSchema = z.object({
    title: z.string().min(1).optional(),
    image: z.string().optional(),
    reminderTime: z.string().optional(),
  });

  const createActionLogSchema = z.object({
    wantId: z.string(),
    note: z.string().optional(),
  });

  const createReframeSchema = z.object({
    wantId: z.string(),
    setback: z.string().min(1),
  });

  const createImpossibleReplacementSchema = z.object({
    wantId: z.string(),
    wantTitle: z.string().min(1),
  });

  const createSixStepFormulaSchema = z.object({
    wantId: z.string(),
    exactAmount: z.string().min(1),
    exchangeValue: z.string().min(1),
    deadline: z.string().min(1),
    plan: z.string().min(1),
  });

  const updateSixStepFormulaSchema = z.object({
    exactAmount: z.string().min(1).optional(),
    exchangeValue: z.string().min(1).optional(),
    deadline: z.string().min(1).optional(),
    plan: z.string().min(1).optional(),
  });

  const createVisualizationLogSchema = z.object({
    wantId: z.string(),
    duration: z.number().min(0),
    visualizationNotes: z.string().min(1),
    sensoryDetails: z.string().optional(),
  });

  const createVoiceAffirmationSchema = z.object({
    wantId: z.string(),
    audioUrl: z.string().min(1),
    transcription: z.string().optional(),
  });

  const createMilestoneSchema = z.object({
    wantId: z.string(),
    title: z.string().min(1),
    targetDate: z.string().optional(),
    order: z.number().min(0),
  });

  const updateMilestoneSchema = z.object({
    title: z.string().min(1).optional(),
    targetDate: z.string().optional(),
    isCompleted: z.boolean().optional(),
    order: z.number().min(0).optional(),
  });

  const createSelfAnalysisResponseSchema = z.object({
    wantId: z.string(),
    questionId: z.string(),
    questionText: z.string().min(1),
    response: z.string().min(1),
  });

  const createBurnedBoatSchema = z.object({
    wantId: z.string(),
    backupPlan: z.string().min(1),
    commitment: z.string().optional(),
  });

  const createStoryBookmarkSchema = z.object({
    chapterId: z.string(),
    userId: z.string().optional(),
    storyId: z.string(),
  });

  const createStoryReflectionSchema = z.object({
    chapterId: z.string(),
    userId: z.string().optional(),
    storyId: z.string(),
    reflection: z.string().min(1),
  });

  const updateStoryReflectionSchema = z.object({
    reflection: z.string().min(1).optional(),
  });

  const createVisionBoardSchema = z.object({
    wantId: z.string(),
    userId: z.string().optional(),
    images: z.array(z.object({
      id: z.string(),
      url: z.string(),
      x: z.number(),
      y: z.number(),
      width: z.number(),
      height: z.number(),
    })),
    overlayText: z.string().optional(),
  });

  const updateVisionBoardSchema = z.object({
    images: z.array(z.object({
      id: z.string(),
      url: z.string(),
      x: z.number(),
      y: z.number(),
      width: z.number(),
      height: z.number(),
    })).optional(),
    overlayText: z.string().optional(),
  });

  // New routes start here

  // Get all chapters with progress
  app.get("/api/chapters", async (req, res) => {
    const chaptersData = parseAllChapters();

    const chapters = await Promise.all(
      Array.from(chaptersData.entries()).map(async ([id, data]) => {
        const progress = await storage.getChapterProgress(id);
        const effectiveProgress = await storage.getEffectiveProgress(id);
        return {
          ...data,
          id,
          progress: progress?.scrollPercent || 0,
          effectiveProgress,
          completed: effectiveProgress >= 100,
        };
      })
    );

    res.json(chapters);
  });

  // Get glossary terms from all chapters
  app.get("/api/glossary", async (req, res) => {
    const chaptersData = parseAllChapters();
    const glossaryTerms = new Map<string, {
      word: string;
      definition: string;
      books: Array<{ title: string; author: string; count: number; chapters: string[] }>;
    }>();

    // Key terms to track (can be expanded)
    const keyTerms = [
      { word: "Autosuggestion", definition: "The hypnotic or subconscious adoption of an idea that one has originated oneself." },
      { word: "Definiteness of Purpose", definition: "Having a clear, specific goal with unwavering commitment to achieving it." },
      { word: "Faith", definition: "Complete trust in someone or something; belief without proof." },
      { word: "Mastermind", definition: "A group of like-minded individuals who work together to achieve a common goal." },
      { word: "Persistence", definition: "Continued effort to do or achieve something despite difficulties, failure, or opposition." },
      { word: "Transmutation", definition: "The transformation of one form of energy into another, particularly sexual energy into creative achievement." },
      { word: "Subconscious Mind", definition: "The part of the mind that operates below the level of conscious awareness but influences actions and feelings." },
      { word: "Specialized Knowledge", definition: "Organized and intelligently directed knowledge in a specific field, essential for success." },
      { word: "Desire", definition: "The starting point of all achievement; the burning obsession that transforms dreams into reality." },
      { word: "Imagination", definition: "The workshop of the mind where plans are created and crystallized into action." },
      { word: "Decision", definition: "The mastery of procrastination through prompt and definite action." },
      { word: "The Six Ghosts of Fear", definition: "Poverty, criticism, ill health, loss of love, old age, and death - fears that must be mastered." },
    ];

    // Count occurrences in chapters
    chaptersData.forEach((chapterData, chapterId) => {
      const chapterText = chapterData.sections.map(s => s.content).join(" ").toLowerCase();

      keyTerms.forEach(term => {
        const termLower = term.word.toLowerCase();
        const regex = new RegExp(`\\b${termLower}\\b`, 'gi');
        const matches = chapterText.match(regex);
        const count = matches ? matches.length : 0;

        if (count > 0) {
          if (!glossaryTerms.has(term.word)) {
            glossaryTerms.set(term.word, {
              word: term.word,
              definition: term.definition,
              books: []
            });
          }

          const existing = glossaryTerms.get(term.word)!;
          const bookEntry = existing.books.find(b => b.title === "Think and Grow Rich");

          if (bookEntry) {
            bookEntry.count += count;
            bookEntry.chapters.push(`Chapter ${chapterData.chapterNumber}`);
          } else {
            existing.books.push({
              title: "Think and Grow Rich",
              author: "Napoleon Hill",
              count,
              chapters: [`Chapter ${chapterData.chapterNumber}`]
            });
          }
        }
      });
    });

    const result = Array.from(glossaryTerms.values()).map((term, idx) => ({
      id: `${idx + 1}`,
      ...term
    }));

    res.json(result);
  });


  // Existing routes start here, with some refactoring

  // 1. GET /api/chapters/:chapterId/progress - Get progress for a specific chapter
  app.get("/api/chapters/:chapterId/progress", async (req, res) => {
    const { chapterId } = req.params;

    const progress = await storage.getChapterProgress(chapterId);
    const effectiveProgress = await storage.getEffectiveProgress(chapterId);

    if (!progress) {
      return res.json({
        chapterId,
        scrollPercent: 0,
        tickPercent: 0,
        completedSections: [],
        effectiveProgress: 0,
        audioPosition: 0,
        audioSpeed: 1.0,
        isAudioPlaying: false,
      });
    }

    res.json({
      ...progress,
      effectiveProgress,
    });
  });

  // 2. POST /api/chapters/:chapterId/progress - Update chapter progress
  app.post("/api/chapters/:chapterId/progress", async (req, res) => {
    const { chapterId } = req.params;
    const { scrollPercent } = req.body;

    await storage.updateChapterProgress(chapterId, { scrollPercent });

    res.json({ success: true });
  });


  // 3. POST /api/chapters/:chapterId/sections/:sectionId/mark-read - Mark a section as read
  app.post("/api/chapters/:chapterId/sections/:sectionId/mark-read", async (req, res) => {
    const { chapterId, sectionId } = req.params;

    const chaptersData = parseAllChapters();
    const chapterData = chaptersData.get(chapterId);

    if (!chapterData) {
      return res.status(404).json({ error: "Chapter not found" });
    }

    const updatedProgress = await storage.markSectionAsRead(chapterId, sectionId);
    const effectiveProgress = await storage.getEffectiveProgress(chapterId);
    const completed = effectiveProgress >= 100;

    res.json({ success: true, completed });
  });

  // 4. GET /api/chapters/:chapterId/features - Get all features for a chapter
  app.get("/api/chapters/:chapterId/features", async (req, res) => {
    const { chapterId } = req.params;

    const effectiveProgress = await storage.getEffectiveProgress(chapterId);

    const features = [
      {
        id: "audio",
        title: "Audio Narration",
        description: "Listen to chapter with AI voice",
        isUnlocked: effectiveProgress >= 0,
        unlockCondition: "Start reading",
      },
      {
        id: "notes",
        title: "Notes & Highlights",
        description: "Capture your insights",
        isUnlocked: effectiveProgress >= 0,
        unlockCondition: "Start reading",
      },
      {
        id: "ai-chat",
        title: "AI Study Guide",
        description: "Ask questions about the chapter",
        isUnlocked: effectiveProgress >= 25,
        unlockCondition: "Read 25% of chapter",
      },
      {
        id: "flashcards",
        title: "Flashcards",
        description: "Test your knowledge",
        isUnlocked: effectiveProgress >= 50,
        unlockCondition: "Read 50% of chapter",
      },
      {
        id: "insights",
        title: "Key Insights",
        description: "Chapter summary & takeaways",
        isUnlocked: effectiveProgress >= 75,
        unlockCondition: "Read 75% of chapter",
      },
    ];

    res.json(features);
  });

  // 5. POST /api/features/:featureId/unlock - Unlock a feature (This route is removed in favor of dynamic unlocking via progress)

  // 6. POST /api/features/:featureId/pin - Toggle pin status (This route is removed as pinning is handled differently now)

  // 7. GET /api/features/pinned - Get all pinned features (This route is removed as pinning is handled differently now)

  // 8. GET /api/chapters/:chapterId/sections - Get all sections for a chapter
  app.get("/api/chapters/:chapterId/sections", async (req, res) => {
    const { chapterId } = req.params;
    const chaptersData = parseAllChapters();
    const chapterData = chaptersData.get(chapterId);

    if (!chapterData) {
      return res.status(404).json({ error: "Chapter not found" });
    }

    res.json(chapterData.sections);
  });

  // 9. GET /api/chapters/:chapterId/insights - Get key insights for a chapter
  app.get("/api/chapters/:chapterId/insights", async (req, res) => {
    const { chapterId } = req.params;
    const insights = chapterInsightsMap[chapterId];

    if (!insights) {
      return res.status(404).json({ error: "Insights not found" });
    }

    res.json(insights);
  });

  // 10. GET /api/chapters/:chapterId/tools - Get practical tools for a chapter
  app.get("/api/chapters/:chapterId/tools", async (req, res) => {
    const { chapterId } = req.params;
    const tools = chapterToolsMap[chapterId];

    if (!tools) {
      return res.json([]);
    }

    res.json(tools);
  });

  // 11. POST /api/chapters/:chapterId/tools/:toolId/response - Save tool response (Removed)

  // 12. GET /api/chapters/:chapterId/tools/:toolId/response - Get tool response (Removed)

  // 13. GET /api/conversations - Get all conversations with messages
  app.get("/api/conversations", async (req, res) => {
    const conversations = await storage.getAllConversations();
    res.json(conversations);
  });

  // 13b. GET /api/conversations/:chapterId - Get AI conversation for a chapter
  app.get("/api/conversations/:chapterId", async (req, res) => {
    const { chapterId } = req.params;

    const conversation = await storage.getChapterConversation(chapterId);

    if (!conversation) {
      return res.json({
        chapterId,
        messages: [],
      });
    }

    res.json(conversation);
  });

  // 14. POST /api/chapters/:chapterId/ai-chat - Send message to AI coach (Refactored to /api/conversations/:chapterId/messages)
  app.post("/api/conversations/:chapterId/messages", async (req, res) => {
    const { chapterId } = req.params;
    const { content, useExternalKnowledge } = req.body;

    // Save user message
    const userMessage = await storage.saveConversationMessage(chapterId, {
      role: "user",
      content,
      timestamp: Date.now(),
    });

    // Get conversation history
    const conversation = await storage.getChapterConversation(chapterId);
    const chatHistory: ChatMessage[] = conversation?.messages.map(msg => ({
      role: msg.role,
      content: msg.content,
    })) || [];

    // Get AI response
    let aiResponse;
    if (useExternalKnowledge) {
      aiResponse = await queryExternal(content, chatHistory);
    } else {
      const chapterContext = getChapterContext(chapterId);
      aiResponse = await queryWithContext(content, chapterContext, chatHistory);
    }

    // Save assistant message
    const assistantMessage = await storage.saveConversationMessage(chapterId, {
      role: "assistant",
      content: aiResponse.content,
      source: aiResponse.source,
      timestamp: Date.now(),
    });

    res.json({
      userMessage,
      assistantMessage,
      aiResponse,
    });
  });

  // 15. DELETE /api/chapters/:chapterId/conversation - Clear conversation (Handled by deleting conversation and messages)
  app.delete("/api/conversations/:chapterId", async (req, res) => {
    const { chapterId } = req.params;

    await storage.clearConversation(chapterId);

    res.json({ success: true });
  });


  // 16. PATCH /api/chapters/:chapterId/audio - Update audio playback state
  app.patch("/api/chapters/:chapterId/audio", async (req, res) => {
    const { chapterId } = req.params;
    const audioState = req.body;

    await storage.updateChapterProgress(chapterId, audioState);

    res.json({ success: true });
  });

  // HIGHLIGHTS ROUTES
  // 17. POST /api/highlights - Create a new highlight
  app.post("/api/highlights", async (req, res) => {
    try {
      const validatedData = createHighlightSchema.parse(req.body);
      const highlight = await storage.createHighlight(validatedData);
      res.status(201).json(highlight);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request body", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create highlight" });
    }
  });

  // 18. GET /api/chapters/:chapterId/highlights - Get all highlights for a chapter
  app.get("/api/chapters/:chapterId/highlights", async (req, res) => {
    const { chapterId } = req.params;
    const chapterHighlights = await storage.getHighlights(chapterId);

    res.json(chapterHighlights);
  });

  // 19. PATCH /api/highlights/:highlightId - Update a highlight
  app.patch("/api/highlights/:highlightId", async (req, res) => {
    try {
      const { highlightId } = req.params;
      const validatedId = uuidSchema.parse(highlightId);
      const validatedData = updateHighlightSchema.parse(req.body);
      const updated = await storage.updateHighlight(validatedId, validatedData);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request", details: error.errors });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to update highlight" });
    }
  });

  // 20. DELETE /api/highlights/:highlightId - Delete a highlight
  app.delete("/api/highlights/:highlightId", async (req, res) => {
    try {
      const { highlightId } = req.params;
      const validatedId = uuidSchema.parse(highlightId);
      await storage.deleteHighlight(validatedId);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid highlight ID format" });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to delete highlight" });
    }
  });

  // NOTES ROUTES
  // 21. POST /api/notes - Create a new note
  app.post("/api/notes", async (req, res) => {
    try {
      const validatedData = createNoteSchema.parse(req.body);
      const note = await storage.createNote(validatedData);
      res.status(201).json(note);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request body", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create note" });
    }
  });

  // 22. GET /api/notes - Get all notes
  app.get("/api/notes", async (req, res) => {
    const allNotes = await storage.getNotes();
    res.json(allNotes);
  });

  // 23. GET /api/chapters/:chapterId/notes - Get all notes for a chapter
  app.get("/api/chapters/:chapterId/notes", async (req, res) => {
    const { chapterId } = req.params;
    const chapterNotes = await storage.getNotes(chapterId);

    res.json(chapterNotes);
  });

  // 24. PATCH /api/notes/:noteId - Update a note
  app.patch("/api/notes/:noteId", async (req, res) => {
    try {
      const { noteId } = req.params;
      const validatedId = uuidSchema.parse(noteId);
      const validatedData = updateNoteSchema.parse(req.body);
      const updated = await storage.updateNote(validatedId, validatedData);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request", details: error.errors });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to update note" });
    }
  });

  // 25. DELETE /api/notes/:noteId - Delete a note
  app.delete("/api/notes/:noteId", async (req, res) => {
    try {
      const { noteId } = req.params;
      const validatedId = uuidSchema.parse(noteId);
      await storage.deleteNote(validatedId);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid note ID format" });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to delete note" });
    }
  });

  // BOOKMARKS ROUTES
  // 26. POST /api/bookmarks - Create a new bookmark
  app.post("/api/bookmarks", async (req, res) => {
    try {
      const validatedData = createBookmarkSchema.parse(req.body);
      const bookmark = await storage.createBookmark(validatedData);
      res.status(201).json(bookmark);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request body", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create bookmark" });
    }
  });

  // 26. GET /api/chapters/:chapterId/bookmarks - Get all bookmarks for a chapter
  app.get("/api/chapters/:chapterId/bookmarks", async (req, res) => {
    try {
      const { chapterId } = req.params;
      const validatedChapterId = uuidSchema.parse(chapterId);
      const bookmarks = await storage.getBookmarks(validatedChapterId);
      res.json(bookmarks);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid chapter ID format" });
      }
      res.status(500).json({ error: "Failed to fetch bookmarks" });
    }
  });

  // 27. DELETE /api/bookmarks/:bookmarkId - Delete a bookmark
  app.delete("/api/bookmarks/:bookmarkId", async (req, res) => {
    try {
      const { bookmarkId } = req.params;
      const validatedId = uuidSchema.parse(bookmarkId);
      await storage.deleteBookmark(validatedId);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid bookmark ID format" });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to delete bookmark" });
    }
  });

  // FLASHCARDS ROUTES
  // 28. POST /api/flashcards - Create a new flashcard
  app.post("/api/flashcards", async (req, res) => {
    try {
      const validatedData = createFlashcardSchema.parse(req.body);
      const flashcard = await storage.createFlashcard(validatedData);
      res.status(201).json(flashcard);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request body", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create flashcard" });
    }
  });

  // 29. GET /api/flashcards - Get all flashcards (optionally filtered by chapter)
  app.get("/api/flashcards", async (req, res) => {
    const { chapterId } = req.query;

    const flashcards = await storage.getFlashcards(chapterId as string | undefined);

    res.json(flashcards);
  });

  // 30. PATCH /api/flashcards/:flashcardId - Update a flashcard
  app.patch("/api/flashcards/:flashcardId", async (req, res) => {
    try {
      const { flashcardId } = req.params;
      const validatedId = uuidSchema.parse(flashcardId);
      const validatedData = updateFlashcardSchema.parse(req.body);
      const updated = await storage.updateFlashcard(validatedId, validatedData);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request", details: error.errors });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to update flashcard" });
    }
  });

  // 31. DELETE /api/flashcards/:flashcardId - Delete a flashcard
  app.delete("/api/flashcards/:flashcardId", async (req, res) => {
    try {
      const { flashcardId } = req.params;
      const validatedId = uuidSchema.parse(flashcardId);
      await storage.deleteFlashcard(validatedId);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid flashcard ID format" });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to delete flashcard" });
    }
  });

  // DRAWING ROUTES
  // 32. POST /api/drawings - Create a new drawing
  app.post("/api/drawings", async (req, res) => {
    try {
      const drawingSchema = z.object({
        bookId: z.string(),
        chapterId: z.string(),
        type: z.enum(["freehand", "rectangle", "circle", "arrow"]),
        color: z.string(),
        strokeWidth: z.number(),
        points: z.array(z.object({ x: z.number(), y: z.number() }))
      });
      const validatedData = drawingSchema.parse(req.body);
      const drawing = await storage.createDrawing(validatedData);
      res.status(201).json(drawing);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request body", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create drawing" });
    }
  });

  // 33. GET /api/chapters/:chapterId/drawings - Get all drawings for a chapter
  app.get("/api/chapters/:chapterId/drawings", async (req, res) => {
    try {
      const { chapterId } = req.params;
      const validatedChapterId = uuidSchema.parse(chapterId);
      const drawings = await storage.getDrawings(validatedChapterId);
      res.json(drawings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid chapter ID format" });
      }
      res.status(500).json({ error: "Failed to fetch drawings" });
    }
  });

  // 34. DELETE /api/drawings/:drawingId - Delete a drawing
  app.delete("/api/drawings/:drawingId", async (req, res) => {
    try {
      const { drawingId } = req.params;
      const validatedId = uuidSchema.parse(drawingId);
      await storage.deleteDrawing(validatedId);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid drawing ID format" });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to delete drawing" });
    }
  });

  // VOICE MODEL ROUTES
  // 35. POST /api/voices - Create a new voice model with OpenVoice V2
  app.post("/api/voices", async (req, res) => {
    try {
      const { name, audioPath, duration } = req.body;

      // Ensure required data
      if (!audioPath || !name) {
        return res.status(400).json({ error: "Missing voice data" });
      }

      // Convert base64 audio to file
      const base64Data = audioPath.replace(/^data:audio\/[^;]+;base64,/, "");
      const voiceId = randomUUID();
      const dir = path.join(process.cwd(), "voices", voiceId);
      fs.mkdirSync(dir, { recursive: true });
      const filePath = path.join(dir, `recording.wav`);

      fs.writeFileSync(filePath, Buffer.from(base64Data, "base64"));

      const now = new Date().toISOString();
      
      // Create voice data matching VoiceModel structure
      const newVoice = {
        id: voiceId,
        name,
        type: 'trained' as const,
        audioPath: filePath,
        modelPath: filePath,
        status: 'uploaded' as const,
        duration,
        isActive: false,
        createdAt: now,
        updatedAt: now,
      };

      localStorage.saveVoice(newVoice);

      // Extract voice embedding using OpenVoice service
      const isServiceAvailable = await openVoiceClient.checkHealth();
      
      if (isServiceAvailable) {
        // Start async training process
        (async () => {
          try {
            localStorage.updateVoice(voiceId, { status: 'training' });
            
            // Extract voice embedding
            await openVoiceClient.extractVoiceEmbedding(voiceId, filePath);
            
            // Mark as ready
            localStorage.updateVoice(voiceId, { status: 'ready' });
          } catch (error) {
            console.error(`Voice training failed for ${voiceId}:`, error);
            localStorage.updateVoice(voiceId, { status: 'failed' });
          }
        })();
      } else {
        // Fallback: simulate training (without actual voice cloning)
        console.warn('OpenVoice service not available, voice will not support cloning');
        setTimeout(() => {
          localStorage.updateVoice(voiceId, { status: 'training' });
          setTimeout(() => {
            localStorage.updateVoice(voiceId, { status: 'ready' });
          }, 2000);
        }, 1000);
      }

      res.json(newVoice);
    } catch (error) {
      console.error("Voice creation error:", error);
      res.status(500).json({ error: "Failed to save voice" });
    }
  });

  // 36. GET /api/voices - Get all voice models (combines localStorage and storage)
  app.get("/api/voices", async (req, res) => {
    try {
      // Get offline trained voices from localStorage
      const localVoices = localStorage.getVoices();
      
      // Get built-in voices from storage
      const storageVoices = await storage.getVoiceModels();
      
      // Combine both sources
      const allVoices = [...storageVoices, ...localVoices];
      
      res.json(allVoices);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch voice models" });
    }
  });

  // 37. PATCH /api/voices/:voiceId - Update a voice model
  app.patch("/api/voices/:voiceId", async (req, res) => {
    try {
      const { voiceId } = req.params;
      const validatedId = uuidSchema.parse(voiceId);
      const updateSchema = z.object({
        name: z.string().min(3).max(50).optional(),
        status: z.enum(['recording', 'uploaded', 'training', 'ready', 'failed']).optional(),
        isActive: z.boolean().optional(),
      });
      const validatedData = updateSchema.parse(req.body);
      
      // Try localStorage first (for trained voices)
      const localVoice = localStorage.getVoice(validatedId);
      if (localVoice) {
        localStorage.updateVoice(validatedId, validatedData);
        const updated = localStorage.getVoice(validatedId);
        return res.json(updated);
      }
      
      // Fall back to storage (for built-in voices)
      const updated = await storage.updateVoiceModel(validatedId, validatedData);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request", details: error.errors });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to update voice model" });
    }
  });

  // 38. PATCH /api/voices/:voiceId/activate - Set a voice model as active
  app.patch("/api/voices/:voiceId/activate", async (req, res) => {
    try {
      const { voiceId } = req.params;
      const validatedId = uuidSchema.parse(voiceId);
      
      // Get all voices from both sources
      const localVoices = localStorage.getVoices();
      const storageVoices = await storage.getVoiceModels();
      const allVoices = [...localVoices, ...storageVoices];
      
      const targetVoice = allVoices.find(v => v.id === validatedId);
      
      if (!targetVoice) {
        return res.status(404).json({ error: "Voice model not found" });
      }
      
      // Deactivate all other voices in both systems
      for (const voice of localVoices.filter(v => v.id !== validatedId && v.isActive)) {
        localStorage.updateVoice(voice.id, { isActive: false });
      }
      
      for (const voice of storageVoices.filter(v => v.id !== validatedId && v.isActive)) {
        await storage.updateVoiceModel(voice.id, { isActive: false });
      }
      
      // Activate the target voice
      const isLocalVoice = localVoices.some(v => v.id === validatedId);
      if (isLocalVoice) {
        localStorage.updateVoice(validatedId, { isActive: true });
        const updated = localStorage.getVoice(validatedId);
        return res.json(updated);
      } else {
        const updated = await storage.updateVoiceModel(validatedId, { isActive: true });
        return res.json(updated);
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid voice model ID format" });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to activate voice model" });
    }
  });

  // 39. DELETE /api/voices/:voiceId - Delete a voice model
  app.delete("/api/voices/:voiceId", async (req, res) => {
    try {
      const { voiceId } = req.params;
      const validatedId = uuidSchema.parse(voiceId);
      
      // Try localStorage first (for trained voices)
      const localVoice = localStorage.getVoice(validatedId);
      if (localVoice) {
        // Delete the voice files from disk
        const voiceDir = path.join(process.cwd(), "voices", validatedId);
        if (fs.existsSync(voiceDir)) {
          fs.rmSync(voiceDir, { recursive: true, force: true });
        }
        // Delete from localStorage
        localStorage.deleteVoice(validatedId);
        return res.json({ success: true });
      }
      
      // Fall back to storage (for built-in voices)
      await storage.deleteVoiceModel(validatedId);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid voice model ID format" });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to delete voice model" });
    }
  });

  // 40. POST /api/voices/import - Import a voice model file
  app.post("/api/voices/import", async (req, res) => {
    try {
      // Note: In production, you'd use multer or similar for file upload
      // For now, we'll simulate the import process
      const importSchema = z.object({
        name: z.string().min(3).max(50),
        file: z.any(), // File would be handled by multer
      });

      // Simulated voice import - in real implementation, save the uploaded file
      const voiceModel = await storage.createVoiceModel({
        name: req.body.name || "Imported Voice",
        type: 'imported',
        audioPath: '/imported/voice_model.pth', // Placeholder
        duration: 0,
        status: 'ready',
        isActive: false,
      });

      res.status(201).json(voiceModel);
    } catch (error) {
      console.error("Voice import error:", error);
      res.status(500).json({ 
        error: "Failed to import voice model" 
      });
    }
  });

  // Want routes
  app.post("/api/wants", async (req, res) => {
    try {
      const validatedData = createWantSchema.parse(req.body);
      const want = await storage.createWant(validatedData);
      res.status(201).json(want);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid want data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create want" });
    }
  });

  app.get("/api/chapters/:chapterId/wants", async (req, res) => {
    try {
      const { chapterId } = req.params;
      const wants = await storage.getWants(chapterId);
      res.json(wants);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch wants" });
    }
  });

  app.get("/api/wants/:wantId", async (req, res) => {
    try {
      const { wantId } = req.params;
      const want = await storage.getWant(wantId);
      if (!want) {
        return res.status(404).json({ error: "Want not found" });
      }
      res.json(want);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch want" });
    }
  });

  app.patch("/api/wants/:wantId", async (req, res) => {
    try {
      const { wantId } = req.params;
      const validatedData = updateWantSchema.parse(req.body);
      const want = await storage.updateWant(wantId, validatedData);
      res.json(want);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid want data", details: error.errors });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to update want" });
    }
  });

  app.delete("/api/wants/:wantId", async (req, res) => {
    try {
      const { wantId } = req.params;
      await storage.deleteWant(wantId);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to delete want" });
    }
  });

  // Action log routes
  app.post("/api/action-logs", async (req, res) => {
    try {
      const validatedData = createActionLogSchema.parse(req.body);
      const actionLog = await storage.createActionLog(validatedData);
      res.status(201).json(actionLog);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid action log data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create action log" });
    }
  });

  app.get("/api/wants/:wantId/action-logs", async (req, res) => {
    try {
      const { wantId } = req.params;
      const actionLogs = await storage.getActionLogs(wantId);
      res.json(actionLogs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch action logs" });
    }
  });

  app.get("/api/chapters/:chapterId/wants/actions", async (req, res) => {
    try {
      const { chapterId } = req.params;
      const wants = await storage.getWants(chapterId);
      const wantIds = wants.map(w => w.id);
      
      // Get all action logs for all wants in this chapter
      const allActionLogs = await Promise.all(
        wantIds.map(wantId => storage.getActionLogs(wantId))
      );
      
      // Flatten the array of arrays
      const actionLogs = allActionLogs.flat();
      
      res.json(actionLogs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch action logs" });
    }
  });

  // Reframe routes (with AI generation)
  app.post("/api/reframes", async (req, res) => {
    try {
      const validatedData = createReframeSchema.parse(req.body);
      const { wantId, setback } = validatedData;

      const want = await storage.getWant(wantId);
      if (!want) {
        return res.status(404).json({ error: "Want not found" });
      }

      const prompt = `The user is working toward this goal: "${want.title}"

They just experienced this setback: "${setback}"

As a motivational coach inspired by Napoleon Hill's "Think and Grow Rich", provide a brief (2-3 sentences) pep-talk that reframes this setback as a hidden opportunity. Be specific, encouraging, and practical. Remind them that obstacles are often opportunities in disguise.`;

      const pepTalk = await queryExternal(prompt);

      const reframe = await storage.createReframe({
        wantId,
        setback,
        pepTalk: pepTalk.content.trim(),
      });

      res.status(201).json(reframe);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid reframe data", details: error.errors });
      }
      console.error("Reframe generation error:", error);
      res.status(500).json({ error: "Failed to generate reframe" });
    }
  });

  app.get("/api/wants/:wantId/reframes", async (req, res) => {
    try {
      const { wantId } = req.params;
      const reframes = await storage.getReframes(wantId);
      res.json(reframes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reframes" });
    }
  });

  // Impossible replacement routes (with AI generation)
  app.post("/api/impossible-replacements", async (req, res) => {
    try {
      const validatedData = createImpossibleReplacementSchema.parse(req.body);
      const { wantId, wantTitle } = validatedData;

      const prompt = `The user has this specific goal: "${wantTitle}"

They want to eliminate the word "impossible" from their mindset regarding this goal. Generate a short, powerful replacement phrase (max 8 words) that affirms their ability to achieve this specific goal. Make it personal to their goal, inspiring, and action-oriented. Return only the replacement phrase, nothing else.`;

      const replacementPhrase = await queryExternal(prompt);

      const existing = await storage.getImpossibleReplacement(wantId);
      if (existing) {
        await storage.deleteImpossibleReplacement(existing.id);
      }

      const replacement = await storage.createImpossibleReplacement({
        wantId,
        replacementPhrase: replacementPhrase.content.trim(),
      });

      res.status(201).json(replacement);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid replacement data", details: error.errors });
      }
      console.error("Impossible replacement generation error:", error);
      res.status(500).json({ error: "Failed to generate replacement phrase" });
    }
  });

  app.get("/api/wants/:wantId/impossible-replacement", async (req, res) => {
    try {
      const { wantId } = req.params;
      const replacement = await storage.getImpossibleReplacement(wantId);
      if (!replacement) {
        return res.status(404).json({ error: "Replacement not found" });
      }
      res.json(replacement);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch impossible replacement" });
    }
  });

  // Six-Step Formula routes
  app.post("/api/six-step-formulas", async (req, res) => {
    try {
      const validatedData = createSixStepFormulaSchema.parse(req.body);
      const { wantId, exactAmount, exchangeValue, deadline, plan } = validatedData;

      // Check if formula already exists for this want
      const existing = await storage.getSixStepFormula(wantId);
      if (existing) {
        await storage.deleteSixStepFormula(existing.id);
      }

      // Auto-generate statement
      const generatedStatement = `By ${deadline}, I will ${exactAmount} by providing ${exchangeValue}. My plan: ${plan}`;

      const formula = await storage.createSixStepFormula({
        wantId,
        exactAmount,
        exchangeValue,
        deadline,
        plan,
        generatedStatement,
      });

      res.status(201).json(formula);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid formula data", details: error.errors });
      }
      console.error("Six-step formula creation error:", error);
      res.status(500).json({ error: "Failed to create formula" });
    }
  });

  app.get("/api/wants/:wantId/six-step-formula", async (req, res) => {
    try {
      const { wantId } = req.params;
      const formula = await storage.getSixStepFormula(wantId);
      if (!formula) {
        return res.status(404).json({ error: "Formula not found" });
      }
      res.json(formula);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch formula" });
    }
  });

  app.patch("/api/six-step-formulas/:formulaId", async (req, res) => {
    try {
      const { formulaId } = req.params;
      const validatedData = updateSixStepFormulaSchema.parse(req.body);

      // Get current formula to merge with updates
      const currentFormula = await storage.getSixStepFormula(formulaId);
      if (!currentFormula) {
        return res.status(404).json({ error: "Formula not found" });
      }

      // Regenerate statement with updated values
      const exactAmount = validatedData.exactAmount ?? currentFormula.exactAmount;
      const exchangeValue = validatedData.exchangeValue ?? currentFormula.exchangeValue;
      const deadline = validatedData.deadline ?? currentFormula.deadline;
      const plan = validatedData.plan ?? currentFormula.plan;

      const generatedStatement = `By ${deadline}, I will ${exactAmount} by providing ${exchangeValue}. My plan: ${plan}`;

      const updated = await storage.updateSixStepFormula(formulaId, {
        ...validatedData,
        generatedStatement,
      });

      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid update data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update formula" });
    }
  });

  app.delete("/api/six-step-formulas/:formulaId", async (req, res) => {
    try {
      const { formulaId } = req.params;
      await storage.deleteSixStepFormula(formulaId);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to delete formula" });
    }
  });

  // Visualization Logs routes
  app.post("/api/visualization-logs", async (req, res) => {
    try {
      const validatedData = createVisualizationLogSchema.parse(req.body);
      const log = await storage.createVisualizationLog(validatedData);
      res.status(201).json(log);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid log data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create visualization log" });
    }
  });

  app.get("/api/wants/:wantId/visualization-logs", async (req, res) => {
    try {
      const { wantId } = req.params;
      const logs = await storage.getVisualizationLogs(wantId);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch visualization logs" });
    }
  });

  // Voice Affirmations routes (with AI emotion analysis)
  app.post("/api/voice-affirmations", async (req, res) => {
    try {
      const validatedData = createVoiceAffirmationSchema.parse(req.body);
      const { wantId, audioUrl, transcription } = validatedData;

      let emotionScore = 50;
      let volumeVariance: number | undefined = undefined;
      let pitchLift: number | undefined = undefined;
      let aiSuggestion = "";

      // Analyze transcription if provided
      if (transcription) {
        const prompt = `Analyze this voice affirmation transcription for emotional delivery and provide feedback:

"${transcription}"

Return a JSON object with:
- emotionScore (0-100, where 100 is extremely confident and passionate)
- volumeVariance (0-100, where 100 is maximum volume variation)
- pitchLift (0-100, where 100 is maximum pitch variation with enthusiasm)
- aiSuggestion (brief tip to improve emotional delivery, max 100 chars)

Return ONLY valid JSON, no other text.`;

        try {
          const aiResponse = await queryExternal(prompt);
          const parsed = JSON.parse(aiResponse.content.trim());
          emotionScore = parsed.emotionScore || 50;
          volumeVariance = parsed.volumeVariance;
          pitchLift = parsed.pitchLift;
          aiSuggestion = parsed.aiSuggestion || "";
        } catch (error) {
          console.error("AI analysis error:", error);
          // Use defaults if AI analysis fails
        }
      }

      const affirmation = await storage.createVoiceAffirmation({
        wantId,
        audioUrl,
        transcription,
        emotionScore,
        volumeVariance,
        pitchLift,
        aiSuggestion,
      });

      res.status(201).json(affirmation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid affirmation data", details: error.errors });
      }
      console.error("Voice affirmation creation error:", error);
      res.status(500).json({ error: "Failed to create voice affirmation" });
    }
  });

  app.get("/api/wants/:wantId/voice-affirmations", async (req, res) => {
    try {
      const { wantId } = req.params;
      const affirmations = await storage.getVoiceAffirmations(wantId);
      res.json(affirmations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch voice affirmations" });
    }
  });

  // Milestones routes
  app.post("/api/milestones", async (req, res) => {
    try {
      const validatedData = createMilestoneSchema.parse(req.body);
      const milestone = await storage.createMilestone({
        ...validatedData,
        isCompleted: false,
      });
      res.status(201).json(milestone);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid milestone data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create milestone" });
    }
  });

  app.get("/api/wants/:wantId/milestones", async (req, res) => {
    try {
      const { wantId } = req.params;
      const milestones = await storage.getMilestones(wantId);
      res.json(milestones);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch milestones" });
    }
  });

  app.patch("/api/milestones/:milestoneId", async (req, res) => {
    try {
      const { milestoneId } = req.params;
      const validatedData = updateMilestoneSchema.parse(req.body);
      const updated = await storage.updateMilestone(milestoneId, validatedData);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid update data", details: error.errors });
      }
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to update milestone" });
    }
  });

  app.delete("/api/milestones/:milestoneId", async (req, res) => {
    try {
      const { milestoneId } = req.params;
      await storage.deleteMilestone(milestoneId);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to delete milestone" });
    }
  });

  // Self-Analysis Responses routes
  app.post("/api/self-analysis-responses", async (req, res) => {
    try {
      const validatedData = createSelfAnalysisResponseSchema.parse(req.body);
      const analysisResponse = await storage.createSelfAnalysisResponse(validatedData);
      res.status(201).json(analysisResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid response data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create self-analysis response" });
    }
  });

  app.get("/api/wants/:wantId/self-analysis-responses", async (req, res) => {
    try {
      const { wantId } = req.params;
      const responses = await storage.getSelfAnalysisResponses(wantId);
      res.json(responses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch self-analysis responses" });
    }
  });

  // Burned Boats routes
  app.post("/api/burned-boats", async (req, res) => {
    try {
      const validatedData = createBurnedBoatSchema.parse(req.body);
      const burnedBoat = await storage.createBurnedBoat(validatedData);
      res.status(201).json(burnedBoat);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid burned boat data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create burned boat" });
    }
  });

  app.get("/api/wants/:wantId/burned-boats", async (req, res) => {
    try {
      const { wantId } = req.params;
      const burnedBoats = await storage.getBurnedBoats(wantId);
      res.json(burnedBoats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch burned boats" });
    }
  });

  // Story Bookmarks routes
  app.post("/api/story-bookmarks", async (req, res) => {
    try {
      const validatedData = createStoryBookmarkSchema.parse(req.body);
      const bookmark = await storage.createStoryBookmark(validatedData);
      res.status(201).json(bookmark);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid bookmark data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create story bookmark" });
    }
  });

  app.get("/api/chapters/:chapterId/story-bookmarks", async (req, res) => {
    try {
      const { chapterId } = req.params;
      const { userId } = req.query;
      const bookmarks = await storage.getStoryBookmarks(chapterId, userId as string);
      res.json(bookmarks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch story bookmarks" });
    }
  });

  app.delete("/api/story-bookmarks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteStoryBookmark(id);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof Error && error.message.includes('not found')) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to delete story bookmark" });
    }
  });

  // Story Reflections routes
  app.post("/api/story-reflections", async (req, res) => {
    try {
      const validatedData = createStoryReflectionSchema.parse(req.body);
      const reflection = await storage.createStoryReflection(validatedData);
      res.status(201).json(reflection);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid reflection data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create story reflection" });
    }
  });

  app.get("/api/chapters/:chapterId/story-reflections", async (req, res) => {
    try {
      const { chapterId } = req.params;
      const { userId } = req.query;
      const reflections = await storage.getStoryReflections(chapterId, userId as string);
      res.json(reflections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch story reflections" });
    }
  });

  app.patch("/api/story-reflections/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = updateStoryReflectionSchema.parse(req.body);
      const reflection = await storage.updateStoryReflection(id, validatedData);
      res.json(reflection);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid reflection data", details: error.errors });
      }
      if (error instanceof Error && error.message.includes('not found')) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to update story reflection" });
    }
  });

  app.delete("/api/story-reflections/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteStoryReflection(id);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof Error && error.message.includes('not found')) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to delete story reflection" });
    }
  });

  // Vision Boards routes
  app.post("/api/vision-boards", async (req, res) => {
    try {
      const validatedData = createVisionBoardSchema.parse(req.body);
      const visionBoard = await storage.createVisionBoard(validatedData);
      res.status(201).json(visionBoard);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid vision board data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create vision board" });
    }
  });

  app.get("/api/wants/:wantId/vision-board", async (req, res) => {
    try {
      const { wantId } = req.params;
      const visionBoard = await storage.getVisionBoard(wantId);
      if (!visionBoard) {
        return res.status(404).json({ error: "Vision board not found" });
      }
      res.json(visionBoard);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vision board" });
    }
  });

  app.patch("/api/vision-boards/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = updateVisionBoardSchema.parse(req.body);
      const visionBoard = await storage.updateVisionBoard(id, validatedData);
      res.json(visionBoard);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid vision board data", details: error.errors });
      }
      if (error instanceof Error && error.message.includes('not found')) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to update vision board" });
    }
  });

  app.delete("/api/vision-boards/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteVisionBoard(id);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof Error && error.message.includes('not found')) {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to delete vision board" });
    }
  });

  // 41. POST /api/tts-generate - Generate speech with OpenVoice V2 voice cloning
  app.post("/api/tts-generate", async (req, res) => {
    try {
      const validatedData = ttsGenerateSchema.parse(req.body);
      const { text, voiceId } = validatedData;

      // If no voiceId provided, indicate browser TTS should be used
      if (!voiceId) {
        return res.json({ 
          method: 'browser' 
        });
      }

      // Try localStorage first (trained voices)
      const localVoice = localStorage.getVoice(voiceId);
      if (localVoice) {
        // Check if voice is ready
        if (localVoice.status !== 'ready') {
          return res.status(400).json({ 
            error: `Voice model is not ready. Current status: ${localVoice.status}` 
          });
        }

        // Check if OpenVoice service is available
        const isServiceAvailable = await openVoiceClient.checkHealth();
        
        if (isServiceAvailable) {
          try {
            // Use OpenVoice V2 for true voice cloning
            const audioUrl = await openVoiceClient.generateTTS(
              text,
              voiceId,
              'EN', // TODO: detect language or allow user to specify
              1.0
            );
            
            return res.json({
              method: "cloned",
              voiceName: localVoice.name,
              audioUrl: audioUrl,
              service: "OpenVoice V2"
            });
          } catch (error) {
            console.error("OpenVoice TTS generation error:", error);
            // Fall through to fallback
          }
        }

        // Fallback: use say library (system voice, not cloned)
        const outputDir = path.join(process.cwd(), "voices", localVoice.id);
        if (!fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }
        const outputPath = path.join(outputDir, "tts_output.wav");
        
        say.export(text, undefined, 1.0, outputPath, (err) => {
          if (err) {
            console.error("TTS generation error:", err);
            // Fall back to browser TTS if say fails
            return res.json({
              method: 'browser',
              voiceName: localVoice.name,
              fallbackReason: 'Server TTS unavailable'
            });
          }
          
          // Return the generated audio file path (served by static file handler)
          res.json({
            method: "offline",
            voiceName: localVoice.name,
            audioUrl: `/api/voices-audio/${localVoice.id}/tts_output.wav`,
            note: "Using system voice (OpenVoice service unavailable)"
          });
        });
        return;
      }

      // Fall back to storage (built-in voices)
      const voiceModel = await storage.getVoiceModel(voiceId);
      
      if (!voiceModel) {
        return res.status(400).json({ 
          error: "Voice model not found" 
        });
      }

      // For built-in voices, generate with say
      const outputDir = path.join(process.cwd(), "voices", voiceModel.id);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      const outputPath = path.join(outputDir, "tts_output.wav");

      say.export(text, undefined, 1.0, outputPath, (err) => {
        if (err) {
          console.error("TTS generation error for built-in voice:", err);
          // Fall back to browser TTS
          return res.json({
            method: 'browser',
            voiceName: voiceModel.name
          });
        }
        
        res.json({
          method: "offline",
          voiceName: voiceModel.name,
          audioUrl: `/api/voices-audio/${voiceModel.id}/tts_output.wav`
        });
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid request body", 
          details: error.errors 
        });
      }
      console.error("TTS generation error:", error);
      res.status(500).json({ 
        error: "Failed to generate speech" 
      });
    }
  });

  // Added a search route
  app.get("/api/search", async (req, res) => {
    const { q, chapterId } = req.query;

    if (!q || typeof q !== 'string') {
      return res.status(400).json({ error: "Search query required" });
    }

    const query = q.toLowerCase();
    const chaptersData = parseAllChapters();
    const results: Array<{
      chapterId: string;
      chapterTitle: string;
      sectionId: string;
      sectionTitle: string;
      snippet: string;
      startIndex: number;
      endIndex: number;
    }> = [];

    const chaptersToSearch = chapterId 
      ? [[chapterId as string, chaptersData.get(chapterId as string)] as [string, any]]
      : Array.from(chaptersData.entries());

    for (const [id, chapter] of chaptersToSearch) {
      if (!chapter || typeof chapter !== 'object' || !('sections' in chapter) || !('title' in chapter)) continue;
      const chapterId = String(id);

      for (const section of chapter.sections) {
        const content = section.content.toLowerCase();
        let index = content.indexOf(query);

        while (index !== -1) {
          const start = Math.max(0, index - 50);
          const end = Math.min(content.length, index + query.length + 50);
          const snippet = section.content.substring(start, end);

          results.push({
            chapterId,
            chapterTitle: String(chapter.title),
            sectionId: section.id,
            sectionTitle: section.title,
            snippet: (start > 0 ? '...' : '') + snippet + (end < content.length ? '...' : ''),
            startIndex: index,
            endIndex: index + query.length,
          });

          index = content.indexOf(query, index + 1);
        }
      }
    }

    res.json(results);
  });

  // Added chapter details route
  app.get("/api/chapters/:chapterId", async (req, res) => {
    const { chapterId } = req.params;
    const chaptersData = parseAllChapters();
    const chapterData = chaptersData.get(chapterId);

    if (!chapterData) {
      return res.status(404).json({ error: "Chapter not found" });
    }

    const progress = await storage.getChapterProgress(chapterId);

    res.json({
      ...chapterData,
      progress: progress || null,
    });
  });

  // Serve static voice files (for offline TTS playback)
  // Using /api prefix to avoid conflicts with frontend routes
  app.use('/api/voices-audio', express.static(path.join(process.cwd(), 'voices')));

  const httpServer = createServer(app);

  return httpServer;
}