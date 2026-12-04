import { expect, test, type Page } from '@playwright/test'

// The 3D visit (/visite-3d): hall → room → detail card → back to the hall, by keyboard and by URL.
// Set SHOTS=<folder> to also save screenshots of the hall and a room, for a visual check.

const SHOTS = process.env.SHOTS
const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mnemo:greeted', '1'))
})

const doors = (page: Page) => page.getByRole('navigation', { name: 'Salles du musée' }).getByRole('link')
const works = (page: Page) => page.getByRole('navigation', { name: /vue immersive/ }).getByRole('link')

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the whole route is readable as a list, with years', async ({ page }) => {
    await page.goto('/visite-3d')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('La visite en 3D')
    await expect(page.getByRole('heading', { name: 'Le parcours en liste' })).toBeVisible()
    await expect(page.locator('.visit3d-route')).toHaveCount(6)
    await expect(page.locator('.visit3d-works li')).toHaveCount(36)
    // Playwright turns scripts off after parsing starts, so <noscript> is not displayed here: check the markup.
    expect(await page.locator('noscript').first().innerHTML()).toContain('La visite 3D a besoin de JavaScript.')
    await expect(page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'Visite 3D' })).toBeVisible()
  })
})

test.describe('desktop', () => {
  test.use({ viewport: { width: 1400, height: 900 } })

  test('enter a room by keyboard, read a work, leave with Escape', async ({ page }) => {
    test.setTimeout(90_000)
    await page.goto('/visite-3d')
    await expect(doors(page)).toHaveCount(6, { timeout: 15_000 })
    await page.locator('.lobby3d canvas').waitFor()
    await page.waitForTimeout(2500)
    await shot(page, 'visit-hall')

    // Arrow to the third door (Espace), open it with Enter: the room opens in place, with its own address.
    await doors(page).first().focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await expect(doors(page).nth(2)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\?salle=espace$/)
    const heading = page.getByRole('heading', { level: 2, name: 'Espace' })
    await expect(heading).toBeFocused({ timeout: 15_000 })
    await expect(page.locator('.visit3d-panel').getByText(/6 souvenirs, de \d{4} à \d{4}/)).toBeVisible()

    // The works are listed in chronological order, each with its year.
    await expect(works(page)).toHaveCount(6)
    const years = (await works(page).allInnerTexts()).map((t) => Number(t.slice(0, 4)))
    expect(years).toEqual([...years].sort((a, b) => a - b))
    await page.waitForTimeout(2500)
    await shot(page, 'visit-room')

    // Enter on a work shows its card (no page change) and moves focus to its title.
    await works(page).first().focus()
    await page.keyboard.press('Enter')
    const card = page.locator('.visit3d-card')
    await expect(card).toBeVisible()
    await expect(card.getByRole('link', { name: 'Lire la fiche complète' })).toHaveAttribute('href', /^\/oeuvres\//)
    await expect(page).toHaveURL(/\?salle=espace$/)

    // Escape closes the card, a second Escape leaves the room; focus lands on the room's door.
    await page.keyboard.press('Escape')
    await expect(card).toHaveCount(0)
    await expect(heading).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page).toHaveURL(/\/visite-3d$/)
    await expect(doors(page).nth(2)).toBeFocused({ timeout: 15_000 })
    await expect(page.getByText(/La visite 3D n.a pas pu démarrer/)).toHaveCount(0)
  })

  test('a deep link opens the room; the back button and "Retour au hall" lead out', async ({ page }) => {
    test.setTimeout(90_000)
    await page.goto('/visite-3d?salle=curiosites')
    await expect(page.getByRole('heading', { level: 2, name: 'Cabinet des curiosités' })).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: 'Retour au hall' }).click()
    await expect(page).toHaveURL(/\/visite-3d$/)
    await expect(doors(page)).toHaveCount(6)

    await doors(page).nth(0).click()
    await expect(page).toHaveURL(/\?salle=vivant$/, { timeout: 10_000 })
    await page.goBack()
    await expect(page).toHaveURL(/\/visite-3d$/)
    await expect(doors(page)).toHaveCount(6, { timeout: 15_000 })
    await expect(page.locator('[role="status"]', { hasText: /n.a pas pu/ })).toHaveCount(0)
  })

  test('first person: walk through a door, back out of the room, Escape ends the mode', async ({ page }) => {
    test.setTimeout(90_000)
    await page.goto('/visite-3d')
    await expect(doors(page)).toHaveCount(6, { timeout: 15_000 })
    await page.locator('.lobby3d canvas').waitFor()
    await page.waitForTimeout(1500)

    const play = page.getByRole('button', { name: /première personne/ }).first()
    await play.click()
    await expect(play).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.fp-crosshair')).toBeVisible()
    // The visitor starts facing the first door: aiming at it names it.
    await expect(page.locator('.fp-target')).toContainText('Vivant')

    // Walking forward (Z on AZERTY, W on QWERTY: the same physical key) goes through the door.
    await page.keyboard.down('KeyW')
    await expect(page).toHaveURL(/\?salle=vivant$/, { timeout: 15_000 })
    await page.keyboard.up('KeyW')
    await page.waitForTimeout(1500)

    // Backing up to the exit behind you leads back to the hall, and no further door.
    await page.keyboard.down('KeyS')
    await expect(page).toHaveURL(/\/visite-3d$/, { timeout: 15_000 })
    await page.waitForTimeout(3000)
    await page.keyboard.up('KeyS')
    await expect(page).toHaveURL(/\/visite-3d$/)

    await page.keyboard.press('Escape')
    await expect(play).toHaveAttribute('aria-pressed', 'false')
    await expect(page.locator('.fp-crosshair')).toHaveCount(0)
    await expect(page.getByText(/La visite 3D n.a pas pu démarrer/)).toHaveCount(0)
  })

  test('the hall opens without a click, with a full screen button', async ({ page }) => {
    await page.goto('/visite-3d')
    await expect(doors(page)).toHaveCount(6, { timeout: 15_000 })
    await expect(page.locator('.lobby3d canvas')).toHaveCount(1)
    await expect(page.getByRole('button', { name: 'Plein écran' })).toBeVisible()
  })

  test('room pages link into the visit', async ({ page }) => {
    await page.goto('/salles/espace')
    await expect(page.getByRole('link', { name: 'Continuer dans la visite 3D' })).toHaveAttribute('href', '/visite-3d?salle=espace')
  })
})

test('on a phone, the visit explains itself and keeps the list', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/visite-3d')
  await expect(page.getByText(/La visite 3D s.ouvre sur un ordinateur/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Entrer dans le musée en 3D' })).toHaveCount(0)
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('.visit3d-works li')).toHaveCount(36)
})
