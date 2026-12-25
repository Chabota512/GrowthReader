import { useState } from 'react';
import TypographyControls from '../TypographyControls';
import { Button } from '@/components/ui/button';
import { ThemeProvider } from '../ThemeProvider';

export default function TypographyControlsExample() {
  const [open, setOpen] = useState(false);
  const [fontSize, setFontSize] = useState(18);
  const [lineHeight, setLineHeight] = useState(1.75);

  return (
    <ThemeProvider>
      <div className="p-4">
        <Button onClick={() => setOpen(true)}>Open Typography Controls</Button>
        <TypographyControls
          open={open}
          onOpenChange={setOpen}
          fontSize={fontSize}
          onFontSizeChange={setFontSize}
          lineHeight={lineHeight}
          onLineHeightChange={setLineHeight}
        />
      </div>
    </ThemeProvider>
  );
}
