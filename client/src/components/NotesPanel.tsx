import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { Note } from '@shared/schema';
import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, Edit2, Save, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface NotesPanelProps {
  chapterId: string;
  onNoteClick?: (note: Note) => void;
}

export function NotesPanel({ chapterId, onNoteClick }: NotesPanelProps) {
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  // Fetch all notes for the chapter (across all sections)
  const { data: notes = [], isLoading } = useQuery<Note[]>({
    queryKey: ['/api/chapters', chapterId, 'notes'],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, content }: { id: string; content: string }) =>
      apiRequest(`/api/notes/${id}`, 'PATCH', { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/chapters', chapterId, 'notes'] });
      setEditingId(null);
      toast({
        title: 'Note updated',
        description: 'Your note has been saved.',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) =>
      apiRequest(`/api/notes/${id}`, 'DELETE'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/chapters', chapterId, 'notes'] });
      toast({
        title: 'Note deleted',
        description: 'Your note has been removed.',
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
      <Card>
        <CardHeader>
          <CardTitle>Notes</CardTitle>
          <CardDescription>Loading notes...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notes</CardTitle>
        <CardDescription>
          {notes.length} {notes.length === 1 ? 'note' : 'notes'} on this chapter
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px] pr-4">
          {notes.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No notes yet. Select text and click "Add Note" to create one.
            </p>
          ) : (
            <div className="space-y-4">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="border rounded-md p-3 hover-elevate cursor-pointer"
                  onClick={() => onNoteClick?.(note)}
                  data-testid={`note-card-${note.id}`}
                >
                  {note.selectedText && (
                    <div className="text-xs text-muted-foreground mb-2 font-mono bg-muted/50 p-2 rounded">
                      "{note.selectedText.slice(0, 60)}
                      {note.selectedText.length > 60 ? '...' : ''}"
                    </div>
                  )}
                  
                  {editingId === note.id ? (
                    <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                      <Textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        placeholder="Edit your note..."
                        className="min-h-[100px]"
                        data-testid="textarea-edit-note"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={handleSave}
                          disabled={updateMutation.isPending || !editContent.trim()}
                          data-testid="button-save-note"
                        >
                          <Save className="h-3 w-3 mr-1" />
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleCancel}
                          data-testid="button-cancel-edit"
                        >
                          <X className="h-3 w-3 mr-1" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="text-sm space-y-3" data-testid="text-note-content">
                        {note.content.split('\n\n').map((paragraph, idx) => (
                          <p key={idx} className="whitespace-pre-wrap">
                            {paragraph.trim()}
                          </p>
                        ))}
                      </div>
                      <div
                        className="flex gap-2 mt-3 pt-2 border-t"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(note)}
                          data-testid={`button-edit-note-${note.id}`}
                        >
                          <Edit2 className="h-3 w-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteMutation.mutate(note.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-note-${note.id}`}
                        >
                          <Trash2 className="h-3 w-3 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
