# MNÉMOSYNE

A web museum of humanity's achievements between 2006 and 2046, as remembered by someone who came back from 2046, and whose memories are fading. Nuit de l'Info 2026, subject 1 ("Musée").

- **Jury:** start at [`/jury`](https://mnemosyne-hajjejimohamed900-3846s-projects.vercel.app/jury) on the live site.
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
| `pnpm test:e2e` | Playwright + axe against `$BASE_URL` (default `http://localhost:3000`); `E2E_DB=1` and `MCP_WRITE_TOKEN` enable the database tests |
| `pnpm images` | converts the original SVG art in `art/exhibits/` to WebP in `public/exhibits/` |
| `pnpm gen:anomalies` | writes `docs/BUG-DANS-LA-MATRICE.md` from `content/anomalies.yml` (runs before every build) |
| `pnpm conformite:pdf` | renders `docs/conformite/CONFORMITE.md` to a PDF (fails above 4 pages) |

## Content

Exhibits live in `content/exhibits/<slug>.md` (front matter + Markdown body), rooms in `content/rooms.yml`. The schema is in `lib/museum/catalogue.ts` and in `AGENTS.md` §6.

## Architecture

One core, many surfaces: all logic lives in `lib/` and every surface is a thin layer over it.

| Surface | Entry | Core |
|---|---|---|
| Pages (static, work without JS) | `app/**/page.tsx` | `lib/museum/*` (catalogue, timeline, tours, schedule, integrity) |
| 3D hall, room galleries, 3D visit (optional layer) | `/`, `/salles/[room]`, `/visite-3d` | `components/lobby3d/*` over `lib/museum/visit.ts` |
| Copilot | `/copilote`, `POST /api/copilot` | `lib/ai/*`, `lib/museum/planVisit.ts`, `lib/museum/search.ts` |
| Guestbook and counter | `/souvenirs`, `/stats`, `/api/memories`, `/api/hit` | `lib/db/*` (Upstash Redis over REST, server only) |
| MCP server | `/api/mcp` | `lib/mcp/*` |

Client features never import each other: they talk through `lib/events.ts`. Each défi has a switch in `lib/flags.ts`.

## Environment

See `.env.example`. Every variable is optional locally: without `AI_*` the copilot uses its no-AI mode, without `KV_REST_API_*` the guestbook and stats show an in-lore error state, without `MCP_WRITE_TOKEN` the MCP server is read-only. The database is Upstash Redis: in Vercel, open the project's **Storage** tab, add **Upstash for Redis** in an EU region (Frankfurt) and connect it to the project; Vercel then sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`. No table to create: keys are listed in `lib/db/memories.ts` and `lib/db/stats.ts`. To take a memory down, set `"hidden": true` on its `mnemo:memory:<id>` key in the Upstash data browser.

## Docs

- [`docs/VISITE-3D.md`](docs/VISITE-3D.md): the 3D visit, the hallway between pages and « Vous êtes ici »
- [`docs/COPILOTE.md`](docs/COPILOTE.md): the copilot and the 3 jury test queries
- [`docs/MCP.md`](docs/MCP.md): MCP tools and client setup
- [`docs/conformite/`](docs/conformite/): record of processing and the « Conforme by design » file
- [`docs/BUG-DANS-LA-MATRICE.md`](docs/BUG-DANS-LA-MATRICE.md): the hidden anomalies (spoilers!)
