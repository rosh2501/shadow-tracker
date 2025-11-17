# Design Guidelines: Personal Habit Tracker

## Design Approach

**Selected System:** Apple Human Interface Guidelines + Linear/Things 3 Inspiration

**Justification:** As a Mac-native productivity tool focused on data clarity and quick interactions, we'll follow Apple's HIG principles for native feel while incorporating Linear's information density and Things 3's minimalist task management aesthetic.

**Core Principles:**
- Extreme clarity through generous whitespace
- Information hierarchy over decoration
- Frictionless one-tap interactions
- Data-first visualization

## Typography

**Font Family:** System font stack (-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto)

**Hierarchy:**
- Page titles: text-2xl, font-semibold (24px)
- Section headers: text-lg, font-medium (18px)
- Habit/task names: text-base, font-medium (16px)
- Metadata/stats: text-sm, font-normal (14px)
- Micro-labels: text-xs, font-medium, uppercase tracking-wide (12px)

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, and 8 exclusively
- Component padding: p-4 or p-6
- Section gaps: gap-6 or gap-8
- Margins: m-4, mb-6, mt-8
- Container max-width: max-w-4xl (centered layout for focus)

**Grid Structure:**
- Single-column primary layout (max-w-4xl mx-auto)
- Two-column split for dashboard/progress views (grid-cols-2 gap-6)
- Consistent px-6 py-8 container padding

## Component Library

### Navigation
- Minimal top bar with app title + view switcher (Today | Progress | Settings)
- Tab-style navigation with subtle active state indicator
- No sidebar (keep it streamlined)

### Habit/Task Cards
- Clean list items with checkbox + habit name + streak indicator
- Checkbox: Large touch target (h-6 w-6), rounded, single-click completion
- Hover state: Subtle background change
- Completed state: Checkbox filled, text remains visible (not struck through)
- Right-aligned streak badge (e.g., "🔥 7 days")

### Quick Add Form
- Floating action button (bottom-right) or simple "+" button at list top
- Inline form expansion (no modal)
- Input field + category selector + frequency picker
- Single-line, auto-focus on expand

### Progress View
**Calendar Heatmap:**
- Grid of small squares representing days (similar to GitHub contributions)
- 7 rows (days of week) × 12 columns (weeks)
- Square size: w-3 h-3 with gap-1

**Stats Cards:**
- Grid layout (grid-cols-3 gap-4)
- Each card shows: Large number (text-3xl font-bold) + small label below
- Metrics: Current streak, Longest streak, Completion rate

**Habit Detail Panels:**
- Expandable accordion-style for each habit
- Shows: Weekly view, monthly trend, total completions
- Simple bar charts (CSS-based, no libraries needed)

### Forms & Inputs
- Minimal bordered inputs with focus ring
- Labels above inputs (text-sm font-medium mb-2)
- Buttons: Rounded, medium padding (px-4 py-2), font-medium
- Primary action: Prominent styling
- Secondary/cancel: Ghost style (transparent with border)

### Data Visualization
- Use simple CSS-based progress bars (h-2 rounded-full with filled portion)
- Percentage indicators beside bars
- Calendar heatmap for consistency visualization
- No complex charts - keep data interpretation instant

## Interaction Patterns

**Daily Check-in Flow:**
1. Dashboard shows today's habits unchecked
2. Single click on checkbox marks complete
3. Immediate visual feedback (checkbox fill + streak update)
4. No confirmation dialogs (allow undo if needed)

**Progress Review:**
1. Tab to Progress view
2. See overview stats at top
3. Calendar heatmap for visual consistency
4. Expandable per-habit details below

**Minimal Animations:**
- Checkbox fill transition: 150ms ease
- Card expand/collapse: 200ms ease
- No decorative animations
- Focus on instant feedback

## Layout Examples

**Dashboard View:**
```
[Header: "Today" with date]
[Habit List - each with checkbox, name, streak]
[+ Add Habit button at bottom]
```

**Progress View:**
```
[Stats Row: 3 cards showing key metrics]
[Calendar Heatmap: full width]
[Habit Breakdown: expandable list with per-habit stats]
```

## Key Design Decisions

- No images needed (data-focused interface)
- Single-column layout maintains focus
- All interactions are one-click or one-tap
- Information density without clutter
- Native macOS aesthetic for familiarity
- Persistent data visibility (no hidden information)

This approach prioritizes speed, clarity, and consistency tracking over visual flourishes, perfectly suited for a personal productivity tool.