# Think and Grow Rich App - Design Guidelines

## Design Approach

**Selected Framework:** Apple Human Interface Guidelines (HIG) with Material Design influences
**Rationale:** This reader-first educational app prioritizes content clarity, readability, and focused interactions. Apple HIG's minimalist, content-focused approach combined with Material's structured component system creates an elegant reading experience that doesn't distract from the core content.

**Design Principles:**
- Content-first: Typography and readability are paramount
- Progressive disclosure: Features unlock as users progress
- Distraction-minimal: Clean interfaces with purposeful interactions
- Accessible: High contrast ratios, scalable text, clear hierarchy

---

## Color Palette

### Light Theme
- **Background:** 0 0% 98% (soft white)
- **Surface:** 0 0% 100% (pure white for cards)
- **Primary:** 220 90% 56% (confident blue)
- **Text Primary:** 0 0% 13% (deep charcoal)
- **Text Secondary:** 0 0% 45% (medium gray)
- **Border:** 0 0% 88% (light gray)
- **Accent:** 142 76% 36% (forest green for progress/completion)

### Dark Theme
- **Background:** 222 47% 11% (deep navy)
- **Surface:** 217 33% 17% (elevated navy)
- **Primary:** 220 90% 66% (bright blue)
- **Text Primary:** 0 0% 95% (near white)
- **Text Secondary:** 0 0% 65% (light gray)
- **Border:** 217 33% 25% (subtle border)
- **Accent:** 142 76% 46% (bright green)

### Sepia Theme
- **Background:** 38 44% 88% (warm cream)
- **Surface:** 38 44% 94% (lighter cream)
- **Primary:** 25 75% 47% (warm brown)
- **Text Primary:** 25 25% 20% (dark brown)
- **Text Secondary:** 25 15% 40% (medium brown)
- **Border:** 38 30% 75% (soft tan)
- **Accent:** 142 60% 40% (muted green)

### Functional Colors (All Themes)
- **Highlight Yellow:** 48 100% 67%
- **Highlight Green:** 142 76% 73%
- **Highlight Blue:** 200 90% 73%
- **Highlight Pink:** 330 80% 80%
- **Error:** 0 70% 50%
- **Success:** 142 76% 36%

---

## Typography

**Font Families:**
- **Reading Content:** Georgia, serif (for book text - excellent readability)
- **UI Elements:** SF Pro Display, -apple-system, system-ui (for navigation, buttons, labels)
- **Headings:** SF Pro Display, semibold (for chapter titles, section headers)

**Type Scale (Tailwind equivalents):**
- **Book Body:** text-lg (18px) with leading-relaxed (1.75) - default reading text
- **Book Body Large:** text-xl (20px) with leading-relaxed - user preference scaling
- **Chapter Title:** text-3xl (30px) font-semibold
- **Section Header:** text-xl (20px) font-semibold
- **UI Labels:** text-sm (14px) font-medium
- **UI Body:** text-base (16px)
- **Captions:** text-xs (12px) text-secondary

**Reading Experience:**
- Line height: 1.75 (adjustable 1.5-2.0)
- Paragraph spacing: 1.25em
- Max reading width: 680px (prose-lg equivalent)
- Letter spacing: Normal for body, slight tracking for headings

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16
- **Micro spacing:** p-2, gap-2 (8px) - between closely related elements
- **Standard spacing:** p-4, gap-4 (16px) - most common padding/gaps
- **Section spacing:** p-6, gap-6 (24px) - between card sections
- **Major spacing:** p-8, gap-8 (32px) - between major UI sections
- **Large spacing:** py-12, py-16 (48-64px) - vertical section separation

**Layout Patterns:**
- **Reader View:** Full-width content with max-w-prose centering, px-6 horizontal padding
- **Dashboard/Lists:** Cards with rounded-2xl corners, p-4 padding, gap-4 spacing
- **Chapter Hub:** Grid layout (grid-cols-2 on mobile) with gap-4
- **Bottom Navigation:** Fixed height (h-20), safe-area-inset-bottom support

---

## Component Library

### Navigation
- **Tab Bar:** Fixed bottom navigation with 4-5 tabs (Library, Reader, Dashboard, Settings)
  - Icon + label layout
  - Active state: Primary color with subtle scale
  - Inactive state: Text-secondary with normal scale
  - Smooth spring animation on tap

### Reader Components
- **Table of Contents:** Full-screen modal with hierarchical list
  - Chapter titles: font-semibold, text-base
  - Indented sections: pl-6, text-sm, text-secondary
  - Progress indicators: Small circular progress on the right
  - Tap to navigate with smooth scroll

