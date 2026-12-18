# Tablehop

Small voice tables where people meet and play existing web games together.
Tablehop does not host games: each table has one game link, set by whoever
started the table, and players open it in a new tab while a small floating
voice window stays on top.

## Stack

- Next.js + TypeScript + Tailwind, hosted on Vercel
- LiveKit Cloud for voice (added later)

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Rules for this repo

- Never commit keys or passwords. They go in Vercel's environment variables.
- No personal addresses in this repo.
