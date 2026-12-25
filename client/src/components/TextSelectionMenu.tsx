import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  Highlighter, 
  StickyNote, 
  BrainCircuit, 
  Copy, 
  BookmarkPlus,
  CreditCard,
  Play,
  Palette
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export interface TextSelectionMenuProps {
  isVisible: boolean;
  onHighlight?: (color: 'yellow' | 'green' | 'blue' | 'pink') => void;
  onNote?: () => void;
  onFlashcard?: () => void;
  onAskAI?: () => void;
  onCopy?: () => void;
  onBookmark?: () => void;
  onPlayFromHere?: () => void;
  onClose?: () => void;
}

const HIGHLIGHT_COLORS = [
  { name: 'yellow', class: 'bg-yellow-300 hover:bg-yellow-400', label: 'Yellow', color: '#fde047' },
  { name: 'green', class: 'bg-green-300 hover:bg-green-400', label: 'Green', color: '#86efac' },
  { name: 'blue', class: 'bg-blue-300 hover:bg-blue-400', label: 'Blue', color: '#93c5fd' },
  { name: 'pink', class: 'bg-pink-300 hover:bg-pink-400', label: 'Pink', color: '#f9a8d4' },
] as const;

export function TextSelectionMenu({
  isVisible,
  onHighlight,
  onNote,
  onFlashcard,
  onAskAI,
  onCopy,
  onBookmark,
  onPlayFromHere,
  onClose,
}: TextSelectionMenuProps) {
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [customColor, setCustomColor] = useState('#fde047');
  const menuRef = useRef<HTMLDivElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isVisible) {
      updatePosition();
    } else {
      setShowColorPicker(false);
    }
  }, [isVisible]);

  const updatePosition = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    const menuHeight = 60;
    const menuWidth = 320;
    
    // Calculate position relative to viewport (for position: fixed)
    let top = rect.top - menuHeight - 8;
    let left = rect.left + rect.width / 2 - menuWidth / 2;

    // If no space above, show below selection
    if (top < 10) {
      top = rect.bottom + 8;
    }

    // Keep menu within horizontal viewport bounds
    if (left < 10) {
      left = 10;
    } else if (left + menuWidth > window.innerWidth - 10) {
      left = window.innerWidth - menuWidth - 10;
    }

    // For position: fixed, use viewport coordinates directly (no scroll offset)
    setPosition({ top, left });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose?.();
      }
    };

    const handleScroll = () => {
      if (isVisible) {
        updatePosition();
      }
    };

    if (isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('scroll', handleScroll, true);
      window.addEventListener('resize', updatePosition);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  const handleHighlightClick = () => {
    setShowColorPicker(!showColorPicker);
  };

  const handleColorSelect = (color: 'yellow' | 'green' | 'blue' | 'pink') => {
    onHighlight?.(color);
    setShowColorPicker(false);
  };

  const handleCustomColorSelect = () => {
    // Map custom color to closest preset color
    const hex = customColor.toLowerCase();
    let closestColor: 'yellow' | 'green' | 'blue' | 'pink' = 'yellow';
    
    // Simple color matching based on hex value
    if (hex.includes('g') || hex.startsWith('#0') || hex.startsWith('#1') || hex.startsWith('#2') || hex.startsWith('#3') || hex.startsWith('#8') || hex.startsWith('#9') || hex.startsWith('#a')) {
      closestColor = 'green';
    } else if (hex.startsWith('#4') || hex.startsWith('#5') || hex.startsWith('#6') || hex.startsWith('#7')) {
      closestColor = 'blue';
    } else if (hex.includes('f') && hex.includes('a')) {
      closestColor = 'pink';
    }
    
    onHighlight?.(closestColor);
    setShowColorPicker(false);
  };

  const handleCopy = async () => {
    const selection = window.getSelection();
    const text = selection?.toString();
    if (text) {
      await navigator.clipboard.writeText(text);
      onCopy?.();
    }
  };

  return (
    <TooltipProvider delayDuration={300}>
      <div
        ref={menuRef}
        className="fixed z-50 bg-card/95 backdrop-blur-md border border-border/50 rounded-full shadow-xl"
        style={{
          top: `${position.top}px`,
          left: `${position.left}px`,
        }}
        data-testid="text-selection-menu"
      >
        <div className="flex items-center gap-0.5 px-2 py-1.5">
          <div className="relative">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleHighlightClick}
                  className="h-8 w-8 rounded-full cursor-pointer hover:bg-accent/50"
                  data-testid="button-highlight"
                >
                  <Highlighter className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="text-[10px] text-muted-foreground/70 px-2 py-1">
                Highlight
              </TooltipContent>
            </Tooltip>
            
            {showColorPicker && (
              <div className="absolute top-full left-0 mt-2 bg-card/95 backdrop-blur-md border border-border/50 rounded-full shadow-xl p-1.5 flex gap-1 z-50">
                {HIGHLIGHT_COLORS.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => handleColorSelect(color.name as 'yellow' | 'green' | 'blue' | 'pink')}
                    className={`w-6 h-6 rounded-full cursor-pointer transition-transform hover:scale-110 ${color.class}`}
                    title={color.label}
                    data-testid={`button-highlight-${color.name}`}
                  />
                ))}
                <div className="relative">
                  <button
                    onClick={() => colorInputRef.current?.click()}
                    className="w-6 h-6 rounded-full cursor-pointer transition-transform hover:scale-110 bg-gradient-to-br from-red-400 via-yellow-400 to-blue-400 flex items-center justify-center"
                    title="Custom Color"
                    data-testid="button-highlight-custom"
                  >
                    <Palette className="w-3 h-3 text-white drop-shadow-sm" />
                  </button>
                  <input
                    ref={colorInputRef}
                    type="color"
                    value={customColor}
                    onChange={(e) => {
                      setCustomColor(e.target.value);
                      // Apply immediately on change
                      setTimeout(() => {
                        const hex = e.target.value.toLowerCase();
                        let closestColor: 'yellow' | 'green' | 'blue' | 'pink' = 'yellow';
                        
                        if (hex.startsWith('#0') || hex.startsWith('#1') || hex.startsWith('#2') || hex.startsWith('#3') || hex.startsWith('#8') || hex.startsWith('#9') || hex.startsWith('#a')) {
                          closestColor = 'green';
                        } else if (hex.startsWith('#4') || hex.startsWith('#5') || hex.startsWith('#6') || hex.startsWith('#7')) {
                          closestColor = 'blue';
                        } else if (hex.includes('f') && (hex.includes('a') || hex.includes('9'))) {
                          closestColor = 'pink';
                        }
                        
                        onHighlight?.(closestColor);
                        setShowColorPicker(false);
                      }, 100);
                    }}
                    className="absolute inset-0 w-6 h-6 opacity-0 cursor-pointer"
                    data-testid="input-custom-color"
                  />
                </div>
              </div>
            )}
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onPlayFromHere}
                className="h-8 w-8 rounded-full cursor-pointer hover:bg-accent/50"
                data-testid="button-play-from-here"
              >
                <Play className="w-3.5 h-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="text-[10px] text-muted-foreground/70 px-2 py-1">
              Play from here
            </TooltipContent>
          </Tooltip>

          <div className="w-px h-5 bg-border/50 mx-0.5" />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onNote}
                className="h-8 w-8 rounded-full cursor-pointer hover:bg-accent/50"
                data-testid="button-add-note"
              >
                <StickyNote className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="text-[10px] text-muted-foreground/70 px-2 py-1">
              Add note
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onFlashcard}
                className="h-8 w-8 rounded-full cursor-pointer hover:bg-accent/50"
                data-testid="button-create-flashcard"
              >
                <CreditCard className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="text-[10px] text-muted-foreground/70 px-2 py-1">
              Create flashcard
            </TooltipContent>
          </Tooltip>

          <div className="w-px h-5 bg-border/50 mx-0.5" />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onAskAI}
                className="h-8 w-8 rounded-full cursor-pointer hover:bg-accent/50"
                data-testid="button-ask-ai"
              >
                <BrainCircuit className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="text-[10px] text-muted-foreground/70 px-2 py-1">
              Ask AI
            </TooltipContent>
          </Tooltip>

          <div className="w-px h-5 bg-border/50 mx-0.5" />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCopy}
                className="h-8 w-8 rounded-full cursor-pointer hover:bg-accent/50"
                data-testid="button-copy-selection"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="text-[10px] text-muted-foreground/70 px-2 py-1">
              Copy text
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}
