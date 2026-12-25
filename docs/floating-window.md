# Join game + floating voice window

While you play, a small voice window stays on top of the game:
who is talking, Mute, "Open game" and "Back to tables".

## Two clicks

1. **Join game** opens the floating window.
2. **Open game** (inside it) opens the game in a new tab.

Why not one click? Browsers allow a pop-up (new tab or floating window) only
as the direct result of a click, and **one click = one pop-up**. Tested on
2026-12-25 in Firefox (PR #26): game first → window blocked; window first →
game blocked; two clicks → both work. Opening it "a bit later" is also
blocked, because there's no click any more.

Possible later: Chrome can open the window **by itself** when you switch tabs
while the mic is on ("automatic picture-in-picture"). Not tested yet (needs Chrome/Edge).

## Where it works

| Browser | What "Join game" does |
| --- | --- |
| Chrome / Edge 116+, Firefox 151+ (desktop) | Floating window, then Open game |
| Safari, all phones | Just opens the game in a new tab; voice keeps running in the Tablehop tab |

Source: [caniuse: Document Picture-in-Picture](https://caniuse.com/mdn-api_documentpictureinpicture)

## Files

| File | Role |
| --- | --- |
| `src/voice/useFloatingWindow.ts` | Opens/closes the window, copies our CSS into it, shows a Vue component inside. |
| `src/components/FloatingVoice.vue` | What the window shows. Uses the **same** voice connection as the main page, so Mute in either place is the same. |
| `src/data/games.ts` | Each game's website (`url`). Links still to be double-checked in #14. |
| `src/pages/HomePage.vue` | `joinGame()`: window if supported, otherwise opens the game directly. Closes the window when you leave or switch tables. |

## Known limits

- "Back to tables" asks the browser to show the Tablehop tab, but some browsers ignore that; then switch tabs by hand. The window closes either way.
- Tables started with a pasted link have no game link yet (#14), so Join game is disabled there.
