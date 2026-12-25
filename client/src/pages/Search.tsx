import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import CompactHeader from "@/components/CompactHeader";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon, BookOpen, FileText, ChevronRight } from "lucide-react";

interface SearchResult {
  chapterId: string;
  chapterTitle: string;
  sectionId: string;
  sectionTitle: string;
  snippet: string;
  startIndex: number;
  endIndex: number;
}

export default function Search() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: searchResults = [], isLoading } = useQuery<SearchResult[]>({
    queryKey: ["/api/search", searchQuery],
    queryFn: async () => {
      if (!searchQuery.trim()) return [];

      const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
    enabled: searchQuery.trim().length > 0,
  });

  return (
    <div className="min-h-screen bg-background">
      <CompactHeader title="Search" />

      <main className="max-w-5xl mx-auto px-4 py-3 space-y-2">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search chapters and content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 text-sm border-border/50"
            data-testid="input-search"
          />
        </div>

        {!searchQuery ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-2">
            <SearchIcon className="w-8 h-8 text-muted-foreground/60" />
            <div className="text-center space-y-1">
              <h2 className="text-sm font-medium" data-testid="text-empty-state-title">
                Search chapters and content
              </h2>
              <p className="text-xs text-muted-foreground" data-testid="text-empty-state-description">
                Find what you're looking for across Think and Grow Rich
              </p>
            </div>
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-2">
            <SearchIcon className="w-8 h-8 text-muted-foreground/60 animate-pulse" />
            <p className="text-sm text-muted-foreground">Searching...</p>
          </div>
        ) : searchResults.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-2">
            <SearchIcon className="w-8 h-8 text-muted-foreground/60" />
            <div className="text-center space-y-1">
              <h2 className="text-sm font-medium" data-testid="text-no-results-title">
                No results found
              </h2>
              <p className="text-xs text-muted-foreground" data-testid="text-no-results-description">
                Try different search terms
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-0">
            <p className="text-xs text-muted-foreground px-0.5 mb-2">
              {searchResults.length} result{searchResults.length !== 1 ? 's' : ''}
            </p>
            <div className="border-t border-border/40">
              {searchResults.map((result, index) => (
                <Link 
                  key={index} 
                  href={`/reader?chapter=${result.chapterId}&sectionId=${result.sectionId}&searchTerm=${encodeURIComponent(searchQuery)}&searchStart=${result.startIndex}&searchEnd=${result.endIndex}`}
                >
                  <div className="border-b border-border/40 py-2.5 px-1 hover-elevate active-elevate-2 cursor-pointer transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2 mb-0.5">
                          <span className="text-xs text-muted-foreground">{result.chapterTitle}</span>
                        </div>
                        <h3 className="text-sm font-medium leading-snug">
                          {result.sectionTitle}
                        </h3>
                        {result.snippet && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                            {result.snippet}
                          </p>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground/50 flex-shrink-0 mt-1" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}