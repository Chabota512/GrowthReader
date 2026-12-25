import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, Camera, Sparkles, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PhotoPickerProps {
  selectedImage?: string;
  onImageSelect: (imageUrl: string | undefined) => void;
  disabled?: boolean;
}

export function PhotoPicker({ selectedImage, onImageSelect, disabled = false }: PhotoPickerProps) {
  const [activeTab, setActiveTab] = useState<string>("upload");
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        onImageSelect(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAIGenerate = async () => {
    if (!aiPrompt.trim()) return;
    
    setIsGenerating(true);
    try {
      // Placeholder for AI image generation
      // In a real implementation, this would call an AI image generation API
      await new Promise(resolve => setTimeout(resolve, 2000));
      // For now, use a placeholder
      onImageSelect(`https://via.placeholder.com/400x300?text=${encodeURIComponent(aiPrompt)}`);
      setAiPrompt("");
    } catch (error) {
      console.error("Failed to generate image:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-3" data-testid="photo-picker">
      {selectedImage ? (
        <Card className="relative overflow-hidden">
          <CardContent className="p-0">
            <img
              src={selectedImage}
              alt="Selected"
              className="w-full h-48 object-cover"
              data-testid="selected-image"
            />
            <Button
              size="icon"
              variant="destructive"
              className="absolute top-2 right-2"
              onClick={() => onImageSelect(undefined)}
              disabled={disabled}
              data-testid="button-remove-image"
            >
              <X className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="upload" data-testid="tab-upload">
              <Upload className="w-4 h-4 mr-2" />
              Upload
            </TabsTrigger>
            <TabsTrigger value="camera" data-testid="tab-camera">
              <Camera className="w-4 h-4 mr-2" />
              Camera
            </TabsTrigger>
            <TabsTrigger value="ai" data-testid="tab-ai">
              <Sparkles className="w-4 h-4 mr-2" />
              AI Generate
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="mt-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              disabled={disabled}
              data-testid="input-file-upload"
            />
            <Button
              variant="outline"
              className="w-full h-32 border-dashed"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              data-testid="button-upload-file"
            >
              <div className="flex flex-col items-center gap-2">
                <Upload className="w-8 h-8" />
                <span className="text-sm">Click to upload image</span>
              </div>
            </Button>
          </TabsContent>

          <TabsContent value="camera" className="mt-3">
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
              disabled={disabled}
              data-testid="input-camera-capture"
            />
            <Button
              variant="outline"
              className="w-full h-32 border-dashed"
              onClick={() => cameraInputRef.current?.click()}
              disabled={disabled}
              data-testid="button-open-camera"
            >
              <div className="flex flex-col items-center gap-2">
                <Camera className="w-8 h-8" />
                <span className="text-sm">Take a photo</span>
              </div>
            </Button>
          </TabsContent>

          <TabsContent value="ai" className="mt-3 space-y-3">
            <div className="space-y-2">
              <Label htmlFor="ai-prompt">Describe the image</Label>
              <Input
                id="ai-prompt"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g., A serene mountain landscape at sunset..."
                disabled={disabled || isGenerating}
                data-testid="input-ai-prompt"
              />
            </div>
            <Button
              className="w-full"
              onClick={handleAIGenerate}
              disabled={!aiPrompt.trim() || disabled || isGenerating}
              data-testid="button-generate-ai"
            >
              {isGenerating ? (
                <>
                  <Sparkles className="w-4 h-4 mr-2 animate-pulse" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Image
                </>
              )}
            </Button>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
