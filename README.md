# TR — Typing Race

A full-stack 30-second typing race built with Next.js, SQLite, and themed prompts about AI, Cursor, and Singapore.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## How it works

1. Enter your name on the home page.
2. Race for 30 seconds — live countdown and WPM update as you type.
3. Scores are verified server-side and saved to a SQLite leaderboard.

## Stack

- Next.js App Router (frontend + API routes)
- SQLite via `better-sqlite3` (local file in `data/`)
- Zod for API validation

## Notes

- Leaderboard persistence uses a local SQLite file; deploy targets may need a hosted database.
- No real-time multiplayer — shared leaderboard only.
- Prompts are curated in-repo (not scraped live).
