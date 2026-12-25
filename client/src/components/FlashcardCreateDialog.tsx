import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { InsertFlashcard } from '@shared/schema';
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

interface FlashcardCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  flashcardData: Omit<InsertFlashcard, 'front' | 'back' | 'nextReviewAt'>;
}

export function FlashcardCreateDialog({
  open,
  onOpenChange,
  flashcardData,
}: FlashcardCreateDialogProps) {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: async (data: InsertFlashcard) => {
      const res = await apiRequest('/api/flashcards', 'POST', data);
      return res.json();
    },
    onSuccess: () => {
      // Invalidate all flashcard queries (base and chapter-filtered)
      queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
      toast({
        title: 'Flashcard created',
        description: 'Your flashcard has been saved for review.',
      });
      setFront('');
      setBack('');
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to create flashcard. Please try again.',
        variant: 'destructive',
      });
      console.error('Flashcard creation error:', error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (front.trim() && back.trim()) {
      createMutation.mutate({
        ...flashcardData,
        front: front.trim(),
        back: back.trim(),
        masteryLevel: 0,
        nextReviewAt: Date.now(), // Review immediately
        reviewCount: 0,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="dialog-create-flashcard">
        <DialogHeader>
          <DialogTitle>Create Flashcard</DialogTitle>
          <DialogDescription>
            Create a flashcard to help you remember this concept
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {flashcardData.sourceText && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Source text:</Label>
              <div className="text-sm bg-muted/50 p-3 rounded font-mono">
                "{flashcardData.sourceText.slice(0, 150)}
                {flashcardData.sourceText.length > 150 ? '...' : ''}"
              </div>
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="flashcard-front">Front (Question)</Label>
            <Textarea
              id="flashcard-front"
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder="What do you want to remember?"
              className="min-h-[80px]"
              autoFocus
              data-testid="textarea-flashcard-front"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="flashcard-back">Back (Answer)</Label>
            <Textarea
              id="flashcard-back"
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder="The answer or explanation"
              className="min-h-[80px]"
              data-testid="textarea-flashcard-back"
            />
          </div>
          
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-flashcard"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || !front.trim() || !back.trim()}
              data-testid="button-submit-flashcard"
            >
              {createMutation.isPending ? 'Creating...' : 'Create Flashcard'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
