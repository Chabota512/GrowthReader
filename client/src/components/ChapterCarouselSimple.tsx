import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { thinkAndGrowRichChapters } from "@shared/schema";

interface ChapterCarouselSimpleProps {
  currentIndex: number;
  onIndexChange: (index: number) => void;
}

export default function ChapterCarouselSimple({
  currentIndex,
  onIndexChange,
}: ChapterCarouselSimpleProps) {
  const [, navigate] = useLocation();
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [startX, setStartX] = useState(0);
  const dragRef = useRef<HTMLDivElement>(null);

  const chapters = thinkAndGrowRichChapters;
  const totalChapters = chapters.length;

  const handlePrevious = () => {
    const newIndex = (currentIndex - 1 + totalChapters) % totalChapters;
    onIndexChange(newIndex);
  };

  const handleNext = () => {
    const newIndex = (currentIndex + 1) % totalChapters;
    onIndexChange(newIndex);
  };

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    setStartX(clientX);
    setDragOffset(0);
  };

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const offset = clientX - startX;
    setDragOffset(offset);
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    
    setIsDragging(false);
    
    // Determine if we should change the slide based on drag distance
    const threshold = 50; // minimum drag distance to trigger a slide change
    
    if (dragOffset > threshold) {
      // Dragged right, go to previous
      handlePrevious();
    } else if (dragOffset < -threshold) {
      // Dragged left, go to next
      handleNext();
    }
    
    setDragOffset(0);
  };

  const handleCardClick = (index: number) => {
    if (isDragging) return; // Don't navigate if we're dragging
    
    if (index === currentIndex) {
      navigate(`/reader?chapter=${chapters[index].id}`);
    } else if (index === (currentIndex - 1 + totalChapters) % totalChapters) {
      handlePrevious();
    } else if (index === (currentIndex + 1) % totalChapters) {
      handleNext();
    }
  };

  const leftIndex = (currentIndex - 1 + totalChapters) % totalChapters;
  const rightIndex = (currentIndex + 1) % totalChapters;

  return (
    <div className="relative w-full h-[320px] flex items-center justify-center">
      <Button
        size="icon"
        variant="ghost"
        className="absolute left-0 z-50"
        onClick={handlePrevious}
        data-testid="button-carousel-left"
      >
        <ChevronLeft className="w-6 h-6" />
      </Button>

      <div 
        ref={dragRef}
        className="relative w-full max-w-md h-full flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
        onMouseDown={handleDragStart}
        onMouseMove={handleDragMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchStart={handleDragStart}
        onTouchMove={handleDragMove}
        onTouchEnd={handleDragEnd}
        style={{
          transform: `translateX(${dragOffset}px)`,
          transition: isDragging ? 'none' : 'transform 0.3s ease-out',
        }}
      >
        <div
          className="absolute left-2 top-1/2 -translate-y-1/2 w-32 h-44 cursor-pointer opacity-75 hover:opacity-90 transition-all duration-300 z-10"
          onClick={() => handleCardClick(leftIndex)}
          data-testid={`card-chapter-${chapters[leftIndex].id}`}
        >
          <div className="relative w-full h-full rounded-lg border border-border overflow-hidden shadow-md">
            <img 
              src={chapters[leftIndex].imageUrl} 
              alt={chapters[leftIndex].title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
            <div className="relative flex flex-col items-center justify-end h-full p-2 text-center">
              <p className="text-[10px] text-white/90 mb-0.5">chapter {leftIndex + 1}</p>
              <p className="text-xs font-semibold text-white line-clamp-2">{chapters[leftIndex].title}</p>
            </div>
          </div>
        </div>

        <div
          className="relative w-48 h-60 cursor-pointer z-30 transition-all duration-300 hover:scale-105"
          onClick={() => handleCardClick(currentIndex)}
          data-testid={`card-chapter-${chapters[currentIndex].id}`}
        >
          <div className="relative w-full h-full rounded-lg border-2 border-border overflow-hidden shadow-2xl">
            <img 
              src={chapters[currentIndex].imageUrl} 
              alt={chapters[currentIndex].title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
            <div className="relative flex flex-col items-center justify-end h-full p-4 text-center">
              <p className="text-sm font-bold text-white mb-1">chapter {currentIndex + 1}</p>
              <h3 className="text-lg font-bold text-white mb-2">{chapters[currentIndex].title}</h3>
              <p className="text-[10px] text-white/80">read chapter</p>
            </div>
          </div>
        </div>

        <div
          className="absolute right-2 top-1/2 -translate-y-1/2 w-32 h-44 cursor-pointer opacity-75 hover:opacity-90 transition-all duration-300 z-10"
          onClick={() => handleCardClick(rightIndex)}
          data-testid={`card-chapter-${chapters[rightIndex].id}`}
        >
          <div className="relative w-full h-full rounded-lg border border-border overflow-hidden shadow-md">
            <img 
              src={chapters[rightIndex].imageUrl} 
              alt={chapters[rightIndex].title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
            <div className="relative flex flex-col items-center justify-end h-full p-2 text-center">
              <p className="text-[10px] text-white/90 mb-0.5">chapter {rightIndex + 1}</p>
              <p className="text-xs font-semibold text-white line-clamp-2">{chapters[rightIndex].title}</p>
            </div>
          </div>
        </div>
      </div>

      <Button
        size="icon"
        variant="ghost"
        className="absolute right-0 z-50"
        onClick={handleNext}
        data-testid="button-carousel-right"
      >
        <ChevronRight className="w-6 h-6" />
      </Button>
    </div>
  );
}
