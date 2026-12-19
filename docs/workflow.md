# Workflow

## Branches and pull requests

- `main` is the real app. Nothing goes there directly.
- Each task gets its own branch and pull request (PR).
- The PR description explains every changed file in plain words.
- Each PR also updates `docs/` (the topic it touches + `changelog.md`).
- Isroilbek reads it, asks questions, and clicks **Merge** when happy.

## Issues

One issue = one task = one PR. A PR says `Closes #N`, so merging it closes
the issue and links the two.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Downloads the libraries listed in `package.json` (first time, or after they change). |
| `npm run dev` | Starts the app locally at http://localhost:5173 and reloads on every save. |
| `npm run dev:phone` | Same, but over https and reachable from your phone on the same Wi-Fi (for mic tests). |
| `npm run build` | Checks types (`vue-tsc`), then builds the final site into `dist/`. If this fails, the PR isn't ready. |
| `npm run preview` | Serves the built `dist/` locally, to check the real build. |

## First-time setup for voice

Copy `.env.example` to `.env.local` and paste the 3 LiveKit values (see [voice.md](voice.md)).

## Rules

- Never commit keys, passwords or personal addresses. Keys go in Vercel's
  environment variables.
