import { expect, test } from '@playwright/test'

test('an exhibit image fades and shows its memory level as text', async ({ page }) => {
  await page.goto('/oeuvres/ingenuity-mars')
  await expect(page.getByText(/Mémoire : \d+ %/)).toBeVisible()
  const filter = await page.locator('.memory-frame-image img').evaluate((img) => getComputedStyle(img).filter)
  expect(filter).not.toBe('none')
})

test('"Mémoire stable" keeps every image fully clear', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('mnemo:prefs', JSON.stringify({ stableMemory: true })))
  await page.goto('/oeuvres/ingenuity-mars')
  await expect(page.getByText('Mémoire : stable')).toBeVisible()
  const filter = await page.locator('.memory-frame-image img').evaluate((img) => getComputedStyle(img).filter)
  expect(filter).toBe('none')
})

test('hunt mode counts an anomaly and stays quiet on normal content', async ({ page }) => {
  await page.goto('/frise')
  await page.getByRole('button', { name: 'Signaler une anomalie' }).click()
  await page.locator('h1').click()
  await expect(page.getByRole('status').filter({ hasText: 'Rien d’anormal ici' })).toBeVisible()
  await page.locator('[data-anomaly="double-2033"] .timeline-year-label').click()
  await expect(page.getByRole('status').filter({ hasText: 'Anomalie trouvée ! 1 / 7' })).toBeVisible()
  await expect(page).toHaveURL(/\/frise$/)
})
