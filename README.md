# MNÉMOSYNE

A web museum of humanity's achievements between 2006 and 2046, as remembered by someone who came back from 2046, and whose memories are fading. Nuit de l'Info 2026, subject 1 ("Musée").

- Build rules and slice plan: [`AGENTS.md`](AGENTS.md)
- Architecture for humans: [`docs/architecture.html`](docs/architecture.html)

## Setup

```
pnpm install
cp .env.example .env.local   # every key is optional for local dev
pnpm dev
```

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | local dev server |
| `pnpm build` | validates `content/` (fails with the file name), then `next build` |
| `pnpm test` | Vitest unit tests for `lib/` |
| `pnpm lint` | ESLint |
| `pnpm images` | converts the original SVG art in `art/exhibits/` to WebP in `public/exhibits/` |

## Content

Exhibits live in `content/exhibits/<slug>.md` (front matter + Markdown body), rooms in `content/rooms.yml`. The schema is in `lib/museum/catalogue.ts` and in `AGENTS.md` §6.
