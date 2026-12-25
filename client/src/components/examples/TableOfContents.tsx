import { useState } from 'react';
import TableOfContents from '../TableOfContents';
import { Button } from '@/components/ui/button';

export default function TableOfContentsExample() {
  const [open, setOpen] = useState(false);
  
  const chapters = [
    { id: 'ch1', title: 'Chapter 1: Thoughts Are Things', progress: 100, completed: true },
    { id: 'ch2', title: 'Chapter 2: Desire', progress: 100, completed: true },
    { id: 'ch3', title: 'Chapter 3: Faith', progress: 65, completed: false },
    { id: 'ch4', title: 'Chapter 4: Auto-Suggestion', progress: 0, completed: false },
  ];

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>Open Table of Contents</Button>
      <TableOfContents
        open={open}
        onOpenChange={setOpen}
        chapters={chapters}
        onChapterClick={(id) => console.log('Navigate to:', id)}
      />
    </div>
  );
}
