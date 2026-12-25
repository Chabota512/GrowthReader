import { Plus, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

interface CardGalleryProps {
  cards: Array<{ id: string; title: string; image?: string; createdAt?: number }>;
  onCardSelect: (cardId: string) => void;
  onAddCard: () => void;
  selectedCardId?: string;
  loading?: boolean;
}

export function CardGallery({ 
  cards, 
  onCardSelect, 
  onAddCard, 
  selectedCardId,
  loading = false 
}: CardGalleryProps) {
  if (loading) {
    return (
      <div className="flex gap-2 compact-card overflow-x-auto">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="min-w-[160px] h-[200px] rounded-md" />
        ))}
      </div>
    );
  }

  return (
    <ScrollArea className="w-full" data-testid="card-gallery">
      <div className="flex gap-2 compact-card pb-2">
        <Button
          variant="outline"
          onClick={onAddCard}
          className="min-w-[160px] h-[200px] flex-col gap-1.5 border-dashed hover-elevate"
          data-testid="button-add-card"
        >
          <Plus className="w-6 h-6" />
          <span className="text-xs font-medium">Add Card</span>
        </Button>

        {cards.map((card) => (
          <Card
            key={card.id}
            onClick={() => onCardSelect(card.id)}
            className={`min-w-[160px] cursor-pointer hover-elevate active-elevate-2 ${
              selectedCardId === card.id ? 'ring-2 ring-primary' : ''
            }`}
            data-testid={`card-item-${card.id}`}
          >
            <CardContent className="p-0 h-[200px] flex flex-col">
              {card.image ? (
                <div 
                  className="h-[140px] bg-cover bg-center rounded-t-md"
                  style={{ backgroundImage: `url(${card.image})` }}
                  data-testid={`card-image-${card.id}`}
                />
              ) : (
                <div className="h-[140px] bg-muted rounded-t-md flex items-center justify-center">
                  <FileText className="w-10 h-10 text-muted-foreground" />
                </div>
              )}
              <div className="p-2 flex-1 flex items-center justify-center">
                <h3 
                  className="text-xs font-medium text-center line-clamp-2"
                  data-testid={`card-title-${card.id}`}
                >
                  {card.title}
                </h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </ScrollArea>
  );
}
