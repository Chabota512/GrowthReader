import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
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
import { Card } from '@/components/ui/card';
import { Sparkles, Loader2, ExternalLink, Bot } from 'lucide-react';

interface AskAIDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapterId: string;
  selectedText?: string;
}

interface Reference {
  id: number;
  title: string;
  url?: string;
  chapter?: string;
}

interface AIResponse {
  content: string;
  source: 'book' | 'external';
  references?: Reference[];
}

export function AskAIDialog({
  open,
  onOpenChange,
  chapterId,
  selectedText,
}: AskAIDialogProps) {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState<AIResponse | null>(null);
  const [allowExternal, setAllowExternal] = useState(false);
  const [lastFullQuestion, setLastFullQuestion] = useState<string>('');

  const askMutation = useMutation({
    mutationFn: async ({ query, allowExternalSearch }: { query: string; allowExternalSearch: boolean }) => {
      const res = await apiRequest('POST', `/api/chapters/${chapterId}/ai-chat`, {
        message: query,
        allowExternal: allowExternalSearch,
      });
      return res.json();
    },
    onSuccess: (data) => {
      setResponse({
        content: data.content,
        source: data.source || 'book',
        references: data.references || [],
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim()) {
      const fullQuestion = selectedText
        ? `Regarding this text: "${selectedText.slice(0, 200)}${selectedText.length > 200 ? '...' : ''}"\n\n${question}`
        : question;

      setLastFullQuestion(fullQuestion);
      askMutation.mutate({ query: fullQuestion, allowExternalSearch: allowExternal });
    }
  };

  const handleAllowExternal = () => {
    setAllowExternal(true);
    // Re-submit the last full question with external search enabled
    if (lastFullQuestion) {
      askMutation.mutate({ query: lastFullQuestion, allowExternalSearch: true });
    }
  };

  const handleClose = () => {
    setQuestion('');
    setResponse(null);
    setAllowExternal(false);
    setLastFullQuestion('');
    onOpenChange(false);
  };

  const needsExternalPermission = response?.content?.toLowerCase().includes('search outside') ||
                                   response?.content?.toLowerCase().includes('outside the book');

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      if (!newOpen) {
        handleClose();
      }
    }}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col" data-testid="dialog-ask-ai">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Ask AI
          </DialogTitle>
          <DialogDescription>
            Get AI-powered insights about the selected text
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4">
          {selectedText && (
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Selected text:</Label>
              <div className="text-sm bg-muted/50 p-3 rounded font-mono max-h-24 overflow-y-auto">
                "{selectedText.slice(0, 300)}
                {selectedText.length > 300 ? '...' : ''}"
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ai-question">Your question</Label>
              <Textarea
                id="ai-question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What would you like to know about this?"
                className="min-h-[100px]"
                autoFocus
                data-testid="textarea-ai-question"
              />
            </div>

            <Button
              type="submit"
              disabled={askMutation.isPending || !question.trim()}
              className="w-full"
              data-testid="button-submit-ai-question"
            >
              {askMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Thinking...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Ask AI
                </>
              )}
            </Button>
          </form>

          {response && (
            <Card className="p-4 space-y-3" data-testid="card-ai-response">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="w-4 h-4" />
                <span>AI Response</span>
                {response.source === 'external' && (
                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                    External
                  </span>
                )}
              </div>

              <div className="prose prose-sm max-w-none">
                {response.content.split('\n\n').map((paragraph, idx) => (
                  <p key={idx} className="mb-3 last:mb-0">
                    {paragraph}
                  </p>
                ))}
              </div>

              {response.references && response.references.length > 0 && (
                <div className="mt-4 pt-4 border-t space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                    <ExternalLink className="w-4 h-4" />
                    <span>References</span>
                  </div>
                  <div className="space-y-2">
                    {response.references.map((ref) => (
                      <div
                        key={ref.id}
                        className="flex gap-2 text-sm p-2 rounded bg-muted/30 hover-elevate"
                        data-testid={`reference-${ref.id}`}
                      >
                        <span className="text-primary font-mono font-semibold">[{ref.id}]</span>
                        <div className="flex-1">
                          <div className="font-medium">{ref.title}</div>
                          {ref.chapter && (
                            <div className="text-xs text-muted-foreground">{ref.chapter}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {needsExternalPermission && response.source !== 'external' && (
                <div className="flex gap-2 pt-2 border-t pt-3">
                  <Button
                    onClick={handleAllowExternal}
                    variant="outline"
                    size="sm"
                    data-testid="button-allow-external-search"
                  >
                    Yes, search outside the book
                  </Button>
                </div>
              )}

              <div className="flex gap-2 pt-2 border-t mt-3">
                <Button
                  onClick={() => {
                    setResponse(null);
                    setQuestion('');
                    setAllowExternal(false); // Reset permission for new question
                    setLastFullQuestion('');
                  }}
                  variant="outline"
                  size="sm"
                  data-testid="button-ask-another"
                >
                  Ask another question
                </Button>
                <Button
                  onClick={handleClose}
                  variant="default"
                  size="sm"
                  data-testid="button-close-ai"
                >
                  Done
                </Button>
              </div>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}