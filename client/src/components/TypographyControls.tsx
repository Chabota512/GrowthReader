import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { useTheme } from "./ThemeProvider";
import { Button } from "@/components/ui/button";

interface TypographyControlsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  lineHeight: number;
  onLineHeightChange: (height: number) => void;
}

export default function TypographyControls({
  open,
  onOpenChange,
  fontSize,
  onFontSizeChange,
  lineHeight,
  onLineHeightChange,
}: TypographyControlsProps) {
  const { theme, setTheme } = useTheme();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-auto">
        <SheetHeader className="mb-6">
          <SheetTitle>Reading Settings</SheetTitle>
        </SheetHeader>
        
        <div className="space-y-6 pb-4">
          <div className="space-y-3">
            <Label>Font Size</Label>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground w-8">A</span>
              <Slider
                data-testid="slider-font-size"
                value={[fontSize]}
                onValueChange={(val) => onFontSizeChange(val[0])}
                min={14}
                max={24}
                step={1}
                className="flex-1"
              />
              <span className="text-lg text-muted-foreground w-8">A</span>
            </div>
            <p className="text-sm text-muted-foreground text-center">{fontSize}px</p>
          </div>

          <div className="space-y-3">
            <Label>Line Height</Label>
            <div className="flex items-center gap-4">
              <Slider
                data-testid="slider-line-height"
                value={[lineHeight]}
                onValueChange={(val) => onLineHeightChange(val[0])}
                min={1.5}
                max={2.0}
                step={0.1}
                className="flex-1"
              />
            </div>
            <p className="text-sm text-muted-foreground text-center">{lineHeight.toFixed(1)}</p>
          </div>

          <div className="space-y-3">
            <Label>Theme</Label>
            <div className="grid grid-cols-3 gap-3">
              <Button
                data-testid="theme-button-light"
                variant={theme === "light" ? "default" : "outline"}
                onClick={() => setTheme("light")}
                className="h-12"
              >
                Light
              </Button>
              <Button
                data-testid="theme-button-dark"
                variant={theme === "dark" ? "default" : "outline"}
                onClick={() => setTheme("dark")}
                className="h-12"
              >
                Dark
              </Button>
              <Button
                data-testid="theme-button-sepia"
                variant={theme === "sepia" ? "default" : "outline"}
                onClick={() => setTheme("sepia")}
                className="h-12"
              >
                Sepia
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
