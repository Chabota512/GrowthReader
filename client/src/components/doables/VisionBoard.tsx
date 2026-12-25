import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Download, X, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { VisionBoardImage } from "@shared/schema";

interface VisionBoardProps {
  wantTitle: string;
  images: VisionBoardImage[];
  overlayText: string;
  onImagesChange: (images: VisionBoardImage[]) => void;
  onOverlayTextChange: (text: string) => void;
}

export default function VisionBoard({
  wantTitle,
  images,
  overlayText,
  onImagesChange,
  onOverlayTextChange,
}: VisionBoardProps) {
  const [isDragging, setIsDragging] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  
  useEffect(() => {
    return () => {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
  }, []);

  const handleAddImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file",
        description: "Please upload an image file",
        variant: "destructive"
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const newImage: VisionBoardImage = {
        id: `img-${Date.now()}`,
        url: event.target?.result as string,
        x: Math.random() * 200,
        y: Math.random() * 200,
        width: 200,
        height: 200,
      };
      onImagesChange([...images, newImage]);
    };
    reader.readAsDataURL(file);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = (id: string) => {
    onImagesChange(images.filter(img => img.id !== id));
  };

  const handleExport = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;

    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const loadPromises = images.map(img => {
      return new Promise<void>((resolve) => {
        const image = new Image();
        image.onload = () => {
          ctx.drawImage(image, img.x, img.y, img.width, img.height);
          resolve();
        };
        image.onerror = () => resolve();
        image.src = img.url;
      });
    });

    Promise.all(loadPromises).then(() => {
      if (overlayText) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, canvas.height - 100, canvas.width, 100);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 32px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(overlayText, canvas.width / 2, canvas.height - 50);
      }

      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'vision-board.png';
          link.click();
          URL.revokeObjectURL(url);
          
          toast({
            title: "Vision board exported!",
            description: "Saved as vision-board.png"
          });
        }
      });
    });
  };

  return (
    <div className="space-y-3" data-testid="component-vision-board">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">Vision Board</h3>
          <p className="text-xs text-muted-foreground">
            Create a visual reminder of your goal
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            data-testid="button-add-image"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Image
          </Button>
          <Button
            size="sm"
            onClick={handleExport}
            disabled={images.length === 0}
            data-testid="button-export"
          >
            <Download className="w-4 h-4 mr-1" />
            Export
          </Button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAddImage}
      />

      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="space-y-2">
            <Label htmlFor="overlay-text" className="text-sm">Vision Statement</Label>
            <Input
              id="overlay-text"
              value={overlayText}
              onChange={(e) => onOverlayTextChange(e.target.value)}
              placeholder="Your goal in one sentence"
              data-testid="input-overlay-text"
            />
          </div>

          <div className="relative w-full h-[400px] bg-muted/30 rounded-md border-2 border-dashed border-border overflow-hidden">
            {images.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
                <ImageIcon className="w-12 h-12 mb-2" />
                <p className="text-sm">Add images to build your vision board</p>
              </div>
            ) : (
              <div className="relative w-full h-full">
                {images.map((img) => (
                  <motion.div
                    key={img.id}
                    drag
                    dragMomentum={false}
                    onDragStart={() => setIsDragging(img.id)}
                    onDragEnd={(event, info) => {
                      setIsDragging(null);
                      const updated = images.map(image => {
                        if (image.id === img.id) {
                          return {
                            ...image,
                            x: image.x + info.offset.x,
                            y: image.y + info.offset.y,
                          };
                        }
                        return image;
                      });
                      onImagesChange(updated);
                    }}
                    className="absolute cursor-move group"
                    style={{
                      left: img.x,
                      top: img.y,
                      width: img.width,
                      height: img.height,
                    }}
                    data-testid={`draggable-image-${img.id}`}
                  >
                    <img
                      src={img.url}
                      alt="Vision board"
                      className="w-full h-full object-cover rounded-md shadow-lg"
                      draggable={false}
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6"
                      onClick={() => handleRemoveImage(img.id)}
                      data-testid={`button-remove-image-${img.id}`}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </motion.div>
                ))}
                
                {overlayText && (
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-4">
                    <p className="text-white text-center font-bold text-lg">
                      {overlayText}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Drag images to arrange them. Export as wallpaper when ready.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
