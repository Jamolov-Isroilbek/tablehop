# Layout

Follows the approved prototype (design canvas, 2026-12-18).

```
┌──────────────┬─────────────────────────────────────────┐
│ Your table   │ All tables                 + Start a table│
│ (left, 300px)│ ┌───────┐ ┌───────┐ ┌───────┐           │
│ game         │ │ card  │ │ card  │ │ card  │  …        │
│ Join game    │ └───────┘ └───────┘ └───────┘           │
│ people       │                                          │
│ Mute · Leave │                                          │
└──────────────┴─────────────────────────────────────────┘
```

On narrow screens (under 760px) the left column moves on top.

## Components

| File | Shows |
| --- | --- |
| `src/pages/HomePage.vue` | The whole screen. Holds the state: which table I'm at, which table I started, whether the dialog is open. |
| `src/components/YourTablePanel.vue` | Left column. Not seated: "Start a table". Seated: game, Join game (not working yet, #10), real voice people, Mute, Leave, Delete my table (if I started it). |
| `src/components/TablesGrid.vue` | Main area: heading, "+ Start a table", grid of cards, and a dashed "Start a new table" tile at the end. |
| `src/components/TableCard.vue` | One table: game, vibe, avatars with initials + empty seats, Sit down / Switch / Seated / Full. |
| `src/components/StartTableDialog.vue` | Pop-up to pick a game or paste a link. Closes with ×, Esc, or a click outside. |
| `src/data/fakeTables.ts` | Pretend tables and game choices, until live tables (#6). |

## How data flows

Components get data from their parent through **props** and report clicks
back up through **emits** (events). Only `HomePage.vue` changes state.

```
HomePage (state) ──props──▶ TablesGrid ──props──▶ TableCard
                 ◀─"sit"───            ◀─"sit"───  (button click)
```

## What's real and what's fake (for now)

- Real: voice. Sitting at a table joins the LiveKit room `table-<id>`, so two
  people at the same table hear each other. Switch = leave + join.
- Fake: the tables, their seat dots and names. A table you start exists only
  in your own browser and disappears on reload.
