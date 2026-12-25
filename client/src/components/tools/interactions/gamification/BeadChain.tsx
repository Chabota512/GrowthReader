import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface BeadChainProps {
  beads: Array<{
    id: string;
    note?: string;
    createdAt: number;
  }>;
  onAddBead: (note?: string) => Promise<void>;
  maxDisplay?: number;
}

export function BeadChain({ beads, onAddBead, maxDisplay = 20 }: BeadChainProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddBead = async () => {
    setIsSubmitting(true);
    try {
      await onAddBead(note.trim() || undefined);
      setNote("");
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Failed to add bead:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayBeads = beads.slice(0, maxDisplay);
  const hasMore = beads.length > maxDisplay;

  return (
    <div className="space-y-3" data-testid="bead-chain">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">
          Progress Chain
          <span className="ml-2 text-muted-foreground">
            ({beads.length} bead{beads.length !== 1 ? 's' : ''})
          </span>
        </div>
        <Button
          size="sm"
          onClick={() => setIsDialogOpen(true)}
          data-testid="button-add-bead"
        >
          <Plus className="w-4 h-4 mr-1" />
          Log Action
        </Button>
      </div>

      {beads.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">
          <p>No actions logged yet</p>
          <p className="mt-1">Start your progress chain!</p>
        </div>
      ) : (
        <div className="relative">
          <div className="flex flex-wrap gap-2">
            {displayBeads.map((bead, index) => (
              <div
                key={bead.id}
                className="relative group"
                data-testid={`bead-${bead.id}`}
              >
                <div
                  className="w-6 h-6 rounded-full bg-primary border-2 border-primary-border hover-elevate cursor-pointer transition-transform hover:scale-125"
                  title={
                    bead.note
                      ? `${new Date(bead.createdAt).toLocaleDateString()}: ${bead.note}`
                      : new Date(bead.createdAt).toLocaleDateString()
                  }
                />
                {index < displayBeads.length - 1 && (
                  <div className="absolute top-1/2 left-full w-2 h-0.5 bg-primary/30 -translate-y-1/2" />
                )}
              </div>
            ))}
            {hasMore && (
              <div className="flex items-center text-xs text-muted-foreground ml-2">
                +{beads.length - maxDisplay} more
              </div>
            )}
          </div>
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent data-testid="dialog-add-bead">
          <DialogHeader>
            <DialogTitle>Log Your Action</DialogTitle>
            <DialogDescription>
              Add an optional note about what you did today.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-4">
            <Label htmlFor="bead-note">Note (Optional)</Label>
            <Textarea
              id="bead-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What did you do? How did it go?"
              rows={4}
              disabled={isSubmitting}
              data-testid="textarea-bead-note"
            />
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              disabled={isSubmitting}
              data-testid="button-cancel-bead"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddBead}
              disabled={isSubmitting}
              data-testid="button-submit-bead"
            >
              {isSubmitting ? "Logging..." : "Log Action"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
