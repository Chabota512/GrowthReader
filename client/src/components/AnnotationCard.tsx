import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";

interface AnnotationCardProps {
  id: string;
  type: "highlight" | "note" | "bookmark";
  text: string;
  note?: string;
  chapter: string;
  color?: string;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function AnnotationCard({
  id,
  type,
  text,
  note,
  chapter,
  color = "bg-yellow-200/40",
  onEdit,
  onDelete,
}: AnnotationCardProps) {
  return (
    <Card data-testid={`card-annotation-${id}`} className="p-4 hover-elevate transition-all">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <p className={`text-sm italic ${color} px-2 py-1 rounded inline-block mb-2`}>
            "{text}"
          </p>
          {note && (
            <p className="text-sm text-foreground mt-2">{note}</p>
          )}
        </div>
        <div className="flex gap-1 flex-shrink-0">
          <Button
            data-testid={`button-edit-${id}`}
            variant="ghost"
            size="icon"
            onClick={() => onEdit(id)}
            className="h-8 w-8"
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            data-testid={`button-delete-${id}`}
            variant="ghost"
            size="icon"
            onClick={() => onDelete(id)}
            className="h-8 w-8 text-destructive hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{chapter}</p>
    </Card>
  );
}
