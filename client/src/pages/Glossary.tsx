
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X, Volume2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CompactHeader from "@/components/CompactHeader";
import { useToast } from "@/hooks/use-toast";

interface WordEntry {
  id: string;
  word: string;
  definition: string;
  books: Array<{
    title: string;
    author: string;
    count: number;
    chapters?: string[];
  }>;
}

export default function Glossary() {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: words = [], isLoading } = useQuery<WordEntry[]>({
    queryKey: ["/api/glossary"],
  });

  const filteredWords = words
    .filter(word => {
      const matchesSearch = word.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          word.definition.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    })
    .sort((a, b) => a.word.localeCompare(b.word));

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const speakWord = (word: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      speechSynthesis.speak(utterance);
      toast({
        title: "Speaking",
        description: `Pronouncing "${word}"`,
      });
    } else {
      toast({
        title: "Not Supported",
        description: "Text-to-speech is not supported in this browser",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <CompactHeader title="Glossary" />

      <main className="max-w-5xl mx-auto px-4 py-3 space-y-2">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-testid="input-search"
            type="search"
            placeholder="Search terms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-9 h-9 text-sm border-border/50"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-0.5 top-1/2 -translate-y-1/2 h-7 w-7"
              onClick={() => setSearchQuery("")}
              data-testid="button-clear-search"
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>

        {/* Stats */}
        <div className="text-xs text-muted-foreground px-0.5">
          {filteredWords.length} {filteredWords.length === 1 ? 'term' : 'terms'}
        </div>

        {/* Terms List */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-sm text-muted-foreground">Loading...</p>
          </div>
        ) : filteredWords.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-sm text-muted-foreground">No terms found</p>
          </div>
        ) : (
          <div className="space-y-0 border-t border-border/40">
            {filteredWords.map((word) => {
              const totalOccurrences = word.books.reduce((sum, book) => sum + book.count, 0);
              const isExpanded = expandedId === word.id;
              
              return (
                <div 
                  key={word.id} 
                  data-testid={`card-word-${word.id}`} 
                  className="border-b border-border/40 py-2 px-1 hover-elevate active-elevate-2 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2 mb-0.5">
                        <h3 className="text-sm font-semibold" data-testid={`text-word-${word.id}`}>
                          {word.word}
                        </h3>
                        <button
                          onClick={() => speakWord(word.word)}
                          className="text-muted-foreground hover:text-foreground transition-colors"
                          data-testid={`button-audio-${word.id}`}
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                        <span className="text-xs text-muted-foreground">
                          {totalOccurrences}×
                        </span>
                      </div>
                      <p className="text-sm text-foreground/90 leading-snug" data-testid={`text-definition-${word.id}`}>
                        {word.definition}
                      </p>
                      
                      {isExpanded && (
                        <div className="mt-2 pt-2 border-t border-border/30 space-y-1.5">
                          {word.books.map((book, idx) => (
                            <div key={idx} className="text-xs" data-testid={`text-book-reference-${word.id}-${idx}`}>
                              <div className="flex items-center justify-between">
                                <span className="text-foreground/80">{book.title}</span>
                                <span className="text-muted-foreground">{book.count} mentions</span>
                              </div>
                              {book.chapters && book.chapters.length > 0 && (
                                <div className="text-muted-foreground mt-0.5">
                                  {book.chapters.slice(0, 5).join(', ')}
                                  {book.chapters.length > 5 && ` +${book.chapters.length - 5} more`}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    <button
                      onClick={() => toggleExpand(word.id)}
                      className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0 mt-0.5"
                      data-testid={`button-expand-${word.id}`}
                    >
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
