# Voice

How people at a table hear each other.

## The flow

```
1. Browser asks our server:    GET /api/token?room=table-3f9a1c2e&name=Bob
2. Server (api/token.ts) signs a ticket with the LiveKit secret → { token, url }
3. Browser connects to LiveKit Cloud with that ticket and turns on the mic
4. LiveKit sends everyone's audio to everyone else in the same room
```

- **Room** = one table. Everyone with a ticket for the same room name hears each other.
- **Token (ticket)** = proof that our server allowed this person into this room.
  Signed with the secret, expires after 2 hours. The browser never sees the secret.
- Voice is never recorded or stored by us. (LiveKit's "agent observability" is disabled.)

## Files

| File | Role |
| --- | --- |
| `api/token.ts` | Creates tickets. Runs on Vercel at `/api/token`; locally Vite answers the same URL with the same code (see `vite.config.ts`). |
| `src/voice/useVoiceRoom.ts` | All browser-side voice logic: join, play others' audio, mute, who is talking, leave. |
| `src/components/YourTablePanel.vue` | Shows the voice people (talking ring), Mute, Leave. `HomePage.vue` calls `join` when you sit down. |

## Keys

Three values from LiveKit Cloud → Settings → API Keys:
`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`.

- Locally: in `.env.local` (copy `.env.example`). Git ignores it.
- On Vercel: Project → Settings → Environment Variables.
- Never in the repo, never in chat.

## Testing

- Laptop: `npm run dev`, open http://localhost:5173 in two tabs, sit at the same table in both
  (use headphones, or you'll hear an echo).
- Phone on the same Wi-Fi: `npm run dev:phone`, open the **Network** https
  address it prints on the phone, accept the "not secure" warning once.
  (Browsers only allow the mic on https or localhost.)

## Known limits (for now)

- Each table is its own room, named like `table-3f9a1c2e` (see [tables.md](tables.md)).
- Anyone who finds `/api/token` can get a ticket. The monthly cap (#13) limits the damage.
- `livekit-client` makes the app bundle ~180 kB (gzip). Fine for now.
