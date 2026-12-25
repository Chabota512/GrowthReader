import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface MediaGalleryProps {
  images: Array<{ id: string; url: string; alt?: string }>;
  selectedImageIds?: string[];
  onImageSelect?: (imageId: string) => void;
  onImageDeselect?: (imageId: string) => void;
  multiSelect?: boolean;
  loading?: boolean;
}

export function MediaGallery({
  images,
  selectedImageIds = [],
  onImageSelect,
  onImageDeselect,
  multiSelect = false,
  loading = false,
}: MediaGalleryProps) {
  const [localSelected, setLocalSelected] = useState<Set<string>>(
    new Set(selectedImageIds)
  );

  const isSelected = (imageId: string) => localSelected.has(imageId);

  const handleImageClick = (imageId: string) => {
    if (isSelected(imageId)) {
      const newSelected = new Set(localSelected);
      newSelected.delete(imageId);
      setLocalSelected(newSelected);
      onImageDeselect?.(imageId);
    } else {
      if (multiSelect) {
        const newSelected = new Set(localSelected);
        newSelected.add(imageId);
        setLocalSelected(newSelected);
      } else {
        setLocalSelected(new Set([imageId]));
      }
      onImageSelect?.(imageId);
    }
  };

  if (loading) {
    return (
      <div 
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
        data-testid="media-gallery-loading"
      >
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="aspect-square rounded-xl" />
        ))}
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div 
        className="text-center py-12 text-muted-foreground"
        data-testid="media-gallery-empty"
      >
        <p>No images to display</p>
      </div>
    );
  }

  return (
    <div 
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
      data-testid="media-gallery"
    >
      {images.map((image) => {
        const selected = isSelected(image.id);
        return (
          <Card
            key={image.id}
            className={`relative overflow-hidden cursor-pointer hover-elevate active-elevate-2 ${
              selected ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => handleImageClick(image.id)}
            data-testid={`media-item-${image.id}`}
          >
            <CardContent className="p-0 aspect-square">
              <img
                src={image.url}
                alt={image.alt || `Image ${image.id}`}
                className="w-full h-full object-cover"
                data-testid={`media-image-${image.id}`}
              />
              {selected && (
                <div 
                  className="absolute inset-0 bg-primary/20 flex items-center justify-center"
                  data-testid={`media-selected-${image.id}`}
                >
                  <div className="bg-primary text-primary-foreground rounded-full p-2">
                    <Check className="w-6 h-6" />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
