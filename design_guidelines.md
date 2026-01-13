# Viaggi Hidden Gems - Design Guidelines

## Design Approach
**Reference-Based Design** drawing from travel discovery leaders: Airbnb (clean exploration), Atlas Obscura (adventure feel), and Nomad List (community-driven). The aesthetic balances wanderlust inspiration with practical utility.

## Typography
- **Headings**: Inter Bold (900) for hero titles, 700 for section headers
- **Body**: Inter Regular (400) for descriptions, Medium (500) for emphasis
- **Accent**: Spectral (serif) Italic for evocative location quotes and taglines
- **Scale**: text-5xl/text-6xl (hero), text-3xl (sections), text-xl (cards), text-base (body)

## Layout System
**Spacing Primitives**: Use Tailwind units of 3, 4, 6, 8, 12, 16, 20, 24
- Section padding: py-16 md:py-24
- Card spacing: p-6
- Grid gaps: gap-6 md:gap-8
- Container: max-w-7xl with px-4 md:px-6

## Component Library

### Navigation
Sticky header with blurred backdrop, logo left, nav center (Discover, Quest Board, Offline Kit), CTA right ("Add Gem" button)

### Hero Section
Full-viewport height with immersive destination image, centered overlay content with blurred-background CTA buttons, search bar below headline

### Gem Discovery Cards
Image-first cards (aspect-ratio-4/3), location tag overlay (top-left), hidden score badge (top-right), hover lift effect, truncated description with "Learn more" link

### Quest Board
Card-based layout with author avatar, budget/date/interests badges, message count indicator, grid layout (2-3 columns desktop)

### Region Packs
Download cards with region preview images, gem count, included features list (emergency contacts, phrases, maps), prominent download button

### Photo Upload
Drag-drop zone with preview thumbnails, EXIF data display, location confirmation map

### Emergency Panel
Expandable accordion by country, color-coded contact types (police, medical, embassy), quick-call buttons

## Images Strategy
**Essential Images**:
- Hero: Wide landscape showing hidden gem discovery moment (hikers finding scenic vista)
- Gem Cards: Destination photos (4:3 ratio) for each location
- Region Packs: Representative regional landscapes
- Quest Board: User avatars (default illustrated icons if no photo)
- About/How It Works: Illustrated journey graphics

**Hero Implementation**: Large, cinematic hero image (min-h-screen) with gradient overlay (from transparent to black/60% opacity at bottom), buttons with backdrop-blur-md and semi-transparent backgrounds

## Key Screens

### Homepage
Hero → Featured Regions (3-col grid) → How It Works (illustrated steps) → Recent Gems (masonry/card grid) → Quest Board Preview → Offline Kit CTA

### Discover Page
Filter sidebar (region, country, type, hidden score slider), map view toggle, sortable gem grid, infinite scroll

### Gem Detail
Image gallery carousel → Stats bar (hidden score, season, difficulty, budget) → Description → Transport info → Community photos → Similar gems

### Quest Board
Active quests grid → Create quest modal (form with map picker) → Quest detail with message thread

### Offline Kit
Region selector → Pack preview (contents list) → Download manager → Cached packs list

## Distinctive Elements
- **Hidden Score Visualization**: 5-gem icon scale with fill states
- **Region Badges**: Illustrated icons representing each region's character
- **Journey Cards**: Timeline-style layout for trip planning
- **Contributor Credits**: Small avatar badges on user-submitted content
- **Offline Indicator**: Toggle showing cached content with distinct visual treatment

## Animation (Minimal)
- Card hover: subtle lift (translateY -4px) + shadow increase
- Hero scroll: subtle parallax on background image
- Loading states: skeleton screens matching card layouts
- No scroll-triggered animations, no complex transitions

This design prioritizes discovery delight while maintaining functional clarity for trip planning.