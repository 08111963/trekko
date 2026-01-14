# Trekko - Hidden Gems Travel Discovery

## Overview

Trekko is a travel discovery platform for finding and sharing hidden travel destinations around the world. Users can discover off-the-beaten-path locations ("gems"), connect with fellow travelers through a quest board system, and download offline travel packs for specific regions. The application follows a modern full-stack architecture with a React frontend and Express backend, using PostgreSQL for persistent data storage.

## Recent Changes (January 2026)
- **Database Migration**: Migrated from MemStorage to PostgreSQL with Drizzle ORM for persistent data
- **Object Storage**: Added Replit Object Storage integration for file uploads (routes at /api/uploads/*)
- **Rate Limiting**: Implemented three-tier rate limiting (general: 100/15min, create: 10/min, upload: 5/min)
- Implemented complete frontend with Home, Discover, Quests, Offline Kit pages
- Added travel-inspired color scheme (ocean blues, warm earth tones)
- Created gem discovery cards with hidden score visualization
- Built quest board with messaging functionality
- Added offline pack download feature with IndexedDB storage (localForage)
- Implemented theme toggle (light/dark mode)
- Added photo upload with EXIF verification (GPS + timestamp check)
- Offline-aware hooks for gems, rates, emergency contacts
- Replaced all 42 gem images with real location-specific photos (Wikimedia Commons + stock)
- Added "Verificata" badge for verified photos (shows for seed data, requires EXIF verification for uploads)
- Implemented photo upload with client-side compression (max 1920x1080, 85% JPEG, 5MB limit)
- Added Leaflet marker clustering with custom cluster icons and collapsible legend
- Created distribution script (scripts/create-dist.sh) excluding .git, node_modules, etc.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style variant)
- **Build Tool**: Vite with custom plugins for Replit integration
- **Theme System**: Light/dark mode support via CSS variables and ThemeProvider context

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful JSON API under `/api/*` routes
- **Server Setup**: HTTP server created separately from Express app to support potential WebSocket integration
- **Static Serving**: Production builds served from `dist/public`, development uses Vite middleware

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Definition**: Zod schemas in `shared/schema.ts` for validation and type generation
- **Storage Pattern**: Abstract `IStorage` interface with `DatabaseStorage` implementation backed by PostgreSQL
- **File Storage**: Replit Object Storage for uploaded photos and assets

### Key Data Models
- **Gems**: Hidden travel destinations with location, hidden score (1-5), transport info, and metadata
- **Quests**: Travel requests from users seeking recommendations, with interests and budget
- **Messages**: Communication threads attached to quests
- **Photos**: Images attached to gems with EXIF verification (GPS < 300m + plausible timestamp = verified)
- **Rates**: Currency exchange rates for travel budgeting
- **Emergency**: Country-specific emergency contact information

### Build System
- **Development**: `tsx` for TypeScript execution with Vite dev server
- **Production**: Custom build script using esbuild for server bundle, Vite for client
- **Database Migrations**: Drizzle Kit with `db:push` command

### Design System
- **Typography**: Inter for UI text, Spectral (serif) for evocative quotes
- **Component Patterns**: Image-first cards, hidden score badges, hover lift effects
- **Layout**: Max-width 7xl container, responsive grid layouts, consistent spacing primitives

## External Dependencies

### Storage
- **PostgreSQL Database**: Primary data storage with Drizzle ORM, seeded automatically from `data/seed.json`
- **Object Storage**: Replit Object Storage for file uploads (photos, assets)
- **Rate Limiting**: Three-tier system to prevent API abuse (express-rate-limit)

### Frontend Libraries
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Headless UI primitives (accordion, dialog, dropdown, etc.)
- **react-hook-form** + **zod**: Form handling and validation
- **embla-carousel-react**: Carousel functionality
- **date-fns**: Date formatting utilities
- **lucide-react**: Icon library

### Build/Dev Tools
- **Vite**: Frontend bundling with HMR
- **esbuild**: Server bundling for production
- **Tailwind CSS**: Utility-first styling
- **TypeScript**: Type safety across the stack

### Static Assets
- Hero images and placeholder images stored in `attached_assets/`
- Region-specific phrase data in `data/phrases.json`
- Seed data for development in `data/seed.json`