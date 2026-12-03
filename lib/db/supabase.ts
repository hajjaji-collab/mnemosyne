// Server-only access to Supabase through its REST API (PostgREST), with the service-role key.
// The browser never talks to Supabase.

export class DbUnavailable extends Error {}

const TIMEOUT_MS = 5000

function config(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new DbUnavailable('Supabase is not configured')
  return { url: url.replace(/\/+$/, ''), key }
}

/** Calls `/rest/v1/<path>`. Throws DbUnavailable on missing config, network errors and non-2xx answers. */
export async function rest<T>(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}): Promise<T> {
  const { url, key } = config()
  let res: Response
  try {
    res = await fetch(`${url}/rest/v1/${path}`, {
      method: init.method ?? 'GET',
      headers: {
        apikey: key,
        authorization: `Bearer ${key}`,
        'content-type': 'application/json',
        ...(init.prefer ? { prefer: init.prefer } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-store',
    })
  } catch (error) {
    throw new DbUnavailable(error instanceof Error ? error.message : 'network error')
  }
  if (!res.ok) throw new DbUnavailable(`Supabase answered ${res.status}`)
  const text = await res.text()
  return (text ? JSON.parse(text) : null) as T
}
