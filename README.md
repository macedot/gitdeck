# GitDeck

TweetDeck-style GitHub explorer — browse repositories and releases in columns. Client-side Svelte 5 SPA, no backend required.

## Features

- **Column layout** — Each user or repo opens in its own vertical column, like TweetDeck
- **User view** — Browse all public repos for any GitHub user, sorted by last update
- **Repo view** — See repo details, latest release, and README inline
- **Persistence** — Columns survive page refresh via localStorage
- **Zero backend** — Pure `fetch()` calls to the GitHub REST API
- **Dark theme** — GitHub-inspired design

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Svelte 5 |
| Build | Vite 6 |
| Runtime | Browser (no server) |
| Container | nginx:alpine (multi-stage Docker) |
| API | GitHub REST API (public, unauthenticated) |

## Quick Start

```bash
# Dev server (hot reload on :5173)
npm install
npm run dev

# Production build
npm run build

# Docker
docker compose up -d
# → http://localhost:8088
```

## How It Works

1. Click **New Tab** (center when empty, `+` button on the left when columns exist)
2. Type a GitHub username (e.g. `torvalds`) or a user/repo (e.g. `torvalds/linux`)
3. Press **Enter** — the column loads
4. Click the title to edit, **X** to remove

## License

[GNU AGPL v3](LICENSE)
