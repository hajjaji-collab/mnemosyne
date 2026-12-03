import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { expect, test } from '@playwright/test'

// Demo script: « Prépare-moi 10 minutes sur l'espace, puis laisse un souvenir dans le livre d'or. »
// Needs MCP_WRITE_TOKEN (same value as the server) and Supabase (or the local mock) behind the server.
const token = process.env.MCP_WRITE_TOKEN

async function connect(baseURL: string, bearer?: string) {
  const client = new Client({ name: 'e2e', version: '1.0.0' })
  const transport = new StreamableHTTPClientTransport(new URL('/api/mcp', baseURL), {
    requestInit: bearer ? { headers: { authorization: `Bearer ${bearer}` } } : undefined,
  })
  await client.connect(transport)
  return client
}
const text = (r: unknown) => JSON.parse((r as { content: { text: string }[] }).content[0].text)

test('MCP tools: plan a visit, then leave a memory in two steps', async ({ baseURL, page }) => {
  const client = await connect(baseURL!, token)
  const tools = (await client.listTools()).tools.map((t) => t.name).sort()
  expect(tools).toEqual(['get_current_exhibition', 'get_exhibit', 'leave_memory', 'list_memories', 'plan_visit', 'search_exhibits'])

  const plan = text(await client.callTool({ name: 'plan_visit', arguments: { minutes: 10, interests: ['espace'] } }))
  expect(plan.steps.length).toBeGreaterThan(0)

  test.skip(!token, 'MCP_WRITE_TOKEN not set for the write half of the demo')
  const memory = `Souvenir MCP ${Date.now()} : la première école sur la Lune.`
  const preview = text(await client.callTool({ name: 'leave_memory', arguments: { text: memory, author: 'Assistant' } }))
  expect(preview.status).toBe('preview')
  const saved = text(
    await client.callTool({ name: 'leave_memory', arguments: { text: memory, author: 'Assistant', confirm_token: preview.confirm_token } }),
  )
  expect(saved.status).toBe('saved')
  await client.close()

  await page.goto('/souvenirs')
  await expect(page.getByText(memory)).toBeVisible()
})

test('leave_memory explains itself without a token', async ({ baseURL }) => {
  const client = await connect(baseURL!)
  const res = text(await client.callTool({ name: 'leave_memory', arguments: { text: 'Bonjour le futur' } }))
  expect(res.status).toBe('unauthorized')
  await client.close()
})
