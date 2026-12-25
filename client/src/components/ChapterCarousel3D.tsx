import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { thinkAndGrowRichChapters } from "@shared/schema";

interface ChapterCarousel3DProps {
  currentIndex: number;
  onIndexChange: (index: number) => void;
}

const TOTAL_CHAPTERS = 14;
const ANGLE_PER_CARD = 360 / TOTAL_CHAPTERS;

export default function ChapterCarousel3D({
  currentIndex,
  onIndexChange,
}: ChapterCarousel3DProps) {
  const [, navigate] = useLocation();
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [tempRotation, setTempRotation] = useState(0);
  const [radius, setRadius] = useState(400);
  const carouselRef = useRef<HTMLDivElement>(null);

  const chapters = thinkAndGrowRichChapters;

  // Update radius based on screen size
  useEffect(() => {
    const updateRadius = () => {
      const width = window.innerWidth;
      if (width >= 1024) setRadius(700);      // lg breakpoint
      else if (width >= 768) setRadius(550);  // md breakpoint
      else if (width >= 640) setRadius(450);  // sm breakpoint
      else setRadius(400);                     // mobile
    };

    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  const rotateLeft = () => {
    const newIndex = (currentIndex - 1 + TOTAL_CHAPTERS) % TOTAL_CHAPTERS;
    onIndexChange(newIndex);
    setRotation(rotation + ANGLE_PER_CARD);
  };

  const rotateRight = () => {
    const newIndex = (currentIndex + 1) % TOTAL_CHAPTERS;
    onIndexChange(newIndex);
    setRotation(rotation - ANGLE_PER_CARD);
  };

  const handleCardClick = (index: number) => {
    if (isDragging) return;
    
    if (index === currentIndex) {
      // Navigate to reader if clicking center card
      navigate(`/reader?chapter=${chapters[index].id}`);
    } else {
      // Rotate to center if clicking side card
      onIndexChange(index);
      setRotation(index * -ANGLE_PER_CARD);
    }
  };

  // Calculate z-index based on distance from center (center card on top)
  const getCardZIndex = (index: number) => {
    const distance = Math.abs(index - currentIndex);
    const wrappedDistance = Math.min(distance, TOTAL_CHAPTERS - distance);
    return 50 - wrappedDistance;
  };

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    setDragStartX(clientX);
    setTempRotation(rotation);
  };

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const deltaX = clientX - dragStartX;
    const newRotation = tempRotation + deltaX / 5;
    setRotation(newRotation);
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const normalizedRotation = ((rotation % 360) + 360) % 360;
    const nearestIndex = Math.round(-normalizedRotation / ANGLE_PER_CARD);
    const snappedIndex = ((nearestIndex % TOTAL_CHAPTERS) + TOTAL_CHAPTERS) % TOTAL_CHAPTERS;

    onIndexChange(snappedIndex);
    setRotation(snappedIndex * -ANGLE_PER_CARD);
  };

  return (
    <div className="relative w-full h-[350px] md:h-[450px] lg:h-[500px] flex items-center justify-center">
      {/* Arrow Buttons */}
      <Button
        size="icon"
        variant="outline"
        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-[100] bg-background/80 backdrop-blur-sm"
        onClick={rotateLeft}
        data-testid="button-carousel-left"
      >
        <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
      </Button>
      <Button
        size="icon"
        variant="outline"
        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-[100] bg-background/80 backdrop-blur-sm"
        onClick={rotateRight}
        data-testid="button-carousel-right"
      >
        <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
      </Button>

      {/* 3D Carousel Scene */}
      <div
        className="w-full h-full flex items-center justify-center"
        style={{ perspective: "1500px" }}
        onMouseDown={handleDragStart}
        onMouseMove={handleDragMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchStart={handleDragStart}
        onTouchMove={handleDragMove}
        onTouchEnd={handleDragEnd}
      >
        <div
          ref={carouselRef}
          className="relative w-[180px] h-[240px] sm:w-[220px] sm:h-[280px] md:w-[260px] md:h-[340px] lg:w-[300px] lg:h-[400px]"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateY(${rotation}deg)`,
            transition: isDragging ? "none" : "transform 0.6s ease-out",
          }}
        >
          {chapters.map((chapter, index) => {
            const angle = index * ANGLE_PER_CARD;
            const isCenter = index === currentIndex;
            const zIndex = getCardZIndex(index);

            return (
              <div
                key={chapter.id}
                className={`absolute inset-0 rounded-lg overflow-hidden cursor-pointer transition-all duration-300 ${
                  isCenter ? "ring-4 ring-primary shadow-2xl" : "shadow-lg"
                }`}
                style={{
                  transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                  backfaceVisibility: "hidden",
                  zIndex: zIndex,
                }}
                onClick={() => handleCardClick(index)}
                data-testid={`card-chapter-${chapter.id}`}
              >
                <div className="w-full h-full bg-card flex flex-col">
                  {/* Chapter Image */}
                  <div className="h-[60%] w-full overflow-hidden bg-muted">
                    <img
                      src={chapter.imageUrl}
                      alt={chapter.title}
                      className="w-full h-full object-cover"
                      draggable={false}
                    />
                  </div>

                  {/* Chapter Info */}
                  <div className="flex-1 flex flex-col items-center justify-center p-2 sm:p-3 md:p-4 text-center">
                    <h3 className="font-semibold text-xs sm:text-sm md:text-base mb-1" data-testid={`text-chapter-title-${chapter.id}`}>
                      {chapter.title}
                    </h3>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">click here</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
