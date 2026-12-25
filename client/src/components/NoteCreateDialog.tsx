import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { InsertNote } from '@shared/schema';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface NoteCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  noteData: Omit<InsertNote, 'content'>;
}

export function NoteCreateDialog({
  open,
  onOpenChange,
  noteData,
}: NoteCreateDialogProps) {
  const [content, setContent] = useState('');
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: async (data: InsertNote) => {
      const res = await apiRequest('/api/notes', 'POST', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/chapters', noteData.chapterId, 'notes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      toast({
        title: 'Note created',
        description: 'Your note has been saved.',
      });
      setContent('');
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to create note. Please try again.',
        variant: 'destructive',
      });
      console.error('Note creation error:', error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim()) {
      createMutation.mutate({
        ...noteData,
        content: content.trim(),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="dialog-create-note">
        <DialogHeader>
          <DialogTitle>Add Note</DialogTitle>
          <DialogDescription>
            Add your thoughts or observations about the selected text.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {noteData.selectedText && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Selected text:</Label>
              <div className="text-sm bg-muted/50 p-3 rounded font-mono">
                "{noteData.selectedText.slice(0, 150)}
                {noteData.selectedText.length > 150 ? '...' : ''}"
              </div>
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="note-content">Your note</Label>
            <Textarea
              id="note-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What are your thoughts on this passage?"
              className="min-h-[120px]"
              autoFocus
              data-testid="textarea-note-content"
            />
          </div>
          
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-note"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || !content.trim()}
              data-testid="button-submit-note"
            >
              {createMutation.isPending ? 'Saving...' : 'Save Note'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
