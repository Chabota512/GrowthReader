import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { Note } from '@shared/schema';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { BookOpen, Edit2, Trash2, Save, X, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { thinkAndGrowRichChapters } from '@shared/schema';

export default function Notes() {
  const [location] = useLocation();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [selectedChapter, setSelectedChapter] = useState<string>('ch1');
  const { toast } = useToast();

  const params = new URLSearchParams(location.split("?")[1] || "");
  const chapterFilter = params.get("chapter");

  const { data: notes = [], isLoading } = useQuery<Note[]>({
    queryKey: chapterFilter 
      ? ['/api/chapters', chapterFilter, 'notes']
      : ['/api/notes'],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, content }: { id: string; content: string }) => {
      const res = await apiRequest(`/api/notes/${id}`, 'PATCH', { content });
      if (!res.ok) {
        throw new Error('Failed to update note');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/chapters'] });
      if (chapterFilter) {
        queryClient.invalidateQueries({ queryKey: ['/api/chapters', chapterFilter, 'notes'] });
      }
      setEditingId(null);
      toast({
        title: 'Note updated',
        description: 'Your note has been saved.',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest(`/api/notes/${id}`, 'DELETE');
      if (!res.ok) {
        throw new Error('Failed to delete note');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/chapters'] });
      if (chapterFilter) {
        queryClient.invalidateQueries({ queryKey: ['/api/chapters', chapterFilter, 'notes'] });
      }
      toast({
        title: 'Note deleted',
        description: 'Your note has been removed.',
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: { chapterId: string; content: string }) => {
      const res = await apiRequest('/api/notes', 'POST', {
        bookId: 'tagr',
        chapterId: data.chapterId,
        sectionId: `${data.chapterId}s1`, // Default to first section
        content: data.content,
      });
      if (!res.ok) {
        throw new Error('Failed to create note');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/chapters'] });
      if (chapterFilter) {
        queryClient.invalidateQueries({ queryKey: ['/api/chapters', chapterFilter, 'notes'] });
      }
      toast({
        title: 'Note created',
        description: 'Your note has been saved.',
      });
      setNewNoteContent('');
      setCreateDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create note',
        variant: 'destructive',
      });
    },
  });

  const handleEdit = (note: Note) => {
    setEditingId(note.id);
    setEditContent(note.content);
  };

  const handleSave = () => {
    if (editingId && editContent.trim()) {
      updateMutation.mutate({ id: editingId, content: editContent.trim() });
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditContent('');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <Card>
          <CardHeader>
            <CardTitle>Loading...</CardTitle>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-3 sm:p-4">
      <div className="max-w-4xl mx-auto space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => window.history.back()}
              data-testid="button-back-notes"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
            </Button>
            <div>
              <h1 className="text-lg font-semibold" data-testid="text-notes-title">
                Notes{chapterFilter && ` - ${thinkAndGrowRichChapters.find(ch => ch.id === chapterFilter)?.title || chapterFilter}`}
              </h1>
              <p className="text-[10px] text-muted-foreground" data-testid="text-notes-count">
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}{chapterFilter && ' in this chapter'}
              </p>
            </div>
          </div>
          <div className="flex gap-1.5">
            <Button 
              variant="outline" 
              size="sm" 
              className="h-7 w-7 sm:w-auto p-0 sm:px-2.5"
              onClick={() => {
                queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
                if (chapterFilter) {
                  queryClient.invalidateQueries({ queryKey: ['/api/chapters', chapterFilter, 'notes'] });
                }
              }}
              data-testid="button-refresh-notes"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
                <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
              </svg>
            </Button>
            <Button onClick={() => setCreateDialogOpen(true)} size="sm" className="h-7 px-2.5 text-xs" data-testid="button-create-note">
              <Plus className="w-3 h-3 mr-1" />
              <span className="hidden sm:inline">Add Note</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>
        </div>

        {notes.length === 0 ? (
          <Card className="compact-card border">
            <CardContent className="flex flex-col items-center justify-center py-8">
              <BookOpen className="w-8 h-8 text-muted-foreground mb-2" />
              <h2 className="text-sm font-semibold mb-1.5" data-testid="text-no-notes">No notes yet</h2>
              <p className="text-xs text-muted-foreground text-center max-w-md" data-testid="text-notes-help">
                Create notes while reading by selecting text and clicking "Note" in the menu.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="compact-list">
            {notes.map((note) => (
              <Card key={note.id} className="compact-card hover-elevate border" data-testid={`card-note-${note.id}`}>
                <CardHeader className="p-0 pb-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Badge variant="secondary" className="text-[10px] h-4 px-1.5" data-testid={`badge-chapter-${note.id}`}>
                          Chapter
                        </Badge>
                        <span className="text-[10px] text-muted-foreground" data-testid={`text-date-${note.id}`}>
                          {format(new Date(note.createdAt), 'MMM d, yyyy')}
                        </span>
                      </div>
                      {note.selectedText && (
                        <CardDescription className="mt-1" data-testid={`text-selected-${note.id}`}>
                          <span className="text-[10px] font-medium">Selected text:</span>
                          <div className="mt-0.5 p-1.5 bg-muted/50 rounded text-[10px] font-mono leading-relaxed">
                            "{note.selectedText.slice(0, 150)}
                            {note.selectedText.length > 150 ? '...' : ''}"
                          </div>
                        </CardDescription>
                      )}
                    </div>
                    <div className="flex gap-0.5">
                      {editingId === note.id ? (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={handleSave}
                            disabled={updateMutation.isPending}
                            data-testid={`button-save-${note.id}`}
                          >
                            <Save className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={handleCancel}
                            data-testid={`button-cancel-${note.id}`}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleEdit(note)}
                            data-testid={`button-edit-${note.id}`}
                          >
                            <Edit2 className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => deleteMutation.mutate(note.id)}
                            data-testid={`button-delete-${note.id}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {editingId === note.id ? (
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="min-h-[80px] text-xs"
                      autoFocus
                      data-testid={`textarea-edit-${note.id}`}
                    />
                  ) : (
                    <p className="whitespace-pre-wrap text-xs leading-relaxed" data-testid={`text-content-${note.id}`}>
                      {note.content}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent data-testid="dialog-create-note-manual" aria-describedby="create-note-description">
          <DialogHeader>
            <DialogTitle className="text-base">Create Note</DialogTitle>
            <DialogDescription id="create-note-description" className="text-xs">
              Add a note for any chapter
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newNoteContent.trim()) {
                createMutation.mutate({
                  chapterId: selectedChapter,
                  content: newNoteContent.trim(),
                });
              }
            }}
            className="space-y-3"
          >
            <div className="space-y-1.5">
              <Label htmlFor="chapter-select" className="text-xs">Chapter</Label>
              <Select value={selectedChapter} onValueChange={setSelectedChapter}>
                <SelectTrigger id="chapter-select" data-testid="select-chapter" className="h-8 text-xs">
                  <SelectValue placeholder="Select a chapter" />
                </SelectTrigger>
                <SelectContent>
                  {thinkAndGrowRichChapters.map((chapter) => (
                    <SelectItem key={chapter.id} value={chapter.id} className="text-xs">
                      Chapter {chapter.chapterNumber}: {chapter.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="note-content-manual" className="text-xs">Your note</Label>
              <Textarea
                id="note-content-manual"
                value={newNoteContent}
                onChange={(e) => setNewNoteContent(e.target.value)}
                placeholder="Write your note here..."
                className="min-h-[100px] text-xs"
                autoFocus
                data-testid="textarea-note-content-manual"
              />
            </div>

            <div className="flex justify-end gap-1.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateDialogOpen(false)}
                data-testid="button-cancel-note-manual"
                className="h-7 px-2.5 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || !newNoteContent.trim()}
                data-testid="button-submit-note-manual"
                className="h-7 px-2.5 text-xs"
              >
                {createMutation.isPending ? 'Saving...' : 'Save Note'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
