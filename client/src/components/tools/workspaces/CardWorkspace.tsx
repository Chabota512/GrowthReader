import { useState } from "react";
import { useToolContext } from "@/contexts/ToolContext";
import type { CardWorkspaceData } from "@/contexts/ToolContext";
import { CardGallery } from "../interactions/cards/CardGallery";
import { CardCreator } from "../interactions/cards/CardCreator";
import { CardWorkspaceView } from "../interactions/cards/CardWorkspaceView";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export function CardWorkspace() {
  const { data, loading, customAction, reload } = useToolContext();
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const { toast } = useToast();

  const cardData = data as CardWorkspaceData | null;

  const handleCreateCard = async (cardInfo: {
    title: string;
    image?: string;
    reminderTime?: string;
  }) => {
    try {
      await customAction('addWant', cardInfo);
      await reload(); // Reload data to show the new card
      toast({
        title: "Card created!",
        description: `"${cardInfo.title}" added to your workspace`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create card. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleLogAction = async (note?: string) => {
    if (!selectedCardId) return;
    
    try {
      await customAction('logAction', selectedCardId, note);
      toast({
        title: "Action logged!",
        description: "Your bead chain is growing 🎉",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log action. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteCard = async () => {
    if (!selectedCardId) return;
    
    try {
      await customAction('deleteWant', selectedCardId);
      setSelectedCardId(null);
      toast({
        title: "Card deleted",
        description: "Card removed from your workspace",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete card. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col compact-card space-y-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  const selectedCard = cardData?.cards.find(c => c.id === selectedCardId);

  if (selectedCard) {
    return (
      <CardWorkspaceView
        card={selectedCard}
        beadChain={cardData?.beadChain}
        streakData={cardData?.streakData}
        onBack={() => setSelectedCardId(null)}
        onLogAction={handleLogAction}
        onDeleteCard={handleDeleteCard}
      />
    );
  }

  return (
    <div className="h-full flex flex-col bg-background">
      <CardGallery
        cards={cardData?.cards || []}
        onCardSelect={setSelectedCardId}
        onAddCard={() => setCreatorOpen(true)}
      />

      <CardCreator
        open={creatorOpen}
        onOpenChange={setCreatorOpen}
        onCreateCard={handleCreateCard}
      />
    </div>
  );
}
