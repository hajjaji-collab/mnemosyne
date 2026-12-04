import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { addMemory, listMemories } from '@/lib/db/memories'
import { DbUnavailable, RETENTION_SECONDS } from '@/lib/db/redis'
import { getStats, recordHit } from '@/lib/db/stats'

// A tiny in-memory stand-in for the Upstash REST API: enough commands for the guestbook and the counter.
type Cmd = (string | number)[]
function fakeUpstash() {
  const strings = new Map<string, string>()
  const zsets = new Map<string, Map<string, number>>()
  const hashes = new Map<string, Map<string, number>>()
  const seen: Cmd[] = []
  const run = (c: Cmd): unknown => {
    seen.push(c)
    const [name, ...a] = c.map(String)
    switch (name) {
      case 'SET':
        strings.set(a[0], a[1])
        return 'OK'
      case 'MGET':
        return a.map((k) => strings.get(k) ?? null)
      case 'ZADD': {
        const z = zsets.get(a[0]) ?? new Map<string, number>()
        z.set(a[2], Number(a[1]))
        zsets.set(a[0], z)
        return 1
      }
      case 'ZRANGE': {
        const z = [...(zsets.get(a[0]) ?? new Map<string, number>()).entries()].sort((x, y) => y[1] - x[1])
        return z.slice(Number(a[1]), Number(a[2]) + 1).map(([id]) => id)
      }
      case 'ZREM':
        for (const id of a.slice(1)) zsets.get(a[0])?.delete(id)
        return 1
      case 'HINCRBY': {
        const h = hashes.get(a[0]) ?? new Map<string, number>()
        h.set(a[1], (h.get(a[1]) ?? 0) + Number(a[2]))
        hashes.set(a[0], h)
        return h.get(a[1])
      }
      case 'HGETALL':
        return [...(hashes.get(a[0]) ?? new Map<string, number>()).entries()].flatMap(([k, v]) => [k, String(v)])
      default:
        return 1
    }
  }
  const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body)) as Cmd | Cmd[]
    const result = url.endsWith('/pipeline') ? (body as Cmd[]).map((c) => ({ result: run(c) })) : { result: run(body as Cmd) }
    return new Response(JSON.stringify(result), { status: 200 })
  })
  return { fetchMock, strings, seen }
}

describe('database (Upstash Redis over REST)', () => {
  let fake: ReturnType<typeof fakeUpstash>
  beforeEach(() => {
    fake = fakeUpstash()
    vi.stubGlobal('fetch', fake.fetchMock)
    vi.stubEnv('KV_REST_API_URL', 'https://example.upstash.io/')
    vi.stubEnv('KV_REST_API_TOKEN', 'test-token')
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('stores memories with an expiry and lists them newest first, without hidden ones', async () => {
    const a = await addMemory({ text: 'Premier souvenir du futur', author: undefined })
    await new Promise((r) => setTimeout(r, 5))
    const b = await addMemory({ text: 'Deuxième souvenir', author: 'Lina' }, 'mcp')
    expect(fake.seen).toContainEqual(['SET', `mnemo:memory:${a.id}`, expect.any(String), 'EX', RETENTION_SECONDS])
    // Taking a memory down: set "hidden": true in the database console.
    const raw = JSON.parse(fake.strings.get(`mnemo:memory:${a.id}`)!)
    fake.strings.set(`mnemo:memory:${a.id}`, JSON.stringify({ ...raw, hidden: true }))
    const list = await listMemories(10)
    expect(list).toEqual([{ id: b.id, text: 'Deuxième souvenir', author: 'Lina', source: 'mcp', created_at: b.created_at }])
    // The token goes in a header, never in the URL.
    const [url, init] = fake.fetchMock.mock.calls[0]
    expect(url).toBe('https://example.upstash.io/pipeline')
    expect((init.headers as Record<string, string>).authorization).toBe('Bearer test-token')
  })

  it('drops expired memories from the index', async () => {
    const m = await addMemory({ text: 'Un souvenir qui va expirer', author: undefined })
    fake.strings.delete(`mnemo:memory:${m.id}`)
    expect(await listMemories(10)).toEqual([])
    expect(fake.seen).toContainEqual(['ZREM', 'mnemo:memories', m.id])
  })

  it('counts page views per day and sums them', async () => {
    await recordHit('/frise')
    await recordHit('/frise')
    await recordHit('/')
    const stats = await getStats(30)
    expect(stats.total).toBe(3)
    expect(stats.byPath).toEqual([
      { path: '/frise', total: 2 },
      { path: '/', total: 1 },
    ])
    expect(stats.rows[0]).toMatchObject({ path: '/frise', count: 2 })
  })

  it('fails with DbUnavailable when the database is not configured or answers an error', async () => {
    vi.stubEnv('KV_REST_API_URL', '')
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '')
    await expect(listMemories()).rejects.toBeInstanceOf(DbUnavailable)
    vi.stubEnv('KV_REST_API_URL', 'https://example.upstash.io')
    fake.fetchMock.mockResolvedValueOnce(new Response('nope', { status: 401 }))
    await expect(listMemories()).rejects.toBeInstanceOf(DbUnavailable)
  })
})
