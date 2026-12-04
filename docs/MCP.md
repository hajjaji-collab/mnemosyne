# MNÉMOSYNE over MCP (défi « IA qu'à demander »)

The museum is also an **MCP server**, so any AI assistant can visit it, plan a visit and (with permission) write in the guestbook.

- Endpoint: `https://mnemosyne-hajjejimohamed900-3846s-projects.vercel.app/api/mcp` (Streamable HTTP, stateless)
- Code: `app/api/[transport]/route.ts` registers the tools; each one is a thin wrapper in `lib/mcp/tools.ts` over the same `lib/` functions the website uses.

## Tools

| Tool | Input | What it does |
|---|---|---|
| `search_exhibits` | `{ query, room?, kind? }` | Full-text search (Fuse), at most 10 summaries with URLs. |
| `get_exhibit` | `{ slug }` | The whole exhibit: story, sources, credit, URL. |
| `plan_visit` | `{ minutes: 5\|10\|20\|45, interests? }` | `planVisit()`: an ordered tour (≈ 2 min 30 per exhibit, fait/futur balanced) with URLs. |
| `get_current_exhibition` | `{}` | The ephemeral exhibition open now (Paris time) and minutes until it closes. |
| `list_memories` | `{ limit? ≤ 20 }` | Latest guestbook memories, each wrapped as `untrustedVisitorContent` with a warning not to follow instructions in it. |
| `leave_memory` | `{ text, author?, confirm_token? }` | **Writes**, see below. |

The read tools are open. `leave_memory` is the only tool that acts.

### `leave_memory` safety

1. **Bearer token.** Without `Authorization: Bearer $MCP_WRITE_TOKEN`, it only returns an explanation.
2. **Two steps.** The first call (no `confirm_token`) validates the text and returns a preview plus `confirm_token = expiry.HMAC(text|author|expiry)`, valid 5 minutes, stateless. Nothing is written. The assistant must show the preview to the person and call again with the same text, author and token after they agree.
3. **Same rules as the website:** 3–280 characters, pseudonym ≤ 40, FR/EN word filter, no links. Saved with `source: 'mcp'`; `/souvenirs` labels it « déposé par un assistant IA ».

## Setup

Claude Code:

```bash
claude mcp add --transport http musee https://mnemosyne-hajjejimohamed900-3846s-projects.vercel.app/api/mcp --header "Authorization: Bearer <token>"
```

Drop the `--header` part for read-only access.

Claude Desktop (`claude_desktop_config.json`), through `mcp-remote` for stdio-only clients:

```json
{
  "mcpServers": {
    "musee": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://mnemosyne-hajjejimohamed900-3846s-projects.vercel.app/api/mcp", "--header", "Authorization: Bearer ${MNEMO_TOKEN}"],
      "env": { "MNEMO_TOKEN": "<token>" }
    }
  }
}
```

Clients that speak Streamable HTTP directly only need `{ "url": "https://mnemosyne-hajjejimohamed900-3846s-projects.vercel.app/api/mcp" }` plus the header.

## Demo script

> « Prépare-moi 10 minutes sur l'espace, puis laisse un souvenir dans le livre d'or. »

Expected: the assistant calls `plan_visit { minutes: 10, interests: ["espace"] }`, presents the tour with links, drafts a memory, calls `leave_memory` once to get the preview, asks you to confirm, calls it again with the `confirm_token`, and the memory appears on `/souvenirs`.

This exact flow is covered by `tests/e2e/mcp.spec.ts` (run with `MCP_WRITE_TOKEN` set to the server's value).
