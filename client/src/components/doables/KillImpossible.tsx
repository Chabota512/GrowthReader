import { useState, useRef } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Sparkles, Flame } from "lucide-react";

interface KillImpossibleProps {
  replacementPhrase?: string;
  onKill: () => void;
  isLoading: boolean;
}

export default function KillImpossible({
  replacementPhrase,
  onKill,
  isLoading,
}: KillImpossibleProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showBurn, setShowBurn] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);
  const trashRef = useRef<HTMLDivElement>(null);

  const y = useMotionValue(0);
  const opacity = useTransform(y, [0, 150], [1, 0.3]);

  const checkTrashOverlap = (dragElement: HTMLElement, trashElement: HTMLElement) => {
    const dragRect = dragElement.getBoundingClientRect();
    const trashRect = trashElement.getBoundingClientRect();

    return !(
      dragRect.right < trashRect.left ||
      dragRect.left > trashRect.right ||
      dragRect.bottom < trashRect.top ||
      dragRect.top > trashRect.bottom
    );
  };

  const handleDragEnd = (event: any, info: any) => {
    setIsDragging(false);

    if (dragRef.current && trashRef.current) {
      const isOverTrash = checkTrashOverlap(dragRef.current, trashRef.current);

      if (isOverTrash) {
        setShowBurn(true);
        setTimeout(() => {
          onKill();
          setShowBurn(false);
        }, 800);
      }
    }
  };

  return (
    <div className="space-y-3" data-testid="component-kill-impossible">
      <h3 className="text-base font-semibold">Kill "Impossible"</h3>
      <p className="text-xs text-muted-foreground">
        Drag the word to the trash and watch it burn
      </p>

      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Draggable "IMPOSSIBLE" */}
          <div className="flex justify-center items-center min-h-[120px]">
            {!replacementPhrase ? (
              <motion.div
                ref={dragRef}
                drag="y"
                dragConstraints={{ top: 0, bottom: 200 }}
                dragElastic={0.2}
                onDragStart={() => setIsDragging(true)}
                onDragEnd={handleDragEnd}
                style={{ y, opacity }}
                className="cursor-move"
                data-testid="draggable-impossible"
              >
                <div className={`
                  px-8 py-4 border-2 border-dashed rounded-md
                  ${isDragging ? 'border-destructive bg-destructive/10' : 'border-border'}
                  ${showBurn ? 'animate-pulse bg-orange-500/20' : ''}
                `}>
                  <p className="text-2xl font-bold text-muted-foreground tracking-wider">
                    IMPOSSIBLE
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="px-8 py-4 bg-primary/10 border-2 border-primary rounded-md"
              >
                <p className="text-xl font-bold text-primary text-center">
                  {replacementPhrase}
                </p>
              </motion.div>
            )}
          </div>

          {/* Trash Can */}
          {!replacementPhrase && (
            <div className="flex justify-center">
              <div
                ref={trashRef}
                className={`
                  p-6 rounded-full transition-all
                  ${isDragging ? 'bg-destructive/20 scale-110' : 'bg-muted/50 scale-100'}
                  ${showBurn ? 'bg-orange-500/30' : ''}
                `}
                data-testid="trash-target"
              >
                <Trash2 className={`
                  w-12 h-12
                  ${isDragging ? 'text-destructive' : 'text-muted-foreground'}
                  ${showBurn ? 'text-orange-500' : ''}
                `} />
              </div>
            </div>
          )}

          {/* Action Button (alternative to drag) */}
          <div className="text-center">
            {replacementPhrase ? (
              <Button
                size="sm"
                variant="outline"
                onClick={onKill}
                disabled={isLoading}
                data-testid="button-regenerate"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Generate New Phrase
              </Button>
            ) : (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  setShowBurn(true);
                  setTimeout(() => {
                    onKill();
                    setShowBurn(false);
                  }, 800);
                }}
                disabled={isLoading}
                data-testid="button-trash-impossible"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                {isLoading ? "Generating..." : "Or click to trash"}
              </Button>
            )}
          </div>

          {showBurn && (
            <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-50">
              <motion.div
                initial={{ scale: 1, opacity: 1 }}
                animate={{ scale: 3, opacity: 0 }}
                transition={{ duration: 0.8 }}
              >
                <Flame className="w-24 h-24 text-orange-500" />
              </motion.div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