- **Reading Controls Bar:** Floating bottom bar (above tab nav)
  - Background: Surface with blur backdrop
  - Icon buttons: ToC, Search, Bookmark, Settings
  - Minimal 44x44pt touch targets

- **Typography Controls Panel:** Bottom sheet
  - Font size slider with preview
  - Line height adjustment
  - Theme toggle (Light/Dark/Sepia) with live preview swatches

### Annotation Components
- **Highlight Selection Menu:** Contextual popup on text selection
  - Color options: 5 circular swatches (yellow, green, blue, pink, remove)
  - Add note button
  - Floating above selection with pointer/triangle

- **Note Card:** Expandable card in notes manager
  - Highlight preview with chosen color background
  - Note text in text-sm
  - Chapter/location metadata in text-xs, text-secondary
  - Swipe actions: Edit, Delete

### Chapter Hub
- **Feature Cards:** 2-column grid
  - Rounded-2xl corners
  - Aspect ratio: Square or 3:2
  - Locked state: Opacity 50%, lock icon, progress indicator
  - Unlocked state: Full opacity, subtle shadow
  - Pinned indicator: Star icon top-right

### Dashboard
- **Continue Reading Card:** Large card at top
  - Book cover thumbnail on left
  - Title + last chapter + progress on right
  - "Continue" button with primary color
  
- **Pinned Features:** 2-column grid below
  - Same styling as Chapter Hub cards
  - Unpin action on long-press

### AI Chat
- **Message Bubbles:** WhatsApp-style conversation
  - User messages: Right-aligned, primary background, white text
  - AI messages: Left-aligned, surface background, text-primary
  - Rounded-3xl corners with tail
  - Source indicator: Small badge (📘 book or 🌍 external)

- **Input Bar:** Fixed bottom with text input + send button
  - Background: Surface with top border
  - Multiline support with max height
  - Send button: Primary color, circular

### Buttons
- **Primary Button:** bg-primary, text-white, rounded-full, px-6 py-3, font-medium
- **Secondary Button:** bg-surface, text-primary, border-2 border-primary, rounded-full, px-6 py-3
- **Icon Button:** 44x44pt, rounded-full, active:scale-95 transition

### Progress Indicators
- **Reading Progress:** Circular progress ring (size-16) with percentage text
- **Chapter Progress:** Horizontal bar with rounded corners, h-2, bg-accent
- **Unlock Progress:** Ring with milestone markers, showing locked/unlocked features

---

## Interactions & Animations

**Animation Philosophy:** Subtle, purposeful, fast - never decorative
- **Screen Transitions:** 250ms ease-out slide or fade
- **Button Taps:** 150ms scale(0.95) spring feedback
- **Card Reveals:** 200ms fade-in with slight upward movement
- **Feature Unlocks:** 400ms celebration animation (scale + fade + confetti particles) - once per unlock
- **Progress Updates:** Smooth 300ms easing on bar fills

**Gestures:**
- **Swipe:** Horizontal swipe on note cards for edit/delete actions
- **Long Press:** On feature cards to pin/unpin
- **Pull to Refresh:** On dashboard and notes manager
- **Pinch to Zoom:** Not supported in reader (use typography controls instead)

---

## Reading Experience Details

**Book Content Display:**
- Paragraphs: mb-6 spacing between
- Quotes: Italic, pl-4, border-l-4 border-primary/30, my-8
- Lists: pl-6, list-disc, gap-2
- Emphasis: font-semibold or italic as needed
- Headings: Hierarchy with text-2xl, text-xl, text-lg

**Highlight Rendering:**
- Background color with 40% opacity
- Tap to view/edit note
- Smooth color transition on selection

**Smooth Scrolling:**
- Momentum scrolling enabled
- Scroll-to-section with smooth animation
- Preserve scroll position on app resume

---

## Accessibility

- **Minimum touch targets:** 44x44pt for all interactive elements
- **Contrast ratios:** WCAG AA compliant (4.5:1 for text, 3:1 for UI)
- **Dynamic Type support:** Typography scales with system font size settings
- **VoiceOver labels:** Descriptive labels for all icons and actions
- **Focus indicators:** Clear visual focus states for keyboard navigation

---

## Images

**No hero images required** - This is a content-focused reading app. Images are used sparingly:
- **Book Cover Thumbnails:** Small (64x64pt) on dashboard continue reading card
- **Feature Icons:** Custom icons for chapter hub cards (e.g., lightbulb for insights, wrench for tools)
- **Empty States:** Simple illustration + text for empty notes, no highlights yet, etc.

All images should use the app's color palette and maintain the minimal, focused aesthetic.