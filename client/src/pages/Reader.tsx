import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Section, ChapterProgress, Feature, Highlight } from "@shared/schema";
import { thinkAndGrowRichChapters } from "@shared/schema";
import CompactHeader from "@/components/CompactHeader";
import TableOfContents from "@/components/TableOfContents";
import SearchDialog from "@/components/SearchDialog";
import TypographyControls from "@/components/TypographyControls";
import { AudioControls } from "@/components/AudioControls";
import { AudioSettingsPanel } from "@/components/AudioSettingsPanel";
import { TextSelectionMenu } from "@/components/TextSelectionMenu";
import ThemeToggle from "@/components/ThemeToggle";
import { NotesPanel } from "@/components/NotesPanel";
import { NoteCreateDialog } from "@/components/NoteCreateDialog";
import { NotesQuickAccess } from "@/components/NotesQuickAccess";
import { FlashcardCreateDialog } from "@/components/FlashcardCreateDialog";
import { AskAIDialog } from "@/components/AskAIDialog";
import { Button } from "@/components/ui/button";
import { Check, Bookmark, Copy, Share2, Headphones, ChevronLeft, ChevronRight, StickyNote, ZoomIn, ZoomOut, BookOpen, RotateCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { parseSentences, ParsedSentence } from "@/lib/sentenceParser";
import type { InsertNote } from "@shared/schema";

export default function Reader() {
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const { toast } = useToast();

  const [tocOpen, setTocOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [audioSettingsOpen, setAudioSettingsOpen] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [lineHeight, setLineHeight] = useState(1.6);
  const [showActions, setShowActions] = useState(false);
  const [viewMode, setViewMode] = useState<'continuous' | 'paginated'>('continuous');
  const [isAudioActive, setIsAudioActive] = useState(false);
  const [parsedSentences, setParsedSentences] = useState<ParsedSentence[]>([]);
  const [currentHighlightedSentence, setCurrentHighlightedSentence] = useState<string | null>(null);
  const [readingStyle, setReadingStyle] = useState<'classic' | 'modern' | 'minimal' | 'paper' | 'night' | 'custom'>('classic');
  const [stylePickerOpen, setStylePickerOpen] = useState(false);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [pendingNoteData, setPendingNoteData] = useState<Omit<InsertNote, 'content'> | null>(null);
  const [flashcardDialogOpen, setFlashcardDialogOpen] = useState(false);
  const [pendingFlashcardData, setPendingFlashcardData] = useState<{ bookId: string; chapterId: string; sectionId?: string; sourceText?: string } | null>(null);
  const [askAIDialogOpen, setAskAIDialogOpen] = useState(false);
  const [selectedTextForAI, setSelectedTextForAI] = useState<string>('');
  const [headerVisible, setHeaderVisible] = useState(true);
  const [bookmarkDialogOpen, setBookmarkDialogOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState<Array<{ id: string; chapterId: string; position: number; note?: string; timestamp: number }>>([]);
  const [searchHighlight, setSearchHighlight] = useState<{ sectionId: string; term: string; startIndex: number; endIndex: number } | null>(null);

  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hideHeaderTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastScrollUpdateRef = useRef<number>(0);
  const sentenceRefs = useRef<Map<string, HTMLSpanElement>>(new Map());
  const sectionRefs = useRef<Map<string, HTMLElement>>(new Map());
  const audioInitializedRef = useRef(false);
  const lastAudioPositionUpdateRef = useRef<number>(0);
  const audioPositionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hasRestoredStateRef = useRef(false);

  // Get chapter ID from query params, default to "ch1"
  const params = new URLSearchParams(searchString);
  const chapterId = params.get("chapter") || "ch1";
  
  // Get search params if coming from search page
  const searchSectionId = params.get("sectionId");
  const searchTerm = params.get("searchTerm");
  const searchStart = params.get("searchStart");
  const searchEnd = params.get("searchEnd");

  // Load bookmarks from localStorage
  useEffect(() => {
    const savedBookmarks = localStorage.getItem('reader-bookmarks');
    if (savedBookmarks) {
      setBookmarks(JSON.parse(savedBookmarks));
    }
  }, []);

  // Initialize audio player with sentence change callback
  const audio = useAudioPlayer({
    onSentenceChange: (sentenceId) => {
      setCurrentHighlightedSentence(sentenceId);

      // Auto-scroll the highlighted sentence into view
      if (sentenceId) {
        const element = sentenceRefs.current.get(sentenceId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    },
    onEnd: () => {
      toast({
        title: "Audio Finished",
        description: "Reached the end of the chapter",
      });
    },
    onError: (error) => {
      toast({
        title: "Audio Error",
        description: error.message,
        variant: "destructive",
      });
    },
    onTTSFallback: (reason) => {
      toast({
        title: "Using Browser Voice",
        description: `${reason}. Falling back to browser text-to-speech.`,
        variant: "default",
      });
    },
  });

  const checkForUnlockedFeatures = (featuresBefore: Feature[], featuresAfter: Feature[]) => {
    const newlyUnlocked = featuresAfter.filter(after => 
      after.isUnlocked && !featuresBefore.find(before => before.id === after.id && before.isUnlocked)
    );

    if (newlyUnlocked.length > 0) {
      toast({
        title: "Feature Unlocked",
        description: `${newlyUnlocked.map(f => f.title).join(", ")} unlocked`,
      });
    }
  };

  // Fetch sections
  const { data: sections = [], isLoading: sectionsLoading } = useQuery<Section[]>({
    queryKey: ["/api/chapters", chapterId, "sections"],
  });

  // Apply search highlight from URL params when sections load
  useEffect(() => {
    if (searchSectionId && searchTerm && searchStart && searchEnd && sections.length > 0) {
      const startIndex = parseInt(searchStart);
      const endIndex = parseInt(searchEnd);
      
      if (!isNaN(startIndex) && !isNaN(endIndex)) {
        // Set the highlight
        setSearchHighlight({
          sectionId: searchSectionId,
          term: searchTerm,
          startIndex,
          endIndex,
        });

        // Scroll to the section after a brief delay
        setTimeout(() => {
          const sectionElement = sectionRefs.current.get(searchSectionId);
          if (sectionElement) {
            sectionElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 300);

        // Clear highlight after 5 seconds
        setTimeout(() => {
          setSearchHighlight(null);
        }, 5000);
      }
    }
  }, [sections, searchSectionId, searchTerm, searchStart, searchEnd]);

  // Fetch progress
  const { data: progress, isLoading: progressLoading } = useQuery<ChapterProgress & { effectiveProgress: number }>({
    queryKey: ["/api/chapters", chapterId, "progress"],
  });

  // Fetch features
  const { data: features = [], isLoading: featuresLoading } = useQuery<Feature[]>({
    queryKey: ["/api/chapters", chapterId, "features"],
  });

  // Mark section as read mutation
  const markSectionMutation = useMutation({
    mutationFn: async (sectionId: string) => {
      const res = await apiRequest(
        "POST",
        `/api/chapters/${chapterId}/sections/${sectionId}/mark-read`,
        undefined
      );
      return res.json();
    },
    onSuccess: async (data, sectionId) => {
      const featuresBefore = features;

      await queryClient.invalidateQueries({ queryKey: ["/api/chapters", chapterId, "progress"] });
      await queryClient.invalidateQueries({ queryKey: ["/api/chapters", chapterId, "features"] });

      const featuresAfter = await queryClient.fetchQuery<Feature[]>({ 
        queryKey: ["/api/chapters", chapterId, "features"] 
      });

      checkForUnlockedFeatures(featuresBefore, featuresAfter);

      const section = sections.find(s => s.id === sectionId);
      toast({
        title: "Section Marked as Read",
        description: section?.title ? `"${section.title}" completed` : "Section completed",
      });
    },
  });

  // Update scroll progress mutation
  const updateScrollMutation = useMutation({
    mutationFn: async (scrollPercent: number) => {
      const res = await apiRequest(
        "POST",
        `/api/chapters/${chapterId}/progress`,
        { scrollPercent }
      );
      return res.json();
    },
    onSuccess: async () => {
      const featuresBefore = features;

      await queryClient.invalidateQueries({ queryKey: ["/api/chapters", chapterId, "features"] });

      const featuresAfter = await queryClient.fetchQuery<Feature[]>({ 
        queryKey: ["/api/chapters", chapterId, "features"] 
      });

      checkForUnlockedFeatures(featuresBefore, featuresAfter);
    },
  });

  // Save audio state mutation
  const saveAudioStateMutation = useMutation({
    mutationFn: async (audioState: { audioPosition?: number; audioSpeed?: number; audioVoiceName?: string; audioVoiceModelId?: string; isAudioPlaying?: boolean }) => {
      const res = await apiRequest(
        "PATCH",
        `/api/chapters/${chapterId}/audio`,
        audioState
      );
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chapters", chapterId, "progress"] });
    },
  });

  // Fetch highlights for this chapter
  const { data: highlights = [] } = useQuery<Highlight[]>({
    queryKey: ["/api/chapters", chapterId, "highlights"],
  });

  // Create highlight mutation
  const createHighlightMutation = useMutation({
    mutationFn: async (highlightData: {
      bookId: string;
      chapterId: string;
      sectionId: string;
      text: string;
      color: "yellow" | "green" | "blue" | "pink";
      startOffset: number;
      endOffset: number;
    }) => {
      const res = await apiRequest("POST", "/api/highlights", highlightData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chapters", chapterId, "highlights"] });
      toast({
        title: "Highlight Added",
        description: "Your highlight has been saved",
      });
    },
  });

  // Parse all chapter sections into sentences when sections load
  useEffect(() => {
    if (sections && sections.length > 0) {
      const allText = sections.map(s => s.content).join('\n\n');
      const sentences = parseSentences(allText);
      setParsedSentences(sentences);
    }
  }, [sections]);

  // Load persisted audio state on mount and restore position/playback
  useEffect(() => {
    if (!progress || hasRestoredStateRef.current || parsedSentences.length === 0) {
      return;
    }

    // Restore speed
    if (progress.audioSpeed !== undefined && progress.audioSpeed !== null) {
      audio.setSpeed(progress.audioSpeed);
    }

    // Restore voice
    if (progress.audioVoiceName) {
      const availableVoiceNames = audio.availableVoices.map(v => v.name);
      if (availableVoiceNames.includes(progress.audioVoiceName)) {
        audio.setVoice(progress.audioVoiceName);
      }
    }

    // Restore voice model
    if (progress.audioVoiceModelId) {
      audio.setVoiceModel(progress.audioVoiceModelId);
    }

    // Restore audio position
    if (progress.audioPosition !== undefined && progress.audioPosition !== null && progress.audioPosition > 0) {
      if (progress.audioPosition < parsedSentences.length) {
        const sentenceId = `sentence-${progress.audioPosition}`;

        // Initialize audio if there was a saved position
        setIsAudioActive(true);
        audio.play(parsedSentences);
        audioInitializedRef.current = true;

        // Seek to saved position after a brief delay to ensure audio is initialized
        setTimeout(() => {
          audio.seek(sentenceId);

          // If playback was active, resume it
          if (progress.isAudioPlaying) {
            setTimeout(() => {
              audio.resume();
            }, 100);
          } else {
            audio.pause();
          }
        }, 200);
      }
    }

    hasRestoredStateRef.current = true;
  }, [progress, parsedSentences]);

  // Save audio position when currentHighlightedSentence changes (debounced)
  useEffect(() => {
    if (!audioInitializedRef.current || !currentHighlightedSentence || !isAudioActive) {
      return;
    }

    const sentenceIndex = parseInt(currentHighlightedSentence.replace('sentence-', ''));
    if (isNaN(sentenceIndex)) {
      return;
    }

    const now = Date.now();

    // Clear existing timeout
    if (audioPositionTimeoutRef.current) {
      clearTimeout(audioPositionTimeoutRef.current);
    }

    // Debounce: only update every 2-3 seconds
    if (now - lastAudioPositionUpdateRef.current < 2000) {
      audioPositionTimeoutRef.current = setTimeout(() => {
        saveAudioStateMutation.mutate({ audioPosition: sentenceIndex });
        lastAudioPositionUpdateRef.current = Date.now();
      }, 2000);
      return;
    }

    // Update immediately if enough time has passed
    saveAudioStateMutation.mutate({ audioPosition: sentenceIndex });
    lastAudioPositionUpdateRef.current = now;
  }, [currentHighlightedSentence, isAudioActive]);

  // Save isAudioPlaying state when audio.isPlaying changes
  useEffect(() => {
    if (!audioInitializedRef.current || !isAudioActive) {
      return;
    }

    saveAudioStateMutation.mutate({ isAudioPlaying: audio.isPlaying });
  }, [audio.isPlaying, isAudioActive]);

  // Handle scroll with debouncing and header auto-hide
  useEffect(() => {
    const handleScroll = () => {
      const now = Date.now();

      // Show header and reset hide timer on scroll
      setHeaderVisible(true);
      if (hideHeaderTimeoutRef.current) {
        clearTimeout(hideHeaderTimeoutRef.current);
      }

      // Set timer to hide header after 5 seconds of no interaction
      hideHeaderTimeoutRef.current = setTimeout(() => {
        setHeaderVisible(false);
      }, 5000);

      // Clear existing timeout
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      // Debounce: only update every 2-3 seconds
      if (now - lastScrollUpdateRef.current < 2000) {
        scrollTimeoutRef.current = setTimeout(() => {
          updateScrollProgress();
        }, 2000);
        return;
      }

      updateScrollProgress();
    };

    const updateScrollProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;

      if (scrollPercent > 0) {
        updateScrollMutation.mutate(scrollPercent);
        lastScrollUpdateRef.current = Date.now();
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      if (hideHeaderTimeoutRef.current) {
        clearTimeout(hideHeaderTimeoutRef.current);
      }
    };
  }, [chapterId]);

  // Cleanup audio on unmount or chapter change
  useEffect(() => {
    return () => {
      audio.stop();
      audioInitializedRef.current = false;
      hasRestoredStateRef.current = false;
      if (audioPositionTimeoutRef.current) {
        clearTimeout(audioPositionTimeoutRef.current);
      }
    };
  }, [chapterId]);

  // Reset state flags when chapter changes
  useEffect(() => {
    audioInitializedRef.current = false;
    hasRestoredStateRef.current = false;
    setIsAudioActive(false);
  }, [chapterId]);

  // Handle text selection globally and header visibility on tap
  useEffect(() => {
    const handleDocumentMouseUp = () => {
      setTimeout(() => {
        const selection = window.getSelection();
        const selectedText = selection?.toString().trim();

        if (selectedText && selectedText.length > 0) {
          setShowActions(true);
        } else {
          setShowActions(false);
        }
      }, 10);
    };

    const handleDocumentClick = (e: MouseEvent) => {
      // Ignore clicks on text selection menu and other interactive elements
      const target = e.target as HTMLElement;
      if (target.closest('[data-text-selection-menu]') || target.closest('button') || target.closest('a')) {
        return;
      }

      // Toggle header visibility on tap/click
      setHeaderVisible(prev => {
        const newState = !prev;

        // If showing header, set timer to hide it after 5 seconds
        if (newState) {
          if (hideHeaderTimeoutRef.current) {
            clearTimeout(hideHeaderTimeoutRef.current);
          }
          hideHeaderTimeoutRef.current = setTimeout(() => {
            setHeaderVisible(false);
          }, 5000);
        }

        return newState;
      });
    };

    document.addEventListener('mouseup', handleDocumentMouseUp);
    document.addEventListener('click', handleDocumentClick);

    return () => {
      document.removeEventListener('mouseup', handleDocumentMouseUp);
      document.removeEventListener('click', handleDocumentClick);
    };
  }, []);

  const handleTextSelection = (e: MouseEvent) => {
    // Debounce to avoid triggering on click
    setTimeout(() => {
      const selection = window.getSelection();
      const selectedText = selection?.toString().trim();

      if (selectedText && selectedText.length > 0) {
        setShowActions(true);
      } else {
        setShowActions(false);
      }
    }, 10);
  };

  // Handle audio button click
  const handleAudioButtonClick = () => {
    if (!isAudioActive) {
      // Check if parsedSentences are available
      if (parsedSentences.length === 0) {
        toast({
          title: "No Content",
          description: "No text available to play",
          variant: "destructive",
        });
        return;
      }

      // Initialize audio
      setIsAudioActive(true);
      audio.play(parsedSentences);
      audioInitializedRef.current = true;
    } else {
      // Toggle play/pause
      if (audio.isPlaying) {
        audio.pause();
      } else {
        audio.resume();
      }
    }
  };

  // Handle sentence click to seek
  const handleSentenceClick = (sentenceId: string) => {
    if (isAudioActive) {
      audio.seek(sentenceId);
    } else {
      // Start audio from this sentence
      setIsAudioActive(true);
      audio.play(parsedSentences);
      audioInitializedRef.current = true;
      setTimeout(() => audio.seek(sentenceId), 100);
    }
  };

  // Handle progress seek from AudioControls
  const handleProgressSeek = (progressPercent: number) => {
    const targetIndex = Math.floor((progressPercent / 100) * parsedSentences.length);
    const targetSentence = parsedSentences[targetIndex];
    if (targetSentence) {
      audio.seek(targetSentence.id);
      // Save the new position
      saveAudioStateMutation.mutate({ audioPosition: targetIndex });
    }
  };

  // Helper function to get section and calculate offsets from current selection
  const getSelectionData = (): { sectionId: string; text: string; startOffset: number; endOffset: number } | null => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;

    const selectedText = selection.toString();
    if (!selectedText) return null;

    // Find which section contains the selection
    const range = selection.getRangeAt(0);
    let sectionElement: HTMLElement | null = null;
    let currentNode: Node | null = range.startContainer;

    // Traverse up to find the section element
    while (currentNode && currentNode !== document) {
      if (currentNode instanceof HTMLElement && currentNode.hasAttribute('data-section-id')) {
        sectionElement = currentNode;
        break;
      }
      currentNode = currentNode.parentNode;
    }

    if (!sectionElement) return null;

    const sectionId = sectionElement.getAttribute('data-section-id');
    if (!sectionId) return null;

    const section = sections.find(s => s.id === sectionId);
    if (!section) return null;

    // Calculate offset by traversing text nodes in the section
    const calculateOffset = (node: Node, targetNode: Node, targetOffset: number): number => {
      let offset = 0;

      const walk = (n: Node): boolean => {
        if (n === targetNode) {
          offset += targetOffset;
          return true;
        }

        if (n.nodeType === Node.TEXT_NODE) {
          if (n === targetNode) {
            offset += targetOffset;
            return true;
          }
          offset += n.textContent?.length || 0;
        } else if (n.nodeType === Node.ELEMENT_NODE) {
          for (let child of Array.from(n.childNodes)) {
            if (walk(child)) return true;
          }
        }
        return false;
      };

      walk(node);
      return offset;
    };

    const startOffset = calculateOffset(sectionElement, range.startContainer, range.startOffset);
    const endOffset = calculateOffset(sectionElement, range.endContainer, range.endOffset);

    return {
      sectionId,
      text: selectedText.trim(),
      startOffset,
      endOffset,
    };
  };

  // Handle highlight creation
  const handleCreateHighlight = (color: "yellow" | "green" | "blue" | "pink") => {
    const selectionData = getSelectionData();
    if (!selectionData) {
      toast({
        title: "Error",
        description: "Could not determine selection location",
        variant: "destructive",
      });
      return;
    }

    createHighlightMutation.mutate({
      bookId: "think-and-grow-rich",
      chapterId,
      sectionId: selectionData.sectionId,
      text: selectionData.text,
      color,
      startOffset: selectionData.startOffset,
      endOffset: selectionData.endOffset,
    });
  };

  // Handle note creation
  const handleAddNote = () => {
    const selectionData = getSelectionData();
    if (!selectionData) {
      toast({
        title: "Error",
        description: "Could not determine selection location",
        variant: "destructive",
      });
      return;
    }

    // Set pending note data and open dialog
    setPendingNoteData({
      bookId: "think-and-grow-rich",
      chapterId,
      sectionId: selectionData.sectionId,
      selectedText: selectionData.text,
      startOffset: selectionData.startOffset,
      endOffset: selectionData.endOffset,
    });
    setNoteDialogOpen(true);
  };

  // Handle flashcard creation
  const handleAddFlashcard = () => {
    const selectionData = getSelectionData();
    if (!selectionData) {
      toast({
        title: "Error",
        description: "Could not determine selection location",
        variant: "destructive",
      });
      return;
    }

    // Set pending flashcard data and open dialog
    setPendingFlashcardData({
      bookId: "think-and-grow-rich",
      chapterId,
      sectionId: selectionData.sectionId,
      sourceText: selectionData.text,
    });
    setFlashcardDialogOpen(true);
  };

  // Handle Ask AI
  const handleAskAI = () => {
    const selectionData = getSelectionData();
    if (!selectionData) {
      toast({
        title: "Error",
        description: "Could not determine selection location",
        variant: "destructive",
      });
      return;
    }

    setSelectedTextForAI(selectionData.text);
    setAskAIDialogOpen(true);
  };

  // Handle play from selection
  const handlePlayFromSelection = () => {
    const selection = window.getSelection();
    const selectedText = selection?.toString().trim();

    if (!selectedText) {
      toast({
        title: "No Selection",
        description: "Please select some text to play from",
        variant: "destructive",
      });
      return;
    }

    if (parsedSentences.length === 0) {
      toast({
        title: "No Content",
        description: "No audio content available",
        variant: "destructive",
      });
      return;
    }

    // Find the sentence that contains the selected text
    const matchingSentence = parsedSentences.find(sentence => 
      sentence.text.includes(selectedText)
    );

    if (!matchingSentence) {
      // If exact match not found, try to find the sentence closest to the selection position
      const selectionData = getSelectionData();
      if (selectionData) {
        // Get the section content and calculate position
        const section = sections.find(s => s.id === selectionData.sectionId);
        if (section) {
          // Find the sentence that contains text at the start offset
          const sectionStartInChapter = sections
            .slice(0, sections.findIndex(s => s.id === selectionData.sectionId))
            .reduce((acc, s) => acc + s.content.length + 2, 0); // +2 for \n\n between sections

          const absoluteOffset = sectionStartInChapter + selectionData.startOffset;

          // Find the sentence whose range contains this offset
          const sentenceAtOffset = parsedSentences.find(s => 
            s.startIndex <= absoluteOffset && s.endIndex >= absoluteOffset
          );

          if (sentenceAtOffset) {
            startPlaybackFromSentence(sentenceAtOffset);
            return;
          }
        }
      }

      toast({
        title: "Sentence Not Found",
        description: "Could not locate the sentence for playback",
        variant: "destructive",
      });
      return;
    }

    startPlaybackFromSentence(matchingSentence);
  };

  // Bookmark functions
  const handleAddBookmark = (note?: string) => {
    const scrollPercent = progress?.scrollPercent || 0;
    const newBookmark = {
      id: `bookmark-${Date.now()}`,
      chapterId,
      position: scrollPercent,
      note: note || undefined,
      timestamp: Date.now(),
    };

    const updatedBookmarks = [...bookmarks, newBookmark];
    setBookmarks(updatedBookmarks);
    localStorage.setItem('reader-bookmarks', JSON.stringify(updatedBookmarks));

    toast({
      title: "Bookmark Added",
      description: `Saved at ${Math.round(scrollPercent)}% progress`,
    });
    setBookmarkDialogOpen(false);
  };

  const handleRemoveBookmark = (bookmarkId: string) => {
    const updatedBookmarks = bookmarks.filter(b => b.id !== bookmarkId);
    setBookmarks(updatedBookmarks);
    localStorage.setItem('reader-bookmarks', JSON.stringify(updatedBookmarks));

    toast({
      title: "Bookmark Removed",
      description: "Bookmark deleted successfully",
    });
  };

  const handleGoToBookmark = (position: number) => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollTo = (position / 100) * docHeight;
    window.scrollTo({ top: scrollTo, behavior: 'smooth' });
    setBookmarkDialogOpen(false);
  };

  const currentChapterBookmarks = bookmarks.filter(b => b.chapterId === chapterId);

  // Helper function to start playback from a specific sentence
  const startPlaybackFromSentence = (sentence: ParsedSentence) => {
    if (!isAudioActive) {
      // Initialize audio
      setIsAudioActive(true);
      audio.play(parsedSentences);
      audioInitializedRef.current = true;

      // Seek to the target sentence after a brief delay
      setTimeout(() => {
        audio.seek(sentence.id);
      }, 100);
    } else {
      // Audio already active, just seek to the sentence
      audio.seek(sentence.id);
    }

    toast({
      title: "Playing from Selection",
      description: "Audio playback started from selected text",
    });
  };

  // Handle search result click - scroll to and highlight the result
  const handleSearchResultClick = (sectionId: string, searchTerm: string, startIndex: number, endIndex: number) => {
    // Set the highlight data
    setSearchHighlight({ sectionId, term: searchTerm, startIndex, endIndex });

    // Scroll to the section
    const sectionElement = sectionRefs.current.get(sectionId);
    if (sectionElement) {
      setTimeout(() => {
        sectionElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);

      // Clear highlight after 5 seconds (like Edge's find feature)
      setTimeout(() => {
        setSearchHighlight(null);
      }, 5000);
    }
  };

  // Get chapter info for display
  const chapterInfo = thinkAndGrowRichChapters.find(ch => ch.id === chapterId);
  const chapterTitle = chapterInfo ? `Chapter ${chapterInfo.chapterNumber}: ${chapterInfo.title}` : "Chapter";

  // Calculate current sentence index for display
  const currentSentenceIndex = currentHighlightedSentence 
    ? parsedSentences.findIndex(s => s.id === currentHighlightedSentence) + 1
    : 0;

  // Prepare chapters for Table of Contents
  const tocChapters = thinkAndGrowRichChapters.map(ch => ({
    id: ch.id,
    title: `${ch.title}`,
    progress: 0,
    completed: false,
  }));

  // Get prev/next chapters for navigation
  const currentChapterIndex = thinkAndGrowRichChapters.findIndex(ch => ch.id === chapterId);
  const prevChapter = currentChapterIndex > 0 ? thinkAndGrowRichChapters[currentChapterIndex - 1] : null;
  const nextChapter = currentChapterIndex < thinkAndGrowRichChapters.length - 1 ? thinkAndGrowRichChapters[currentChapterIndex + 1] : null;

  const isLoading = sectionsLoading || progressLoading || featuresLoading;

  // Font size controls
  const handleFontSizeIncrease = () => {
    const newSize = Math.min(fontSize + 1, 32);
    setFontSize(newSize);
    localStorage.setItem('reader-font-size', newSize.toString());
    toast({
      title: "Font Size Increased",
      description: `${newSize}px`,
    });
  };

  const handleFontSizeDecrease = () => {
    const newSize = Math.max(fontSize - 1, 12);
    setFontSize(newSize);
    localStorage.setItem('reader-font-size', newSize.toString());
    toast({
      title: "Font Size Decreased",
      description: `${newSize}px`,
    });
  };

  // Font family options
  const fontFamilies = {
    serif: { name: 'Serif', value: 'Georgia, serif' },
    sansSerif: { name: 'Sans Serif', value: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif' },
    modern: { name: 'Modern', value: '-apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif' },
    timesNewRoman: { name: 'Times New Roman', value: '"Times New Roman", Georgia, serif' },
    palatino: { name: 'Palatino', value: '"Palatino Linotype", "Book Antiqua", Palatino, serif' },
    garamond: { name: 'Garamond', value: 'Garamond, "Times New Roman", serif' },
    charter: { name: 'Charter', value: 'Charter, "Bitstream Charter", serif' },
    iowan: { name: 'Iowan', value: '"Iowan Old Style", "Palatino Linotype", serif' },
    baskerville: { name: 'Baskerville', value: 'Baskerville, "Baskerville Old Face", serif' },
    caslon: { name: 'Caslon', value: '"Libre Caslon Text", "Big Caslon", serif' },
    mono: { name: 'Mono', value: '"SF Mono", Monaco, "Cascadia Code", monospace' },
    system: { name: 'System', value: '-apple-system, system-ui, sans-serif' },
  };

  const [customFontFamily, setCustomFontFamily] = useState<keyof typeof fontFamilies>('serif');
  const [customWordSpacing, setCustomWordSpacing] = useState(0);
  const [customParagraphSpacing, setCustomParagraphSpacing] = useState(1.5);
  const [customLetterSpacing, setCustomLetterSpacing] = useState(0);
  const [customTextAlign, setCustomTextAlign] = useState<'left' | 'justify'>('justify');

  // Reading style configurations
  const readingStyles = {
    classic: {
      name: 'Classic',
      description: 'Traditional book typography',
      fontFamily: 'Georgia, serif',
      fontSize: 18,
      lineHeight: 1.75,
      letterSpacing: '0.01em',
      wordSpacing: '0em',
      textColor: 'hsl(var(--foreground))',
      backgroundColor: 'transparent',
      paragraphSpacing: '1.5em',
      maxWidth: '680px',
      padding: '2rem',
      textAlign: 'justify' as const,
    },
    modern: {
      name: 'Modern',
      description: 'Clean, contemporary sans-serif',
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
      fontSize: 17,
      lineHeight: 1.6,
      letterSpacing: '-0.011em',
      wordSpacing: '0.02em',
      textColor: 'hsl(var(--foreground))',
      backgroundColor: 'transparent',
      paragraphSpacing: '1.25em',
      maxWidth: '640px',
      padding: '1.5rem',
      textAlign: 'left' as const,
    },
    compact: {
      name: 'Compact',
      description: 'Information-dense layout',
      fontFamily: '-apple-system, system-ui, sans-serif',
      fontSize: 15,
      lineHeight: 1.5,
      letterSpacing: '-0.015em',
      wordSpacing: '-0.02em',
      textColor: 'hsl(var(--foreground))',
      backgroundColor: 'transparent',
      paragraphSpacing: '1em',
      maxWidth: '720px',
      padding: '1rem',
      textAlign: 'left' as const,
    },
    elegant: {
      name: 'Elegant',
      description: 'Refined serif with generous spacing',
      fontFamily: '"Iowan Old Style", "Palatino Linotype", Palatino, serif',
      fontSize: 19,
      lineHeight: 1.85,
      letterSpacing: '0.02em',
      wordSpacing: '0.05em',
      textColor: 'hsl(var(--foreground) / 0.95)',
      backgroundColor: 'transparent',
      paragraphSpacing: '2em',
      maxWidth: '650px',
      padding: '3rem',
      textAlign: 'justify' as const,
    },
    typewriter: {
      name: 'Typewriter',
      description: 'Monospace, vintage feel',
      fontFamily: '"SF Mono", Monaco, "Cascadia Code", Consolas, monospace',
      fontSize: 16,
      lineHeight: 1.7,
      letterSpacing: '0.03em',
      wordSpacing: '0em',
      textColor: 'hsl(var(--foreground) / 0.92)',
      backgroundColor: 'transparent',
      paragraphSpacing: '1.4em',
      maxWidth: '720px',
      padding: '2rem',
      textAlign: 'left' as const,
    },
    newspaper: {
      name: 'Newspaper',
      description: 'Column-style reading',
      fontFamily: 'Charter, "Bitstream Charter", Georgia, serif',
      fontSize: 16,
      lineHeight: 1.65,
      letterSpacing: '0.005em',
      wordSpacing: '0.01em',
      textColor: 'hsl(var(--foreground))',
      backgroundColor: 'transparent',
      paragraphSpacing: '1.2em',
      maxWidth: '580px',
      padding: '1.5rem',
      textAlign: 'justify' as const,
    },
    spacious: {
      name: 'Spacious',
      description: 'Maximum readability, wide spacing',
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif',
      fontSize: 20,
      lineHeight: 2,
      letterSpacing: '0.04em',
      wordSpacing: '0.08em',
      textColor: 'hsl(var(--foreground) / 0.88)',
      backgroundColor: 'transparent',
      paragraphSpacing: '2.5em',
      maxWidth: '600px',
      padding: '4rem',
      textAlign: 'left' as const,
    },
    academic: {
      name: 'Academic',
      description: 'Scholarly, Times-style',
      fontFamily: '"Times New Roman", Times, serif',
      fontSize: 17,
      lineHeight: 1.72,
      letterSpacing: '0em',
      wordSpacing: '0em',
      textColor: 'hsl(var(--foreground))',
      backgroundColor: 'transparent',
      paragraphSpacing: '1.6em',
      maxWidth: '700px',
      padding: '2.5rem',
      textAlign: 'justify' as const,
    },
    custom: {
      name: 'Custom',
      description: 'Your personalized settings',
      fontFamily: fontFamilies[customFontFamily].value,
      fontSize: fontSize,
      lineHeight: lineHeight,
      letterSpacing: `${customLetterSpacing}em`,
      wordSpacing: `${customWordSpacing}em`,
      textColor: 'hsl(var(--foreground))',
      backgroundColor: 'transparent',
      paragraphSpacing: `${customParagraphSpacing}em`,
      maxWidth: '680px',
      padding: '2rem',
      textAlign: customTextAlign,
    },
  };

  const currentStyle = readingStyles[readingStyle];

  // Load persisted settings
  useEffect(() => {
    const savedViewMode = localStorage.getItem('reader-view-mode');
    if (savedViewMode === 'continuous' || savedViewMode === 'paginated') {
      setViewMode(savedViewMode);
    }

    const savedStyle = localStorage.getItem('reader-style');
    if (savedStyle && savedStyle in readingStyles) {
      setReadingStyle(savedStyle as keyof typeof readingStyles);
    }

    const savedFontSize = localStorage.getItem('reader-font-size');
    if (savedFontSize) {
      setFontSize(parseInt(savedFontSize));
    }

    const savedFontFamily = localStorage.getItem('reader-font-family');
    if (savedFontFamily && savedFontFamily in fontFamilies) {
      setCustomFontFamily(savedFontFamily as keyof typeof fontFamilies);
    }

    const savedWordSpacing = localStorage.getItem('reader-word-spacing');
    if (savedWordSpacing) {
      setCustomWordSpacing(parseFloat(savedWordSpacing));
    }

    const savedParagraphSpacing = localStorage.getItem('reader-paragraph-spacing');
    if (savedParagraphSpacing) {
      setCustomParagraphSpacing(parseFloat(savedParagraphSpacing));
    }

    const savedLetterSpacing = localStorage.getItem('reader-letter-spacing');
    if (savedLetterSpacing) {
      setCustomLetterSpacing(parseFloat(savedLetterSpacing));
    }

    const savedTextAlign = localStorage.getItem('reader-text-align');
    if (savedTextAlign === 'left' || savedTextAlign === 'justify') {
      setCustomTextAlign(savedTextAlign);
    }
  }, []);

  // View mode toggle
  const toggleViewMode = () => {
    const newMode = viewMode === 'continuous' ? 'paginated' : 'continuous';
    setViewMode(newMode);
    localStorage.setItem('reader-view-mode', newMode);
  };

  // Get highlight color class
  const getHighlightClass = (color: string) => {
    switch (color) {
      case 'yellow':
        return 'bg-yellow-200/60 dark:bg-yellow-500/30';
      case 'green':
        return 'bg-green-200/60 dark:bg-green-500/30';
      case 'blue':
        return 'bg-blue-200/60 dark:bg-blue-500/30';
      case 'pink':
        return 'bg-pink-200/60 dark:bg-pink-500/30';
      default:
        return '';
    }
  };

  // Helper function to render text with highlights at precise offsets
  // Handles overlapping highlights by splitting at all boundaries
  const renderTextWithHighlights = (text: string, sectionId: string, textOffsetInSection: number) => {
    const sectionHighlights = highlights.filter(h => h.sectionId === sectionId);

    // Check if this text contains the search highlight
    const hasSearchHighlight = searchHighlight && 
      searchHighlight.sectionId === sectionId && 
      searchHighlight.startIndex < textOffsetInSection + text.length &&
      searchHighlight.endIndex > textOffsetInSection;

    if (sectionHighlights.length === 0 && !hasSearchHighlight) {
      return text;
    }

    // Find highlights that overlap with this text
    const textStart = textOffsetInSection;
    const textEnd = textOffsetInSection + text.length;
    const overlappingHighlights = sectionHighlights.filter(h => 
      h.startOffset < textEnd && h.endOffset > textStart
    );

    if (overlappingHighlights.length === 0 && !hasSearchHighlight) {
      return text;
    }

    // Collect all boundaries to split text into non-overlapping segments
    const boundaries = new Set<number>([0, text.length]);
    overlappingHighlights.forEach((highlight) => {
      const relativeStart = Math.max(0, highlight.startOffset - textOffsetInSection);
      const relativeEnd = Math.min(text.length, highlight.endOffset - textOffsetInSection);
      boundaries.add(relativeStart);
      boundaries.add(relativeEnd);
    });

    // Add search highlight boundaries if applicable
    if (hasSearchHighlight && searchHighlight) {
      const searchStart = Math.max(0, searchHighlight.startIndex - textOffsetInSection);
      const searchEnd = Math.min(text.length, searchHighlight.endIndex - textOffsetInSection);
      boundaries.add(searchStart);
      boundaries.add(searchEnd);
    }

    const sortedBoundaries = Array.from(boundaries).sort((a, b) => a - b);

    // Create segments and determine color for each
    const segments: Array<{ start: number; end: number; color?: string; isSearchHighlight?: boolean }> = [];
    for (let i = 0; i < sortedBoundaries.length - 1; i++) {
      const start = sortedBoundaries[i];
      const end = sortedBoundaries[i + 1];

      // Check if this segment is part of search highlight
      const isInSearchHighlight = hasSearchHighlight && searchHighlight &&
        start >= Math.max(0, searchHighlight.startIndex - textOffsetInSection) &&
        end <= Math.min(text.length, searchHighlight.endIndex - textOffsetInSection);

      // Find which highlight covers this segment (prefer later/longer highlights)
      const coveringHighlight = overlappingHighlights
        .filter(h => {
          const relStart = Math.max(0, h.startOffset - textOffsetInSection);
          const relEnd = Math.min(text.length, h.endOffset - textOffsetInSection);
          return relStart <= start && relEnd >= end;
        })
        .sort((a, b) => b.startOffset - a.startOffset)[0];

      segments.push({
        start,
        end,
        color: coveringHighlight?.color,
        isSearchHighlight: isInSearchHighlight,
      });
    }

    return (
      <>
        {segments.map((segment, idx) => {
          const segmentText = text.slice(segment.start, segment.end);

          if (segment.isSearchHighlight) {
            return (
              <mark
                key={idx}
                className="bg-orange-400/80 dark:bg-orange-400/60 text-foreground rounded px-1 py-0.5 ring-2 ring-orange-500/50 shadow-sm"
                style={{
                  animation: 'searchHighlight 0.3s ease-in-out',
                }}
              >
                {segmentText}
              </mark>
            );
          }

          return segment.color ? (
            <mark
              key={idx}
              className={getHighlightClass(segment.color)}
            >
              {segmentText}
            </mark>
          ) : (
            <span key={idx}>{segmentText}</span>
          );
        })}
      </>
    );
  };

  // Helper function to render text with highlights and sentences
  // KNOWN LIMITATIONS:
  // - Sentence lookup uses indexOf which can be ambiguous for repeated identical sentences
  // - For perfect accuracy with repeated text, would need unified offset-based sentence mapping
  // - Current implementation works correctly for the vast majority of real-world content
  const renderTextWithHighlightsAndSentences = (text: string, sectionId: string, paragraphIndex: number) => {
    const section = sections.find(s => s.id === sectionId);
    if (!section) return <>{text}</>;

    // Calculate paragraph offset within section
    const paragraphs = section.content.split('\n\n').map(p => p.trim()).filter(p => p);
    let textOffsetInSection = 0;
    for (let i = 0; i < paragraphIndex && i < paragraphs.length; i++) {
      const paraInContent = section.content.indexOf(paragraphs[i], textOffsetInSection);
      if (paraInContent !== -1) {
        textOffsetInSection = paraInContent + paragraphs[i].length + 2;
      }
    }
    const actualStart = section.content.indexOf(text, Math.max(0, textOffsetInSection - 2));
    if (actualStart !== -1) {
      textOffsetInSection = actualStart;
    }

    // When audio is INACTIVE: render precise highlights without sentence wrapping
    // This avoids indexOf issues and provides accurate highlight rendering
    if (!isAudioActive) {
      return <>{renderTextWithHighlights(text, sectionId, textOffsetInSection)}</>;
    }

    // When audio is ACTIVE: render sentences for playback with highlights
    const textSentences = parsedSentences.filter(s => {
      const trimmedSentence = s.text.trim();
      return trimmedSentence && text.includes(trimmedSentence);
    });

    if (textSentences.length === 0) {
      return <>{renderTextWithHighlights(text, sectionId, textOffsetInSection)}</>;
    }

    let currentPos = 0;
    return textSentences.map((sentence) => {
      const isHighlighted = currentHighlightedSentence === sentence.id;
      const sentenceText = sentence.text.trim();
      const pos = text.indexOf(sentenceText, currentPos);

      if (pos === -1) return null;

      const sentenceOffsetInSection = textOffsetInSection + pos;
      currentPos = pos + sentenceText.length;

      return (
        <span
          key={sentence.id}
          ref={(el) => {
            if (el) sentenceRefs.current.set(sentence.id, el);
          }}
          data-sentence-id={sentence.id}
          onClick={() => handleSentenceClick(sentence.id)}
          className={`
            cursor-pointer transition-colors duration-200 hover:bg-primary/5
            ${isHighlighted ? 'bg-yellow-200/30 dark:bg-yellow-400/20' : ''}
          `}
        >
          {renderTextWithHighlights(sentenceText, sectionId, sentenceOffsetInSection)}{' '}
        </span>
      );
    });
  };

  // Helper function to render sentences from text - uses already parsed sentences
  const renderTextWithSentences = (text: string) => {
    // Find all sentences from parsedSentences that contain this text
    const textSentences = parsedSentences.filter(s => text.includes(s.text.trim()));

    if (textSentences.length === 0) {
      // Fallback: if no matches found, return text as-is
      return <>{text}</>;
    }

    return textSentences.map((sentence) => {
      const isHighlighted = currentHighlightedSentence === sentence.id;

      return (
        <span
          key={sentence.id}
          ref={(el) => {
            if (el) sentenceRefs.current.set(sentence.id, el);
          }}
          data-sentence-id={sentence.id}
          {...(isAudioActive && { onClick: () => handleSentenceClick(sentence.id) })}
          className={`
            transition-colors duration-200
            ${isAudioActive ? 'cursor-pointer hover:bg-primary/5' : ''}
            ${isHighlighted ? 'bg-yellow-200/30 dark:bg-yellow-400/20' : ''}
          `}
        >
          {sentence.text}{' '}
        </span>
      );
    });
  };

  return (
    <div data-reader-page className="flex h-screen w-full flex-col bg-background">
      <div 
        className={`fixed top-0 left-0 right-0 z-50 transition-opacity duration-300 ${
          headerVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <CompactHeader 
          title={chapterInfo ? `Ch ${chapterInfo.chapterNumber}` : "Reader"} 
          backTo="/chapters"
        >
        <div className="flex items-center gap-0.5">
          <div className="flex items-center gap-0.5">
            <span className="text-[10px] text-muted-foreground whitespace-nowrap" data-testid="text-progress-percent">
              {Math.round(progress?.effectiveProgress || 0)}%
            </span>
            <div className="w-10 h-0.5 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progress?.effectiveProgress || 0}%` }}
                data-testid="progress-bar"
              />
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleFontSizeDecrease}
            disabled={readingStyle !== 'custom' || fontSize <= 12}
            data-testid="button-font-decrease"
            title="Decrease font size (use Custom style)"
            className="h-7 w-7 p-0"
          >
            <span className="text-sm">-</span>
          </Button>
          <span className="text-[10px] text-muted-foreground min-w-6 text-center" data-testid="text-font-size">
            {readingStyle === 'custom' ? `${fontSize}` : 'Aa'}
          </span>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleFontSizeIncrease}
            disabled={readingStyle !== 'custom' || fontSize >= 32}
            data-testid="button-font-increase"
            title="Increase font size (use Custom style)"
            className="h-7 w-7 p-0"
          >
            <span className="text-sm">+</span>
          </Button>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setStylePickerOpen(true)}
          data-testid="button-style-picker"
          className="h-7 w-7 p-0"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
          </svg>
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleAudioButtonClick}
          data-testid="button-audio"
          className="h-7 w-7 p-0"
        >
          <Headphones className="w-3.5 h-3.5" />
        </Button>
        <ThemeToggle />
        <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)} data-testid="button-search-header" className="h-7 w-7 p-0">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setBookmarkDialogOpen(true)} 
          data-testid="button-bookmark-header"
          className="relative h-7 w-7 p-0"
        >
          <Bookmark className={`w-3.5 h-3.5 ${currentChapterBookmarks.length > 0 ? 'fill-primary text-primary' : ''}`} />
          {currentChapterBookmarks.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-primary text-primary-foreground text-[9px] rounded-full flex items-center justify-center">
              {currentChapterBookmarks.length}
            </span>
          )}
        </Button>
        <NotesQuickAccess currentChapterId={chapterId} />
        <Button variant="ghost" size="icon" onClick={() => setTocOpen(true)} data-testid="button-menu" className="h-7 w-7 p-0">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </Button>
      </CompactHeader>
      </div>

      <article 
        className="mx-auto transition-all duration-300 ease-in-out pb-20" 
        style={{ 
          maxWidth: currentStyle.maxWidth,
          padding: window.innerWidth < 640 ? '1rem' : currentStyle.padding,
          backgroundColor: currentStyle.backgroundColor,
          borderRadius: readingStyle === 'paper' ? '12px' : '0',
          margin: readingStyle === 'paper' ? '1rem auto' : '0 auto',
          boxShadow: readingStyle === 'paper' ? '0 4px 20px rgba(0,0,0,0.08)' : 'none',
        }}
      >
        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ) : (
          <>
            <header className="mb-compact-lg">
              <h1 
                className="text-2xl md:text-3xl font-serif mb-4"
                style={{ color: 'hsl(var(--primary))' }}
                data-testid="text-chapter-title"
              >
                {chapterInfo ? `Chapter ${chapterInfo.chapterNumber}.\n${chapterInfo.title}` : "Chapter"}
              </h1>
            </header>

            <div
              className="leading-relaxed"
              style={{ 
                fontFamily: currentStyle.fontFamily,
                fontSize: `${currentStyle.fontSize}px`, 
                lineHeight: currentStyle.lineHeight,
                letterSpacing: currentStyle.letterSpacing,
                wordSpacing: currentStyle.wordSpacing,
                color: currentStyle.textColor,
              }}
            >
              {sections.map((section) => {
                const isRead = progress?.completedSections.includes(section.id) || false;

                return (
                  <section 
                    key={section.id} 
                    className="space-y-6" 
                    data-section-id={section.id}
                    ref={(el) => {
                      if (el) sectionRefs.current.set(section.id, el);
                    }}
                  >
                    {section.title !== 'Opening' && (
                      <h2 className="text-base font-semibold text-foreground" data-testid={`text-section-title-${section.id}`}>
                        {section.title}
                      </h2>
                    )}

                    <div>
                      {section.content.split('\n\n').map((paragraph, idx) => {
                        const trimmed = paragraph.trim();
                        if (!trimmed) return null;

                        // Detect subtitle (marked with SUBTITLE: prefix from parser)
                        if (trimmed.startsWith('SUBTITLE:')) {
                          const subtitleText = trimmed.replace('SUBTITLE:', '').trim();
                          return (
                            <p 
                              key={idx} 
                              className="text-center italic opacity-80"
                              style={{ 
                                marginBottom: currentStyle.paragraphSpacing,
                                fontFamily: currentStyle.fontFamily,
                              }}
                            >
                              {subtitleText}
                            </p>
                          );
                        }

                        // Detect quotes (lines that are indented or start with quote marks)
                        const isQuote = trimmed.startsWith('"') || trimmed.startsWith('"') || 
                                       trimmed.startsWith('«') || trimmed.startsWith("'");

                        if (isQuote) {
                          return (
                            <blockquote 
                              key={idx} 
                              className="italic pl-4 border-l-4 border-primary/30 opacity-90"
                              style={{ 
                                marginTop: currentStyle.paragraphSpacing,
                                marginBottom: currentStyle.paragraphSpacing,
                                fontFamily: currentStyle.fontFamily,
                              }}
                            >
                              {renderTextWithHighlightsAndSentences(trimmed, section.id, idx)}
                            </blockquote>
                          );
                        }

                        return (
                          <p 
                            key={idx}
                            style={{ 
                              marginBottom: currentStyle.paragraphSpacing,
                              textAlign: currentStyle.textAlign,
                              ...(currentStyle.textAlign === 'justify' && { textJustify: 'inter-word' }),
                            }}
                          >
                            {renderTextWithHighlightsAndSentences(trimmed, section.id, idx)}
                          </p>
                        );
                      })}
                    </div>

                    {/* Mark as Read button at end of section */}
                    <div className="flex justify-end pt-4 border-t border-border/30">
                      <button
                        data-testid={`button-mark-read-${section.id}`}
                        onClick={() => markSectionMutation.mutate(section.id)}
                        disabled={markSectionMutation.isPending}
                        className={`
                          px-2 py-1 rounded-full transition-all duration-200 disabled:opacity-50
                          flex items-center gap-1 text-xs font-normal
                          ${isRead 
                            ? 'bg-muted/40 text-muted-foreground/70 border border-border/30 hover:bg-muted/50' 
                            : 'bg-muted/30 text-muted-foreground/50 border border-border/20 hover:bg-muted/40'
                          }
                        `}
                        title={isRead ? "Marked as read" : "Mark as read"}
                        aria-label={isRead ? "Marked as read" : "Mark section as read"}
                      >
                        <Check className={`w-3 h-3 ${isRead ? 'opacity-70' : 'opacity-40'}`} strokeWidth={isRead ? 2 : 1.5} />
                        <span className="text-[10px]">{isRead ? 'Read' : 'Mark as read'}</span>
                      </button>
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Chapter Navigation */}
            <div className="flex items-center justify-between gap-2 mt-8 pt-6 border-t border-border/50">
              {prevChapter ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLocation(`/reader?chapter=${prevChapter.id}`)}
                  data-testid="button-prev-chapter"
                  className="h-8 px-3 gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span className="text-xs hidden sm:inline">Prev</span>
                </Button>
              ) : (
                <div className="w-8" />
              )}

              <span className="text-xs text-muted-foreground font-medium" data-testid="text-chapter-nav">
                {currentChapterIndex + 1} / {thinkAndGrowRichChapters.length}
              </span>

              {nextChapter ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLocation(`/reader?chapter=${nextChapter.id}`)}
                  data-testid="button-next-chapter"
                  className="h-8 px-3 gap-1"
                >
                  <span className="text-xs hidden sm:inline">Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              ) : (
                <div className="w-8" />
              )}
            </div>

            <TextSelectionMenu
              isVisible={showActions}
              onHighlight={(color) => {
                handleCreateHighlight(color);
                setShowActions(false);
              }}
              onPlayFromHere={() => {
                handlePlayFromSelection();
                setShowActions(false);
              }}
              onNote={() => {
                handleAddNote();
                setShowActions(false);
              }}
              onFlashcard={() => {
                handleAddFlashcard();
                setShowActions(false);
              }}
              onAskAI={() => {
                handleAskAI();
                setShowActions(false);
              }}
              onCopy={() => {
                toast({
                  title: "Copied",
                  description: "Text copied to clipboard",
                });
                setShowActions(false);
              }}
              onClose={() => setShowActions(false)}
            />

            {pendingNoteData && (
              <NoteCreateDialog
                open={noteDialogOpen}
                onOpenChange={(open) => {
                  setNoteDialogOpen(open);
                  if (!open) {
                    setPendingNoteData(null);
                  }
                }}
                noteData={pendingNoteData}
              />
            )}

            {pendingFlashcardData && (
              <FlashcardCreateDialog
                open={flashcardDialogOpen}
                onOpenChange={(open) => {
                  setFlashcardDialogOpen(open);
                  if (!open) {
                    setPendingFlashcardData(null);
                  }
                }}
                flashcardData={{
                  ...pendingFlashcardData,
                  masteryLevel: 0,
                  reviewCount: 0,
                }}
              />
            )}

            <AskAIDialog
              open={askAIDialogOpen}
              onOpenChange={(open) => {
                setAskAIDialogOpen(open);
                if (!open) {
                  setSelectedTextForAI('');
                }
              }}
              chapterId={chapterId}
              selectedText={selectedTextForAI}
            />
          </>
        )}
      </article>

      {isAudioActive && (
        <AudioControls
          isPlaying={audio.isPlaying}
          currentSentence={currentSentenceIndex}
          totalSentences={parsedSentences.length}
          speed={audio.playbackSpeed}
          voices={audio.availableVoices}
          selectedVoice={audio.selectedVoice}
          progress={audio.progress}
          chapterTitle={chapterTitle}
          onPlay={() => audio.resume()}
          onPause={() => audio.pause()}
          onSeek={handleProgressSeek}
          onSpeedChange={(speed) => {
            audio.setSpeed(speed);
            saveAudioStateMutation.mutate({ audioSpeed: speed });
          }}
          onVoiceChange={(voiceName) => {
            audio.setVoice(voiceName);
            saveAudioStateMutation.mutate({ audioVoiceName: voiceName });
          }}
          onExpandSettings={() => setAudioSettingsOpen(true)}
          onClose={() => {
            audio.stop();
            setIsAudioActive(false);
            saveAudioStateMutation.mutate({ isAudioPlaying: false });
          }}
        />
      )}

      <AudioSettingsPanel
        open={audioSettingsOpen}
        onOpenChange={setAudioSettingsOpen}
        isPlaying={audio.isPlaying}
        currentSentence={currentSentenceIndex}
        totalSentences={parsedSentences.length}
        speed={audio.playbackSpeed}
        voices={audio.availableVoices}
        selectedVoice={audio.selectedVoice}
        selectedVoiceModelId={audio.selectedVoiceModelId}
        progress={audio.progress}
        chapterTitle={chapterTitle}
        onPlay={() => {
          if (isAudioActive) {
            audio.resume();
          } else {
            if (parsedSentences.length > 0) {
              setIsAudioActive(true);
              audio.play(parsedSentences);
              audioInitializedRef.current = true;
            }
          }
        }}
        onPause={() => audio.pause()}
        onStop={() => {
          audio.stop();
          setIsAudioActive(false);
        }}
        onSpeedChange={(speed) => {
          audio.setSpeed(speed);
          saveAudioStateMutation.mutate({ audioSpeed: speed });
        }}
        onVoiceChange={(voiceName) => {
          audio.setVoice(voiceName);
          saveAudioStateMutation.mutate({ audioVoiceName: voiceName });
        }}
        onVoiceModelChange={(voiceId) => {
          audio.setVoiceModel(voiceId);
          saveAudioStateMutation.mutate({ audioVoiceModelId: voiceId || undefined });
        }}
      />

      <TableOfContents
        open={tocOpen}
        onOpenChange={setTocOpen}
        chapters={tocChapters}
        onChapterClick={(id) => {
          setLocation(`/reader?chapter=${id}`);
          setTocOpen(false);
        }}
      />

      <SearchDialog 
        open={searchOpen} 
        onOpenChange={setSearchOpen}
        currentChapterId={chapterId}
        onResultClick={handleSearchResultClick}
      />

      <TypographyControls
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        fontSize={fontSize}
        onFontSizeChange={setFontSize}
        lineHeight={lineHeight}
        onLineHeightChange={setLineHeight}
      />

      {/* Notes Panel - shows all notes for current section */}
      {sections.length > 0 && (
        <div className={`fixed top-0 right-0 h-screen w-96 bg-background border-l shadow-lg transform transition-transform duration-300 z-50 ${notesOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Notes</h2>
            <Button variant="ghost" size="icon" onClick={() => setNotesOpen(false)} data-testid="button-close-notes">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </Button>
          </div>
          <div className="p-4">
            {/* Show all notes for the chapter */}
            <NotesPanel chapterId={chapterId} />
          </div>
        </div>
      )}

      {/* Bookmark Dialog - iOS-style compact popup */}
      <Sheet open={bookmarkDialogOpen} onOpenChange={setBookmarkDialogOpen}>
        <SheetContent side="bottom" className="h-auto max-h-[80vh] rounded-t-3xl p-0">
          <SheetHeader className="px-4 pt-4 pb-2">
            <SheetTitle className="text-center text-base font-semibold">Bookmarks</SheetTitle>
          </SheetHeader>

          <div className="px-4 pb-4 space-y-3 max-h-[60vh] overflow-y-auto">
            {/* Add New Bookmark Button */}
            <Button
              onClick={() => handleAddBookmark()}
              className="w-full"
              data-testid="button-add-bookmark"
            >
              <Bookmark className="w-4 h-4 mr-2" />
              Add Bookmark Here
            </Button>

            {/* Bookmarks List */}
            {currentChapterBookmarks.length > 0 ? (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {chapterInfo ? `Chapter ${chapterInfo.chapterNumber}` : 'Current Chapter'}
                </h3>
                {currentChapterBookmarks
                  .sort((a, b) => b.timestamp - a.timestamp)
                  .map((bookmark) => (
                    <div
                      key={bookmark.id}
                      className="p-3 rounded-xl border bg-card hover:bg-accent transition-colors"
                      data-testid={`bookmark-item-${bookmark.id}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          onClick={() => handleGoToBookmark(bookmark.position)}
                          className="flex-1 text-left"
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <Bookmark className="w-3 h-3 text-primary fill-primary" />
                            <span className="text-sm font-medium">
                              {Math.round(bookmark.position)}% progress
                            </span>
                          </div>
                          {bookmark.note && (
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {bookmark.note}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(bookmark.timestamp).toLocaleString()}
                          </p>
                        </button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 flex-shrink-0"
                          onClick={() => handleRemoveBookmark(bookmark.id)}
                          data-testid={`button-remove-bookmark-${bookmark.id}`}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18"/>
                            <line x1="6" y1="6" x2="18" y2="18"/>
                          </svg>
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Bookmark className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                <p className="text-sm text-muted-foreground">No bookmarks yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Add a bookmark to save your reading position
                </p>
              </div>
            )}
          </div>

          <div className="px-4 py-3 border-t">
            <p className="text-xs text-center text-muted-foreground">
              Bookmarks are saved locally on this device
            </p>
          </div>
        </SheetContent>
      </Sheet>

      {/* Reading Style Picker - iOS inspired */}
      <Sheet open={stylePickerOpen} onOpenChange={setStylePickerOpen}>
        <SheetContent side="bottom" className="h-auto max-h-[85vh] rounded-t-3xl p-0">
          <SheetHeader className="px-4 pt-4 pb-2 border-b">
            <SheetTitle className="text-center text-base font-semibold">Reading Style</SheetTitle>
          </SheetHeader>

          <div className="space-y-2 px-3 py-3 max-h-[calc(85vh-80px)] overflow-y-auto">
            {(Object.keys(readingStyles) as Array<keyof typeof readingStyles>).filter(key => key !== 'custom').map((styleKey) => {
              const style = readingStyles[styleKey];
              const isSelected = readingStyle === styleKey;

              return (
                <button
                  key={styleKey}
                  onClick={() => {
                    setReadingStyle(styleKey);
                    localStorage.setItem('reader-style', styleKey);
                    setStylePickerOpen(false);
                    toast({
                      title: "Style Changed",
                      description: `Switched to ${style.name} style`,
                    });
                  }}
                  className={`
                    w-full p-2.5 rounded-xl border transition-all duration-200 active:scale-[0.98]
                    ${isSelected 
                      ? 'border-primary bg-primary/5 shadow-sm' 
                      : 'border-border hover:border-primary/40 hover:bg-accent'
                    }
                  `}
                  data-testid={`style-button-${styleKey}`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="text-left flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{style.name}</div>
                      <div className="text-[11px] text-muted-foreground truncate">{style.description}</div>
                    </div>
                    {isSelected && (
                      <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center flex-shrink-0 ml-2">
                        <Check className="w-2.5 h-2.5 text-primary-foreground" />
                      </div>
                    )}
                  </div>

                  <div 
                    className="text-left text-[11px] opacity-70 line-clamp-1 mb-1.5"
                    style={{
                      fontFamily: style.fontFamily,
                      letterSpacing: style.letterSpacing,
                      wordSpacing: style.wordSpacing,
                    }}
                  >
                    The quick brown fox jumps
                  </div>

                  <div className="flex gap-1 text-[10px] text-muted-foreground flex-wrap">
                    <span className="px-1.5 py-0.5 rounded bg-accent/50">
                      {style.fontSize}px
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-accent/50">
                      {style.lineHeight} line
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-accent/50">
                      {style.textAlign}
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Custom Style Section */}
            <div className={`
              w-full p-2.5 rounded-xl border transition-all duration-200
              ${readingStyle === 'custom' 
                ? 'border-primary bg-primary/5 shadow-sm' 
                : 'border-border'
              }
            `}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-sm">Custom</span>
                {readingStyle === 'custom' && (
                  <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-primary-foreground" />
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                {/* Font Family Selector */}
                <div>
                  <label className="text-[11px] text-muted-foreground mb-1 block">Font Family</label>
                  <select
                    value={customFontFamily}
                    onChange={(e) => {
                      const newFont = e.target.value as keyof typeof fontFamilies;
                      setCustomFontFamily(newFont);
                      localStorage.setItem('reader-font-family', newFont);
                      if (readingStyle === 'custom') {
                        toast({
                          title: "Font Updated",
                          description: fontFamilies[newFont].name,
                        });
                      }
                    }}
                    className="w-full px-2 py-1.5 text-xs rounded-lg border bg-background"
                  >
                    {Object.entries(fontFamilies).map(([key, { name }]) => (
                      <option key={key} value={key}>{name}</option>
                    ))}
                  </select>
                </div>

                {/* Letter Spacing */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[11px] text-muted-foreground">Letter Spacing</label>
                    <span className="text-[11px] font-medium">{customLetterSpacing.toFixed(3)}em</span>
                  </div>
                  <input
                    type="range"
                    min="-0.05"
                    max="0.1"
                    step="0.005"
                    value={customLetterSpacing}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value);
                      setCustomLetterSpacing(value);
                      localStorage.setItem('reader-letter-spacing', value.toString());
                    }}
                    className="w-full h-1.5"
                  />
                </div>

                {/* Word Spacing */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[11px] text-muted-foreground">Word Spacing</label>
                    <span className="text-[11px] font-medium">{customWordSpacing.toFixed(2)}em</span>
                  </div>
                  <input
                    type="range"
                    min="-0.05"
                    max="0.2"
                    step="0.01"
                    value={customWordSpacing}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value);
                      setCustomWordSpacing(value);
                      localStorage.setItem('reader-word-spacing', value.toString());
                    }}
                    className="w-full h-1.5"
                  />
                </div>

                {/* Paragraph Spacing */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[11px] text-muted-foreground">Paragraph Spacing</label>
                    <span className="text-[11px] font-medium">{customParagraphSpacing.toFixed(1)}em</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="3"
                    step="0.1"
                    value={customParagraphSpacing}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value);
                      setCustomParagraphSpacing(value);
                      localStorage.setItem('reader-paragraph-spacing', value.toString());
                    }}
                    className="w-full h-1.5"
                  />
                </div>

                {/* Text Alignment */}
                <div>
                  <label className="text-[11px] text-muted-foreground mb-1 block">Text Alignment</label>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => {
                        setCustomTextAlign('left');
                        localStorage.setItem('reader-text-align', 'left');
                      }}
                      className={`flex-1 px-2.5 py-1.5 text-xs rounded-lg border transition-all active:scale-95 ${
                        customTextAlign === 'left' 
                          ? 'bg-primary text-primary-foreground border-primary' 
                          : 'bg-background hover:bg-accent'
                      }`}
                    >
                      Left
                    </button>
                    <button
                      onClick={() => {
                        setCustomTextAlign('justify');
                        localStorage.setItem('reader-text-align', 'justify');
                      }}
                      className={`flex-1 px-2.5 py-1.5 text-xs rounded-lg border transition-all active:scale-95 ${
                        customTextAlign === 'justify' 
                          ? 'bg-primary text-primary-foreground border-primary' 
                          : 'bg-background hover:bg-accent'
                      }`}
                    >
                      Justify
                    </button>
                  </div>
                </div>

                <Button
                  size="sm"
                  className="w-full h-9"
                  onClick={() => {
                    setReadingStyle('custom');
                    localStorage.setItem('reader-style', 'custom');
                    setStylePickerOpen(false);
                    toast({
                      title: "Custom Style Applied",
                      description: "Your custom typography is active",
                    });
                  }}
                >
                  Apply Custom Style
                </Button>
              </div>
            </div>
          </div>

          <div className="px-4 py-2.5 border-t">
            <p className="text-[11px] text-center text-muted-foreground">
              Your style preference is saved automatically
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}