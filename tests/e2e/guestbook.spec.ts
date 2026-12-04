import { expect, test } from '@playwright/test'

// Needs an Upstash Redis database behind the server (KV_REST_API_URL and KV_REST_API_TOKEN): run with E2E_DB=1.
test.skip(!process.env.E2E_DB, 'set E2E_DB=1 when the server has a database')

test('a memory posted without JS appears on /souvenirs, and the visit shows on /stats', async ({ browser }) => {
  const noJs = await browser.newContext({ javaScriptEnabled: false })
  const page = await noJs.newPage()
  const text = `Test e2e ${Date.now()} : des trains de nuit partout en Europe.`
  await page.goto('/souvenirs')
  await page.getByLabel('Votre souvenir du futur').fill(text)
  await page.getByLabel('Pseudonyme (facultatif)').fill('Robot de test')
  await page.getByRole('button', { name: 'Déposer mon souvenir' }).click()
  await expect(page.getByText(text)).toBeVisible()
  await noJs.close()

  const ctx = await browser.newContext()
  const visit = await ctx.newPage()
  const external: string[] = []
  visit.on('request', (r) => {
    if (!r.url().startsWith(new URL(visit.url() || 'http://localhost').origin) && !r.url().startsWith('data:')) external.push(r.url())
  })
  await visit.goto('/oeuvres/crispr-cas9')
  await visit.waitForTimeout(500)
  // /stats is cached for 5 s (stale-while-revalidate): reload until the new row shows.
  await expect(async () => {
    await visit.goto('/stats')
    await expect(visit.getByRole('rowheader', { name: '/oeuvres/crispr-cas9' })).toBeVisible({ timeout: 1000 })
  }).toPass({ timeout: 20_000 })
  expect(external.filter((u) => !u.includes('localhost'))).toEqual([])
  await ctx.close()
})
