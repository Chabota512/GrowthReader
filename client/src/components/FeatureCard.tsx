import { Card } from "@/components/ui/card";
import { Lock, Star } from "lucide-react";
import { LucideIcon } from "lucide-react";

interface FeatureCardProps {
  title: string;
  icon: LucideIcon;
  locked?: boolean;
  pinned?: boolean;
  progress?: number;
  onClick: () => void;
  onPin?: () => void;
}

export default function FeatureCard({
  title,
  icon: Icon,
  locked = false,
  pinned = false,
  progress = 0,
  onClick,
  onPin,
}: FeatureCardProps) {
  const handleClick = () => {
    if (!locked) {
      onClick();
    }
  };

  const handleLongPress = () => {
    if (!locked && onPin) {
      onPin();
    }
  };

  return (
    <Card
      data-testid={`card-feature-${title.toLowerCase().replace(/\s+/g, '-')}`}
      className={`relative aspect-square p-4 flex flex-col items-center justify-center gap-3 transition-all ${
        locked ? "opacity-50" : "hover-elevate active-elevate-2 cursor-pointer"
      }`}
      onClick={handleClick}
      onContextMenu={(e) => {
        e.preventDefault();
        handleLongPress();
      }}
    >
      {pinned && (
        <Star
          className="absolute top-2 right-2 w-4 h-4 text-primary fill-primary"
          data-testid="icon-pinned"
        />
      )}
      
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
        locked ? "bg-muted" : "bg-primary/10"
      }`}>
        {locked ? (
          <Lock className="w-8 h-8 text-muted-foreground" />
        ) : (
          <Icon className="w-8 h-8 text-primary" />
        )}
      </div>
      
      <h3 className="text-sm font-semibold text-center">{title}</h3>
      
      {locked && progress > 0 && (
        <div className="absolute bottom-2 left-2 right-2">
          <div className="bg-background/50 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-primary h-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground text-center mt-1">
            {progress}% to unlock
          </p>
        </div>
      )}
    </Card>
  );
}
