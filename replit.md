# Think and Grow Rich - AI Reading App

## Project Overview
This is an interactive reading application for "Think and Grow Rich" by Napoleon Hill. The app provides a beautiful reading experience with progress tracking, chapter navigation, and interactive features that unlock as users read.

## Current Status: ✅ Reader with Real Content - WORKING

### Completed Features

#### 1. **Real Chapter Content Integration** ✅
- All 13 chapters loaded from actual markdown files in `attached_assets/`
- Chapter parsing system (`server/parseChapters.ts`) extracts:
  - Chapter titles
  - Sections with headings (ALL CAPS headings detected automatically)
  - Full chapter content parsed into readable paragraphs
- Content served via API endpoints and displayed in reader

#### 2. **Reader Component** ✅
- Clean, readable typography with serif font for book content
- Adjustable font size and line height controls
- Chapter title and number display
- Section-based content display
- Mark sections as read functionality
- Scroll-based progress tracking
- Navigation between chapters via Table of Contents

#### 3. **Progress Tracking System** ✅
- Scroll-based progress (tracks reading position)
- Section completion tracking (tick-based progress)
- Effective progress calculation (max of scroll/tick)
- Progress persists across sessions (in-memory storage)
- Feature unlocking based on reading progress

#### 4. **Chapter Navigation** ✅
- Table of Contents modal with all 13 chapters
- Direct chapter selection via URL params (`/reader?chapter=ch1`)
- Chapter Hub page showing all chapters with feature cards
- Dashboard with "Continue Reading" functionality

#### 5. **API Endpoints** ✅
All working and tested:
- `GET /api/chapters/:chapterId/sections` - Get chapter sections
- `GET /api/chapters/:chapterId/progress` - Get reading progress
- `POST /api/chapters/:chapterId/progress` - Update scroll progress
- `POST /api/chapters/:chapterId/sections/:sectionId/mark-read` - Mark section complete
- `GET /api/chapters/:chapterId/features` - Get chapter features
- `POST /api/features/:featureId/pin` - Pin/unpin features
- `GET /api/features/pinned` - Get pinned features

### Verified Chapters (E2E Tested)
- ✅ Chapter 1: "Introduction - The Man Who 'Thought' His Way Into Partnership With Thomas A. Edison"
  - Contains Barnes-Edison story
  - 439 paragraphs of real content
  - Multiple sections working correctly
- ✅ Chapter 2: "Desire" 
  - 7 sections of unique content
- ✅ Chapter 3: "Faith"
  - Multiple sections with chapter-specific content

### Technical Architecture

#### Frontend (React + TypeScript)
- **Framework**: React with Wouter for routing
- **State Management**: TanStack Query for server state
- **UI Components**: Shadcn UI + Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **Typography**: Serif font (Georgia) for reading content

#### Backend (Express + Node)
- **Framework**: Express.js with TypeScript
- **Storage**: In-memory storage with IStorage interface
- **Content Parsing**: Custom markdown parser for chapter files
- **API**: RESTful endpoints with Zod validation

#### Data Flow
1. Server starts → `parseAllChapters()` loads all 13 chapter markdown files
2. Chapters parsed into sections (detected by ALL CAPS headings)
3. Sections stored in MemStorage Map
4. Frontend requests sections via API
5. Reader displays real content with progress tracking

### Design System
Following Apple HIG with Material influences:
- **Colors**: Light/Dark/Sepia themes (defined in `design_guidelines.md`)
- **Typography**: Georgia for reading, SF Pro for UI
- **Spacing**: Consistent 2/4/6/8/12/16 scale
- **Components**: Cards, buttons, badges following design spec

