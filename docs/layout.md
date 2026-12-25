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
| `src/components/YourTablePanel.vue` | Left column. Not seated: "Start a table". Seated: game, Join game (see [floating-window.md](floating-window.md)), real voice people, Mute, Leave, Delete my table (if I started it). |
| `src/components/TablesGrid.vue` | Main area: heading, "+ Start a table", grid of cards, and a dashed "Start a new table" tile at the end. |
| `src/components/TableCard.vue` | One table: game, who started it, avatars with initials + empty seats, Sit down / Switch / Seated / Full. |
| `src/components/StartTableDialog.vue` | Pop-up to pick a game or paste a link. Closes with ×, Esc, or a click outside. |
| `src/data/games.ts` | Game choices for "Start a table" (with their links) and avatar colours. |
| `src/components/FloatingVoice.vue` | The floating voice window while you play (desktop). |
| `src/components/GameInPage.vue` | The game inside our page, with a voice bar (phones). |

## How data flows

Components get data from their parent through **props** and report clicks
back up through **emits** (events). Only `HomePage.vue` changes state.

```
HomePage (state) ──props──▶ TablesGrid ──props──▶ TableCard
                 ◀─"sit"───            ◀─"sit"───  (button click)
```

## What's real

Everything you see is real: tables come from the server every 5 s, and sitting
at a table joins its voice room. See [tables.md](tables.md) and [voice.md](voice.md).
Still to come: real names (#5).
