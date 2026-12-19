# Tablehop

Small voice tables where people meet and play existing web games together.
Tablehop does not host games: each table has one game link, set by whoever
started the table, and players open it in a new tab while a small floating
voice window stays on top.

## Stack

- Vue 3 + Vite + TypeScript, hosted on Vercel
- Plain CSS, scoped per component
- Vercel serverless function for voice tokens (added later)
- LiveKit Cloud for voice (added later)

## Docs

See [docs/](docs/README.md) for how everything works.

## Run locally

```bash
npm ci
cp .env.example .env.local   # then fill in the LiveKit keys
npm run dev
```

Open http://localhost:5173.

## Rules for this repo

- Never commit keys or passwords. They go in Vercel's environment variables.
- No personal addresses in this repo.