### File Structure
```
├── client/src/
│   ├── pages/
│   │   ├── Reader.tsx          # Main reading interface
│   │   ├── ChapterHub.tsx      # Chapter selection
│   │   ├── Dashboard.tsx       # Continue reading + stats
│   │   └── ...
│   ├── components/
│   │   ├── TableOfContents.tsx # Chapter navigation
│   │   ├── TypographyControls.tsx
│   │   └── ui/                 # Shadcn components
│   └── App.tsx                 # Route configuration
├── server/
│   ├── routes.ts               # API endpoints
│   ├── storage.ts              # Data storage logic
│   ├── parseChapters.ts        # Chapter markdown parser
│   └── index.ts                # Express server
├── shared/
│   └── schema.ts               # TypeScript types
└── attached_assets/            # Book content
    ├── chapter-1_*.md          # Real chapter files
    ├── chapter-2_*.md
    └── ... (13 chapters total)
```

#### 6. **Text-to-Speech Audio Player** ✅
- Web Speech Synthesis API integration for chapter narration
- Sentence-by-sentence playback with visual highlighting
- Full playback controls:
  - Play, pause, resume, stop functionality
  - Speed adjustment (0.5x to 2.0x)
  - Voice selection from available system voices
  - Progress slider with seek functionality
- Click-to-seek: Click any sentence to jump to that position
- State persistence:
  - Audio position saved (sentence index)
  - Speed, voice, and playback state persisted
  - Automatic restoration on page revisit
- Media Session API integration for system media controls
- Comprehensive error handling with user feedback
- **Race condition prevention**: Generation token pattern prevents stale events
  - Each utterance captures a playbackId on creation
  - Event handlers validate playbackId before executing
  - All control operations (play/pause/seek/speed/voice) detach handlers, increment playbackId, and null utteranceRef before cancel
  - Eliminates timing vulnerabilities in TTS control flow
- Audio settings panel with expanded controls
- API endpoint: `PATCH /api/chapters/:chapterId/audio`

#### 7. **Key Insights & Practical Tools** ✅
- Comprehensive content for all 13 chapters based on authentic Napoleon Hill text
- **Key Insights** for each chapter:
  - 6 Core Principles (fundamental truths from the chapter)
  - 6 Key Takeaways (important lessons and stories)
  - 6 Practical Applications (how to apply the principles)
  - Real quotes from the original book
  - Specific examples (Barnes & Edison, Dr. Gunsaulus, Gandhi, Fannie Hurst, etc.)
- **4 Practical Tools per chapter** (52 total tools):
  - Worksheets for planning and reflection
  - Exercises for daily practice
  - Journals for deep introspection
  - Checklists for tracking progress
  - Interactive content tied directly to chapter stories and concepts
- API endpoints:
  - `GET /api/chapters/:chapterId/insights` - Get key insights
  - `GET /api/chapters/:chapterId/tools` - Get practical tools
  - `POST /api/chapters/:chapterId/tools/:toolId/response` - Save tool responses
- Content structure in `shared/chapterContent.ts` (2400+ lines)
- UI pages at `client/src/pages/Insights.tsx` and `client/src/pages/Tools.tsx`

### Next Steps (Not Yet Implemented)
1. **Annotations & Highlights**
   - Text selection and highlighting
   - Add notes to highlights
   - Color-coded highlights (yellow, green, blue, pink)
   - Export/import annotations

2. **Search Functionality**
   - Full-text search across all chapters
   - Search results with context snippets
   - Jump to search results

3. **Additional Features**
   - Reading statistics dashboard
   - Streak tracking
   - Glossary of terms
   - AI Chat Q&A over book content

4. **Persistence**
   - Database integration (currently in-memory only)
   - User accounts
   - Cloud sync for progress/annotations

### How to Run
```bash
# The workflow "Start application" is already configured
# It runs: npm run dev
# Server: http://localhost:5000
# API available at: http://localhost:5000/api/*
```

### Testing Status
- ✅ Reader loads real content from markdown files
- ✅ Multiple chapters verified (Ch1, Ch2, Ch3)
- ✅ Mark as Read functionality working
- ✅ Progress tracking functional
- ✅ Typography controls working
- ✅ Chapter navigation via ToC working

#### 8. **Polished Chapters Page** ✅
- Simplified 2D carousel with stacked card layout replacing 3D rotation
- Beautiful chapter images as card backgrounds with gradient overlays
- Clean design with:
  - Center card: Prominent chapter display with subtle border
  - Side cards: Increased opacity (60%) for better visibility
  - All cards show chapter images with readable text overlays
