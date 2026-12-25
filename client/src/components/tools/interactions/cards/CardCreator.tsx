import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PhotoPicker } from "../media/PhotoPicker";
import { Clock } from "lucide-react";

interface CardCreatorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateCard: (data: { 
    title: string; 
    image?: string; 
    reminderTime?: string 
  }) => Promise<void>;
}

export function CardCreator({ open, onOpenChange, onCreateCard }: CardCreatorProps) {
  const [title, setTitle] = useState("");
  const [image, setImage] = useState<string | undefined>();
  const [reminderTime, setReminderTime] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) return;
    
    setIsSubmitting(true);
    try {
      await onCreateCard({
        title: title.trim(),
        image,
        reminderTime: reminderTime || undefined,
      });
      
      setTitle("");
      setImage(undefined);
      setReminderTime("");
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to create card:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px]" data-testid="dialog-card-creator">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-base">Create New Card</DialogTitle>
          <DialogDescription className="text-xs">
            Add a title, optional photo, and reminder time for your card.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="space-y-1">
            <Label htmlFor="card-title" className="text-xs">Title *</Label>
            <Input
              id="card-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter card title..."
              data-testid="input-card-title"
              disabled={isSubmitting}
              className="text-xs"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Photo (Optional)</Label>
            <PhotoPicker
              selectedImage={image}
              onImageSelect={setImage}
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="reminder-time" className="flex items-center gap-1.5 text-xs">
              <Clock className="w-3 h-3" />
              Reminder Time (Optional)
            </Label>
            <Input
              id="reminder-time"
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              data-testid="input-reminder-time"
              disabled={isSubmitting}
              className="text-xs"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            data-testid="button-cancel"
            size="sm"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!title.trim() || isSubmitting}
            data-testid="button-create-card"
            size="sm"
          >
            {isSubmitting ? "Creating..." : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
