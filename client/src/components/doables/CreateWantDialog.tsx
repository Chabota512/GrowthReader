import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface CreateWantDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapterId: string;
}

export default function CreateWantDialog({ open, onOpenChange, chapterId }: CreateWantDialogProps) {
  const [title, setTitle] = useState("");
  const [image, setImage] = useState("");
  const [reminderTime, setReminderTime] = useState("09:00");
  const { toast } = useToast();

  const createWantMutation = useMutation({
    mutationFn: async (data: { chapterId: string; title: string; image?: string; reminderTime?: string }) => {
      return await apiRequest('POST', '/api/wants', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/chapters', chapterId, 'wants'] });
      setTitle("");
      setImage("");
      setReminderTime("09:00");
      onOpenChange(false);
      toast({
        title: "Want created!",
        description: "Your definite purpose has been locked in."
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create want",
        variant: "destructive"
      });
    }
  });

  const handleCreate = () => {
    if (!title.trim()) {
      toast({
        title: "Enter your want",
        description: "What do you truly WANT? Be specific.",
        variant: "destructive"
      });
      return;
    }

    createWantMutation.mutate({
      chapterId,
      title: title.trim(),
      image: image || undefined,
      reminderTime,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="dialog-create-want">
        <DialogHeader>
          <DialogTitle>Define Your Desire</DialogTitle>
          <DialogDescription>
            What do you want with burning obsession? Be specific and vivid.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="want-title">What I Want</Label>
            <Input
              id="want-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="I want to earn $100,000 per year"
              data-testid="input-want-title"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="want-image">Image URL (optional)</Label>
            <Input
              id="want-image"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://example.com/image.jpg"
              data-testid="input-want-image"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reminder-time">Daily Reminder Time</Label>
            <Input
              id="reminder-time"
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              data-testid="input-reminder-time"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-create-want"
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreate}
            disabled={createWantMutation.isPending}
            data-testid="button-submit-create-want"
          >
            {createWantMutation.isPending ? "Creating..." : "Create Want"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
