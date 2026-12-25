# Changelog

Newest first. One entry per merged PR.

## Phones: game inside Tablehop, so voice keeps working
- On phones (and Safari), Join game shows the game inside Tablehop with a thin voice bar (← Tables, who's talking, Mute), because phones pause the mic of background tabs.
- Games that refuse this (Gartic Phone) still open in a new tab, with a warning.

## Pasted game links + avatars
- A pasted game link is saved with the table; the table shows only its domain (e.g. **skribbl.io**) and Join game opens the full link. Only `https://` links.
- Avatars show the same initials and colour everywhere (no more "YO" for You).

## Join game + floating voice window
- "Join game" opens a small floating voice window (who's talking, Mute, Back to tables); its "Open game" button opens the game in a new tab. Two clicks, because browsers allow one pop-up per click.
- Safari and phones: Join game opens the game directly.
- Each game in the list now has its website link.

## Real tables
- Tables are real now: "Start a table" creates one, everyone sees it within 5 s, and it disappears when empty or when its creator deletes it.
- New `api/tables.ts` (list, start, delete) and `src/tables/useTables.ts`. No database: a table is a LiveKit room.
- Removed the fake tables. The card shows who started the table instead of the fake "vibe".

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
