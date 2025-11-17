# Habit Tracker

## Overview

A minimalist personal habit tracking application built with React, Express, and PostgreSQL. The app helps users build consistent habits by tracking daily completions, visualizing progress through heatmaps, and maintaining streak statistics. It features a clean, Mac-native inspired interface following Apple's Human Interface Guidelines with influences from Linear and Things 3.

## User Preferences

Preferred communication style: Simple, everyday language.

## Project Status

**Current Version**: MVP Complete ✅  
**Last Updated**: November 17, 2025

**Deployment Status**: Ready for publishing
- All core features implemented and tested
- End-to-end tests passed successfully
- In-memory storage functional (PostgreSQL schema prepared for production)

**Recent Changes** (November 17, 2025)
- ✅ Implemented frequency-aware completion rate calculations (daily/weekly/monthly habits)
- ✅ Fixed overall streak calculation to represent consecutive days with ANY habit completion
- ✅ Corrected per-habit streak calculations for consistent behavior
- ✅ All statistics now properly respect habit frequency settings
- ✅ Comprehensive end-to-end testing completed successfully
- ✅ Fixed navigation component to remove nested anchor tag warnings

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript using Vite as the build tool
- Single-page application (SPA) with client-side routing via Wouter
- State management through TanStack Query (React Query) for server state synchronization

**UI Component System**
- shadcn/ui component library with Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Design system based on Apple HIG principles emphasizing whitespace, clarity, and frictionless interactions
- Neutral color palette with support for light/dark modes via CSS variables

**Key Design Decisions**
- Single-column layout (max-width: 4xl) for focus and clarity
- Tab-style navigation without sidebar to maintain streamlined interface
- Generous spacing using Tailwind units of 2, 4, 6, and 8 exclusively
- System font stack for native Mac feel
- Component hover states and elevation effects for interactive feedback

### Backend Architecture

**Server Framework**
- Express.js with TypeScript running on Node.js
- RESTful API design with JSON responses
- Middleware for request logging and error handling

**API Endpoints**
- `GET /api/habits` - Retrieve all habits with computed statistics
- `POST /api/habits` - Create new habit
- `DELETE /api/habits/:id` - Remove habit
- `POST /api/habits/:habitId/completions` - Mark habit complete for specific date
- `DELETE /api/habits/:habitId/completions/:date` - Unmark completion
- `GET /api/stats` - Retrieve aggregate progress statistics
- `GET /api/completions` - Get all completion records

**Storage Layer**
- Memory storage implementation (MemStorage) as current data persistence layer
- Abstracted storage interface (IStorage) for easy replacement with database implementation
- Designed to support PostgreSQL via Drizzle ORM (schema defined, not yet connected)

**Data Model**
- Habits: Core entity with name, description, category, frequency, and timestamps
- Completions: Junction records linking habits to completion dates
- Statistics: Computed on-the-fly including streaks, completion rates, and totals

### Database Schema (Prepared)

**Technology**
- PostgreSQL database (via Neon serverless adapter when enabled)
- Drizzle ORM for type-safe database queries
- Zod for runtime validation of data structures

**Tables**
- `habits` - Stores habit definitions with UUID primary keys
- `completions` - Tracks individual completion events with foreign key to habits (cascade delete)

**Schema Features**
- UUID generation via `gen_random_uuid()`
- Timestamp tracking for creation and completion dates
- Foreign key constraints with cascade deletion
- Date strings for completion tracking (YYYY-MM-DD format)

### External Dependencies

**UI & Styling**
- Radix UI - Headless component primitives for accessibility
- Tailwind CSS - Utility-first CSS framework
- class-variance-authority - Type-safe component variants
- date-fns - Date manipulation and formatting

**State Management**
- TanStack Query - Server state management with caching and invalidation
- React Hook Form - Form state and validation

**Database (Configured)**
- @neondatabase/serverless - PostgreSQL serverless driver for Neon
- Drizzle ORM - Type-safe ORM with PostgreSQL dialect
- drizzle-kit - Migration and schema management tools

**Development Tools**
- Vite - Fast development server and optimized builds
- tsx - TypeScript execution for server
- esbuild - Production bundling for server code

**Validation**
- Zod - Schema validation for API inputs and outputs
- drizzle-zod - Integration between Drizzle schemas and Zod validators

### Statistics & Streak Calculation

**Streak Logic**
- **Per-Habit Current Streak**: Consecutive days from today/yesterday backward where the habit was completed
  - Breaks when a day is skipped (no completion for that habit)
  - Returns to 0 if no completions exist or if today/yesterday have no completion
- **Per-Habit Longest Streak**: Historical maximum consecutive days for that habit
- **Overall Current Streak**: Consecutive days (from today/yesterday backward) where ANY habit was completed
  - User-level metric representing consistent engagement with the habit tracking system
  - Calculated from unique completion dates across all habits
- **Overall Longest Streak**: Historical maximum consecutive days with any activity

**Completion Rate Calculation (Frequency-Aware)**
- **Daily Habits**: `completions / days since created` × 100%
  - Expected completions = number of calendar days since habit creation (including today)
- **Weekly Habits**: `completions / calendar weeks since created` × 100%
  - Expected completions = number of calendar weeks since habit creation (using differenceInCalendarWeeks)
- **Monthly Habits**: `completions / calendar months since created` × 100%
  - Expected completions = number of calendar months since habit creation (using differenceInCalendarMonths)
- **Overall Completion Rate**: `total completions / total expected completions` × 100%
  - Aggregates frequency-aware expected values across all habits
  - Prevents distortion from mixing different frequency types
- All rates capped at 100% (cannot exceed perfect completion)

**Date Handling**
- All dates normalized to midnight UTC using format + parseISO from date-fns
- Streak calculations use string comparison of YYYY-MM-DD dates for adjacent day detection
- Prevents timezone drift and ensures consistent behavior across environments