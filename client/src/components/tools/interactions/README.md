# Phase 1 Interaction Components

This directory contains reusable interaction components for the Practical Tools framework.

## Structure

```
interactions/
├── cards/
│   ├── CardGallery.tsx         - Horizontal scrollable gallery with tap-to-select
│   ├── CardCreator.tsx         - Modal form to create new cards
│   ├── CardWorkspaceView.tsx   - Full-screen view for selected cards
│   └── index.ts
├── media/
│   ├── PhotoPicker.tsx         - Photo upload/camera/AI generate interface
│   ├── MediaGallery.tsx        - Grid display of photos with selection
│   └── index.ts
├── gamification/
│   ├── BeadChain.tsx           - Visual chain of beads for action logging
│   ├── StreakCounter.tsx       - Display current/longest streak
│   ├── HeatMapCalendar.tsx     - GitHub-style activity calendar
│   └── index.ts
└── index.ts
```

## Usage Example

### Card Workspace Example

```typescript
import { useToolContext } from '@/contexts/ToolContext';
import { CardGallery, CardCreator, CardWorkspaceView } from '@/components/tools/interactions';
import { useState } from 'react';

function MyCardTool() {
  const { data, save, customAction } = useToolContext();
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);

  const handleCreateCard = async (cardData) => {
    await customAction('addWant', cardData);
  };

  const handleLogAction = async (note) => {
    if (selectedCardId) {
      await customAction('logAction', selectedCardId, note);
    }
  };

  const selectedCard = data?.cards?.find(c => c.id === selectedCardId);

  if (selectedCard) {
    return (
      <CardWorkspaceView
        card={selectedCard}
        beadChain={data.beadChain}
        streakData={data.streakData}
        onBack={() => setSelectedCardId(null)}
        onLogAction={handleLogAction}
      />
    );
  }

  return (
    <>
      <CardGallery
        cards={data?.cards || []}
        onCardSelect={setSelectedCardId}
        onAddCard={() => setIsCreatorOpen(true)}
        selectedCardId={selectedCardId}
      />
      <CardCreator
        open={isCreatorOpen}
        onOpenChange={setIsCreatorOpen}
        onCreateCard={handleCreateCard}
      />
    </>
  );
}
```

### Media Components Example

```typescript
import { PhotoPicker, MediaGallery } from '@/components/tools/interactions';
import { useState } from 'react';

function MyMediaTool() {
  const [selectedImage, setSelectedImage] = useState<string>();
  const [galleryImages] = useState([
    { id: '1', url: '/image1.jpg' },
    { id: '2', url: '/image2.jpg' },
  ]);

  return (
    <div>
      <PhotoPicker
        selectedImage={selectedImage}
        onImageSelect={setSelectedImage}
      />
      
      <MediaGallery
        images={galleryImages}
        onImageSelect={(id) => console.log('Selected:', id)}
      />
    </div>
  );
}
```

### Gamification Components Example

```typescript
import { BeadChain, StreakCounter, HeatMapCalendar } from '@/components/tools/interactions';
import { useToolContext } from '@/contexts/ToolContext';

function MyProgressTool() {
  const { data, customAction } = useToolContext();

  const handleLogAction = async (note) => {
    await customAction('logAction', note);
  };

  return (
    <div className="space-y-4">
      <StreakCounter
        currentStreak={data?.streakData?.current || 0}
        longestStreak={data?.streakData?.longest || 0}
      />
      
      <BeadChain
        beads={data?.beadChain || []}
        onAddBead={handleLogAction}
      />
      
      <HeatMapCalendar
        data={data?.beadChain?.map(b => ({
          date: new Date(b.createdAt).toISOString(),
          count: 1
        })) || []}
      />
    </div>
  );
}
```

## Features

### All Components Include:
- ✅ TypeScript interfaces for props
- ✅ `data-testid` attributes for testing
- ✅ Loading and error states where applicable
- ✅ Responsive mobile-first design
- ✅ Lucide icons
- ✅ shadcn/ui component integration
- ✅ Design system color adherence

### Component-Specific Features:

**CardGallery**
- Horizontal scrolling
- Add button with dashed border
- Selection state visualization
- Skeleton loading state

**CardCreator**
- Dialog modal interface
- Title input validation
- Photo picker integration
- Optional reminder time picker
- Form submission states

**CardWorkspaceView**
- Full-screen layout
- Back navigation
- Progress tracking with BeadChain
- Streak counter integration
- Activity log display

**PhotoPicker**
- Three input methods: Upload, Camera, AI Generate
- Tab-based interface
- Image preview and removal
- AI prompt input (placeholder implementation)

**MediaGallery**
- Grid layout (responsive: 2/3/4 columns)
- Single/multi-select support
- Selection overlay with checkmark
- Empty state handling

**BeadChain**
- Visual bead representation
- Growth animation on new actions
- Note dialog for logging
- Overflow handling (max display limit)

**StreakCounter**
- Current and longest streak display
- Fire and trophy icons
- Active today badge
- Color-coded intensity

**HeatMapCalendar**
- 365-day activity view
- GitHub-style heatmap
- Month labels
- Intensity gradient (5 levels)
- Hover tooltips with date/count