- Pill-style badge tabs for Notes, Highlights, and Flashcards
- Clean header with "Chapters" title
- Simplified insights section with numbered list format
- Bright green "DOABLES" action button
- Component: `ChapterCarouselSimple.tsx`

### Recent Changes
- **2025-11-09**: Updated chapter images with real stock photos
  - Downloaded 14 professional stock images matching each chapter's theme
  - Images stored in `public/chapter-images/` directory
  - Updated all chapter imageUrl paths in `shared/schema.ts` to reference new images
  - Each image carefully selected to represent chapter concepts:
    - Ch1: Abstract thoughts becoming reality
    - Ch2: Mountain peak representing burning desire
    - Ch3: Light breaking through darkness (faith)
    - Ch4: Meditation/self-reflection imagery
    - Ch5: Ancient library representing specialized knowledge
    - Ch6: Creative lightbulb moment (imagination)
    - Ch7: Strategic planning blueprints
    - Ch8: Crossroads representing decisive moments
    - Ch9: Mountain climbing (persistence)
    - Ch10: Teamwork and collaboration (master mind)
    - Ch11: Creative energy transformation
    - Ch12: Deep ocean depths (subconscious mind)
    - Ch13: Neural networks (the brain)
    - Ch14: Spiritual awakening (sixth sense)
  - E2E tested carousel navigation with verified image display
- **2025-11-08**: Polished Chapters page with new simplified carousel design
  - Created new ChapterCarouselSimple component with stacked card layout
  - Added chapter images as card backgrounds with gradient overlays for readability
  - Reduced center card border from border-4 to border-2 for cleaner look
  - Increased side card opacity from 40% to 60% for better visibility
  - Replaced outline buttons with pill-style badge tabs
  - Updated page layout with proper header and spacing
  - All cards now use dynamic chapter data and images
- **2025-11-08**: Fixed application startup and insights API
  - Fixed missing imports in App.tsx (ThemeProvider, SidebarProvider, TooltipProvider, AppSidebar)
  - Fixed TypeScript interface definitions in chapterContent.ts (added "number" and "date" types, fixed ChecklistItem)
  - Added centralized mappings (chapterInsightsMap, chapterToolsMap) to chapterContent.ts
  - Fixed insights API endpoint to use chapterInsightsMap instead of parsed chapter data
  - Fixed TypeScript errors in routes.ts (duplicate id key, type narrowing in search)
  - All 14 chapters now have working insights API endpoints
  - Application running successfully with no LSP errors or browser console errors
- **2025-10-01**: Completed Key Insights & Practical Tools implementation
  - Added comprehensive content for all 13 chapters (2400+ lines in chapterContent.ts)
  - Each chapter has 6 principles, 6 takeaways, 6 applications
  - Created 52 practical tools (4 per chapter): worksheets, exercises, journals, checklists
  - All content derived from authentic Napoleon Hill text with real quotes and stories
  - Updated backend routes to dynamically serve insights and tools for all chapters
  - Architect-reviewed and approved - no TypeScript errors, clean implementation
- **2025-10-01**: Completed text-to-speech audio player implementation
  - Full Web Speech Synthesis API integration
  - Sentence-by-sentence playback with visual highlighting
  - Comprehensive playback controls (play, pause, speed, voice selection)
  - State persistence for position, speed, voice, and playback status
  - **Improved race condition fix**: Replaced boolean suppression with generation token pattern
    - playbackIdRef counter invalidates stale utterance events
    - All control operations detach handlers, increment playbackId, and null utteranceRef
    - Eliminates all timing vulnerabilities in TTS control flow
  - Media Session API integration for system-level controls
- **2025-09-30**: Verified reader displays real chapter content from markdown files
  - Tested Chapters 1, 2, and 3 with E2E tests
  - Confirmed all 13 chapters properly parsed and stored
  - Progress tracking and section completion working correctly
