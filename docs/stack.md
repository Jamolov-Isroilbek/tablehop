# Stack

Source of truth: the "Voice game rooms – tool stack" sheet. Everything here is free.

| Part | Tool | Why |
| --- | --- | --- |
| UI framework | **Vue 3** | Builds the page from components (`.vue` files). Same as at work. |
| Language | **TypeScript** | JavaScript with types, so many mistakes show up before the app runs. |
| Build tool | **Vite** | Runs the app locally with instant reload (`npm run dev`) and packs it into small files for the web (`npm run build`). |
| Styling | **Plain CSS, scoped per component** | Each `.vue` file has its own style block marked `scoped`, so its rules only affect that component. Shared colours and spacing live as CSS variables in `src/style.css`. Chosen over Tailwind (2026-12-19) to keep it simple and readable. |
| Hosting | **Vercel** (Hobby plan) | Puts the built app online at `*.vercel.app`, rebuilds on every push, and gives each PR a preview link. Hobby = personal, non-commercial use. |
| Backend | **Vercel serverless function** | One small file, `api/token.ts`, that creates voice "tickets" (LiveKit tokens). It runs only when called; no server to manage. |
| Voice | **LiveKit Cloud** (`livekit-client` in the browser, `livekit-server-sdk` in `api/token.ts`) | Carries the voice between browsers. Free plan: 5,000 minutes/month, hard cap, no card. |

## How the pieces talk (once voice is added)

```
Browser (Vue app)  ──1. "can I join table X?"──▶  Vercel function api/token.ts
                   ◀──2. token (signed ticket)──
Browser  ──3. join with token──▶  LiveKit Cloud  ◀── other players' browsers
```

The game itself (e.g. skribbl.io) is not ours: it opens in its own tab from
the game's own website.
