import { expect, test, type Page } from '@playwright/test'

// The 3D hallway between pages and the "Vous êtes ici" plan.

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mnemo:greeted', '1'))
})

const mainNav = (page: Page) => page.getByRole('navigation', { name: 'Navigation principale' })
const whereText = (page: Page) => page.locator('.where-text')
/** Waits until the hallway scene has loaded (after the page is idle). */
const hallwayReady = (page: Page) =>
  page.waitForFunction(() => !!document.querySelector('[data-testid="hallway"] canvas'), null, { timeout: 20_000 })

test.describe('"Vous êtes ici"', () => {
  test.use({ javaScriptEnabled: false })
  test('names the place on every kind of page, without JavaScript', async ({ page }) => {
    for (const [path, label] of [
      ['/', 'Le grand hall'],
      ['/salles/espace', 'Salle III · Espace'],
      ['/oeuvres/crispr-cas9', 'Salle I · Vivant & Santé'],
      ['/frise', 'La frise'],
      ['/visite-3d', 'La visite 3D'],
    ] as const) {
      await page.goto(path)
      await expect(whereText(page)).toContainText('Vous êtes ici')
      await expect(whereText(page)).toContainText(label)
    }
  })
})

test.describe('desktop', () => {
  test.use({ viewport: { width: 1400, height: 900 } })

  test('a link plays the walk, the page arrives, and the hallway goes away', async ({ page }) => {
    await page.goto('/')
    await hallwayReady(page)
    await mainNav(page).getByRole('link', { name: 'Frise' }).click()
    await expect(page.locator('.hallway.is-on')).toBeVisible()
    await expect(page.locator('.hallway-caption')).toContainText('La frise')
    await expect(page).toHaveURL(/\/frise$/)
    await expect(page.locator('.hallway.is-on')).toHaveCount(0, { timeout: 5000 })
    await expect(whereText(page)).toContainText('La frise')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('Escape skips the walk', async ({ page }) => {
    await page.goto('/')
    await hallwayReady(page)
    await mainNav(page).getByRole('link', { name: 'Visites', exact: true }).click()
    await expect(page.locator('.hallway.is-on')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('.hallway.is-on')).toHaveCount(0)
    await expect(page).toHaveURL(/\/visites$/)
  })

  test('never plays with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.waitForTimeout(3500)
    await mainNav(page).getByRole('link', { name: 'Frise' }).click()
    await expect(page).toHaveURL(/\/frise$/)
    await expect(page.locator('.hallway.is-on')).toHaveCount(0)
  })

  test('never plays with the setting off', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('mnemo:prefs', JSON.stringify({ hallway: false })))
    await page.goto('/')
    await page.waitForTimeout(3500)
    await mainNav(page).getByRole('link', { name: 'Frise' }).click()
    await expect(page).toHaveURL(/\/frise$/)
    await expect(page.locator('.hallway.is-on')).toHaveCount(0)
  })
})

test('on a phone, no hallway loads', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.waitForTimeout(3500)
  await expect(page.locator('[data-testid="hallway"]')).toHaveCount(0)
  await expect(whereText(page)).toContainText('Le grand hall')
})
