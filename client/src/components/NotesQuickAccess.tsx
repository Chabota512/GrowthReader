import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import type { Note } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { queryClient } from '@/lib/queryClient';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { StickyNote, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface NotesQuickAccessProps {
  currentChapterId?: string;
  onNoteClick?: (note: Note) => void;
}

export function NotesQuickAccess({ currentChapterId, onNoteClick }: NotesQuickAccessProps) {
  const [open, setOpen] = useState(false);

  // Fetch all notes across all chapters
  const { data: allNotes = [], isLoading } = useQuery<Note[]>({
    queryKey: ['/api/notes'],
  });

  // Sort notes by most recent
  const recentNotes = [...allNotes]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 10);

  // Filter notes for current chapter if provided
  const currentChapterNotes = currentChapterId
    ? allNotes.filter(note => note.chapterId === currentChapterId)
    : [];

  const handleNoteClick = (note: Note) => {
    onNoteClick?.(note);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          data-testid="button-quick-notes"
        >
          <StickyNote className="w-5 h-5" />
          {allNotes.length > 0 && (
            <Badge
              variant="secondary"
              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]"
            >
              {allNotes.length}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end" data-testid="popover-quick-notes">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Quick Notes</h3>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => {
                  queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
                }}
                data-testid="button-refresh-quick-notes"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
                </svg>
              </Button>
              <Badge variant="outline" className="text-xs">
                {allNotes.length} total
              </Badge>
            </div>
          </div>

          {isLoading ? (
            <p className="text-xs text-muted-foreground text-center py-4">Loading...</p>
          ) : allNotes.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">
              No notes yet. Create your first note!
            </p>
          ) : (
            <>
              {currentChapterNotes.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-muted-foreground uppercase">
                    Current Chapter ({currentChapterNotes.length})
                  </div>
                  <ScrollArea className="max-h-40">
                    <div className="space-y-2">
                      {currentChapterNotes.slice(0, 3).map((note) => (
                        <button
                          key={note.id}
                          onClick={() => handleNoteClick(note)}
                          className="w-full text-left p-2 rounded-md border hover-elevate text-xs"
                          data-testid={`quick-note-${note.id}`}
                        >
                          {note.selectedText && (
                            <div className="text-[10px] text-muted-foreground mb-1 truncate">
                              "{note.selectedText}"
                            </div>
                          )}
                          <p className="line-clamp-2">
                            {note.content}
                          </p>
                        </button>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              )}

              <div className="space-y-2">
                <div className="text-xs font-semibold text-muted-foreground uppercase">
                  Recent Notes
                </div>
                <ScrollArea className="max-h-48">
                  <div className="space-y-2">
                    {recentNotes.map((note) => (
                      <button
                        key={note.id}
                        onClick={() => handleNoteClick(note)}
                        className="w-full text-left p-2 rounded-md border hover-elevate text-xs"
                        data-testid={`recent-note-${note.id}`}
                      >
                        {note.selectedText && (
                          <div className="text-[10px] text-muted-foreground mb-1 truncate">
                            "{note.selectedText}"
                          </div>
                        )}
                        <p className="line-clamp-2">
                          {note.content}
                        </p>
                        <div className="flex items-center gap-1 mt-1 text-[10px] text-muted-foreground">
                          <span>{note.chapterId}</span>
                          <ExternalLink className="w-3 h-3" />
                        </div>
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
