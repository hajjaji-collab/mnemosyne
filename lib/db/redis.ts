// Server-only access to Upstash Redis through its REST API, with plain fetch (no SDK).
// The browser never talks to the database: only route handlers and server actions call this file.
//
// Two names work for the settings, so either way of connecting the database is enough:
// - Vercel's Storage tab (Upstash for Redis) sets KV_REST_API_URL and KV_REST_API_TOKEN;
// - a database created on upstash.com gives UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.

export class DbUnavailable extends Error {}

const TIMEOUT_MS = 5000

/** A Redis command as sent to Upstash: the command name, then its arguments. */
export type Command = (string | number)[]

function config(): { url: string; token: string } {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new DbUnavailable('The database is not configured')
  return { url: url.replace(/\/+$/, ''), token }
}

async function call(path: string, body: unknown): Promise<unknown> {
  const { url, token } = config()
  let res: Response
  try {
    res = await fetch(`${url}${path}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    })
  } catch (error) {
    throw new DbUnavailable(error instanceof Error ? error.message : 'network error')
  }
  if (!res.ok) throw new DbUnavailable(`The database answered ${res.status}`)
  return res.json()
}

type Reply = { result?: unknown; error?: string }

function unwrap(reply: Reply): unknown {
  if (reply.error) throw new DbUnavailable(reply.error)
  return reply.result ?? null
}

/** Runs one command, e.g. `redis(['GET', 'key'])`. Throws DbUnavailable on missing settings, network or Redis errors. */
export async function redis<T = unknown>(command: Command): Promise<T> {
  return unwrap((await call('', command)) as Reply) as T
}

/** Runs several commands in one round trip and returns their results in order. */
export async function pipeline(commands: Command[]): Promise<unknown[]> {
  if (commands.length === 0) return []
  const replies = (await call('/pipeline', commands)) as Reply[]
  return replies.map(unwrap)
}

/** Every key expires after this long: the retention promised in the record of processing (12 months). */
export const RETENTION_SECONDS = 365 * 86_400
