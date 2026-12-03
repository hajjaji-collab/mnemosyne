import { expect, test } from '@playwright/test'

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the copilot form returns a plan', async ({ page }) => {
    await page.goto('/copilote')
    await page.getByLabel('Votre question').fill("J'ai 10 minutes et j'adore l'espace, qu'est-ce que je vois ?")
    await page.getByRole('button', { name: 'Demander à Mnémo' }).click()
    await expect(page.getByRole('heading', { name: 'La réponse de Mnémo' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Les souvenirs à voir' })).toBeVisible()
  })
})

test('the API validates input', async ({ request }) => {
  const bad = await request.post('/api/copilot', { data: { question: 'x', minutes: 7 } })
  expect(bad.status()).toBe(400)
  const ok = await request.post('/api/copilot', { data: { question: 'ciseaux génétiques' } })
  expect(ok.status()).toBe(200)
  const body = await ok.json()
  expect(body.exhibits[0].slug).toBe('crispr-cas9')
})
