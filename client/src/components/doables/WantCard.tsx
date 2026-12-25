import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flame, Clock } from "lucide-react";

interface WantCardProps {
  id: string;
  title: string;
  image?: string;
  reminderTime?: string;
  streak?: number;
  beadCount?: number;
  onClick: () => void;
}

export default function WantCard({
  id,
  title,
  image,
  reminderTime,
  streak = 0,
  beadCount = 0,
  onClick,
}: WantCardProps) {
  const backgroundImage = image || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <Card
        className="cursor-pointer overflow-hidden hover-elevate active-elevate-2 group"
        onClick={onClick}
        data-testid={`card-want-${id}`}
      >
        <div className="relative h-[180px]">
          <img
            src={backgroundImage}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="text-white font-bold text-base mb-2 line-clamp-2">
              {title}
            </h3>
            
            <div className="flex items-center gap-2 flex-wrap">
              {streak > 0 && (
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  <Flame className="w-3 h-3 mr-1 text-orange-400" />
                  {streak} day{streak !== 1 ? 's' : ''}
                </Badge>
              )}
              {beadCount > 0 && (
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  {beadCount} bead{beadCount !== 1 ? 's' : ''}
                </Badge>
              )}
              {reminderTime && (
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  <Clock className="w-3 h-3 mr-1" />
                  {reminderTime}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
