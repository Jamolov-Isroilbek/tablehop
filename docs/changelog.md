# Changelog

Newest first. One entry per merged PR.

## Page layout (fake tables, real voice)
- Left column "your table", grid of all tables (big cards with initials + a "Start a new table" tile), "Start a table" dialog, as in the prototypes.
- Sitting at a table joins that table's voice room; Switch, Leave, Delete my table.
- Colours from the prototype as CSS variables; system fonts (no Google Fonts).

## Voice on one test table
- `api/token.ts` creates voice tickets (works locally and on Vercel).
- Test voice table on the home page: join, talking ring, mute, leave.
- `npm run dev:phone` for testing with a phone on the same Wi-Fi.

## PR #2: Vue starter
- Empty Vue 3 + Vite + TypeScript app with one home page.
- Styling: plain scoped CSS per component + shared variables in `src/style.css` (no Tailwind).
- Added `docs/` (this folder).
