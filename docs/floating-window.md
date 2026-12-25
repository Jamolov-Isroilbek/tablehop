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
| Safari, all phones | Shows the game **inside Tablehop** (full screen, thin voice bar on top), if the game allows it. Otherwise opens it in a new tab |

Source: [caniuse: Document Picture-in-Picture](https://caniuse.com/mdn-api_documentpictureinpicture)

## Phones: the game inside our page

Phone browsers pause or mute the microphone of a tab in the background
(tested 2026-12-25 on Android/Brave: voice stopped once the game tab was in front).
So on phones we never leave the page: the game is shown in an `<iframe>`
(a page inside our page) under a voice bar with ← Tables, who's talking, and Mute.

Only games whose website allows it. Tested 2026-12-25 in Chromium:
Skribbl ✅ works; Gartic Phone ❌ refuses (`X-Frame-Options`); Codenames and
JKLM load (still to be confirmed on a phone). Pasted links: unknown, so they open in a new tab.
The game gets no microphone or camera from us.
Before public launch: check each site's terms allow being embedded (#14).

## Files

| File | Role |
| --- | --- |
| `src/voice/useFloatingWindow.ts` | Opens/closes the window, copies our CSS into it, shows a Vue component inside. |
| `src/components/FloatingVoice.vue` | What the window shows. Uses the **same** voice connection as the main page, so Mute in either place is the same. |
| `src/data/games.ts` | Each game's website (`url`), and `gameUrl()`: a table's pasted link, or its game's website. |
| `src/components/GameInPage.vue` | Phones: the game inside our page, with the voice bar. |
| `src/pages/HomePage.vue` | `joinGame()`: floating window if supported; otherwise the game inside our page, or a new tab if the game doesn't allow that. |

## Known limits

- "Back to tables" asks the browser to show the Tablehop tab, but some browsers ignore that; then switch tabs by hand. The window closes either way.
