import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Search, RotateCw } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Section } from "@shared/schema";

interface SearchResult {
  sectionId: string;
  sectionTitle: string;
  matchText: string;
  context: string;
  startIndex: number;
  endIndex: number;
}

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentChapterId?: string;
  onResultClick?: (sectionId: string, searchTerm: string, startIndex: number, endIndex: number) => void;
}

export default function SearchDialog({
  open,
  onOpenChange,
  currentChapterId,
  onResultClick
}: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [currentResultIndex, setCurrentResultIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);


  // Fetch current chapter sections
  const { data: sections = [], refetch } = useQuery<Section[]>({
    queryKey: currentChapterId ? ["/api/chapters", currentChapterId, "sections"] : [],
    enabled: !!currentChapterId && open,
  });

  // Search through sections
  useEffect(() => {
    if (query.length < 2 || !sections.length) {
      setSearchResults([]);
      setCurrentResultIndex(0);
      return;
    }

    setCurrentResultIndex(0);

    const results: SearchResult[] = [];
    const lowerQuery = query.toLowerCase();

    sections.forEach((section) => {
      const content = section.content.toLowerCase();
      let startIndex = 0;

      // Find all occurrences of the search term
      while (true) {
        const matchIndex = content.indexOf(lowerQuery, startIndex);
        if (matchIndex === -1) break;

        // Get context around the match (50 chars before and after)
        const contextStart = Math.max(0, matchIndex - 50);
        const contextEnd = Math.min(content.length, matchIndex + query.length + 50);
        const context = section.content.substring(contextStart, contextEnd);

        // Get the actual matched text with original casing
        const matchText = section.content.substring(matchIndex, matchIndex + query.length);

        results.push({
          sectionId: section.id,
          sectionTitle: section.title,
          matchText,
          context: (contextStart > 0 ? "..." : "") + context + (contextEnd < content.length ? "..." : ""),
          startIndex: matchIndex,
          endIndex: matchIndex + query.length,
        });

        startIndex = matchIndex + 1;
      }
    });

    setSearchResults(results);
  }, [query, sections]);

  const handleResultClick = (result: SearchResult, index: number) => {
    setCurrentResultIndex(index);
    if (onResultClick) {
      onResultClick(result.sectionId, result.matchText, result.startIndex, result.endIndex);
    }
  };

  const goToNextResult = () => {
    if (searchResults.length > 0) {
      const nextIndex = (currentResultIndex + 1) % searchResults.length;
      handleResultClick(searchResults[nextIndex], nextIndex);
    }
  };

  const goToPreviousResult = () => {
    if (searchResults.length > 0) {
      const prevIndex = currentResultIndex === 0 ? searchResults.length - 1 : currentResultIndex - 1;
      handleResultClick(searchResults[prevIndex], prevIndex);
    }
  };

  // Reset search when dialog closes
  useEffect(() => {
    if (!open) {
      setQuery("");
      setSearchResults([]);
    }
  }, [open]);

  // Auto-focus search input when dialog opens
  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [open]);

  // Keyboard navigation
  useEffect(() => {
    if (!open || searchResults.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        goToNextResult();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        goToPreviousResult();
      } else if (e.key === 'Enter' && searchResults.length > 0) {
        e.preventDefault();
        handleResultClick(searchResults[currentResultIndex], currentResultIndex);
      } else if (e.key === 'Escape') {
        onOpenChange(false);
        setQuery("");
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, searchResults, currentResultIndex]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle>Search in Chapter</DialogTitle>
          <DialogDescription>
            Search for words or phrases in the current chapter
          </DialogDescription>
        </DialogHeader>
        <div className="px-6 pb-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              ref={inputRef}
              data-testid="input-search"
              placeholder="Search in chapter..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10"
              autoFocus
            />
          </div>
          {searchResults.length > 0 && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={goToPreviousResult}
                  className="p-1.5 rounded-md hover:bg-accent disabled:opacity-50"
                  disabled={searchResults.length === 0}
                  aria-label="Previous result"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6"></polyline>
                  </svg>
                </button>
                <span className="text-sm text-muted-foreground">
                  {currentResultIndex + 1} of {searchResults.length}
                </span>
                <button
                  onClick={goToNextResult}
                  className="p-1.5 rounded-md hover:bg-accent disabled:opacity-50"
                  disabled={searchResults.length === 0}
                  aria-label="Next result"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>
              </div>
              <button
                onClick={() => {
                  onOpenChange(false);
                  setQuery("");
                }}
                className="px-3 py-1 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Done
              </button>
            </div>
          )}
        </div>
        <ScrollArea className="max-h-[400px]">
          <div className="px-6 pb-6 space-y-2">
            {searchResults.length > 0 && (
              <p className="text-xs text-muted-foreground mb-3">
                {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found
              </p>
            )}
            {searchResults.map((result, idx) => (
              <button
                key={`${result.sectionId}-${idx}`}
                data-testid={`search-result-${idx}`}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  idx === currentResultIndex 
                    ? 'bg-primary/10 border-primary' 
                    : 'hover:bg-accent border-border'
                }`}
                onClick={() => handleResultClick(result, idx)}
              >
                <p className="text-xs text-primary font-medium mb-1">{result.sectionTitle}</p>
                <p className="text-sm text-foreground mb-1 line-clamp-2">
                  {result.context.split(new RegExp(`(${query})`, 'gi')).map((part, i) =>
                    part.toLowerCase() === query.toLowerCase() ? (
                      <mark key={i} className="bg-yellow-200/60 dark:bg-yellow-500/30 rounded px-0.5">
                        {part}
                      </mark>
                    ) : (
                      <span key={i}>{part}</span>
                    )
                  )}
                </p>
              </button>
            ))}
            {query.length > 0 && query.length < 2 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                Type at least 2 characters to search
              </p>
            )}
            {query.length >= 2 && searchResults.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No results found for "{query}"
              </p>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}