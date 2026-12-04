import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mnemo:greeted', '1'))
})

// The hallway between pages keeps its own hidden canvas, so canvas counts are scoped to the lobby.
const doors = (page: import('@playwright/test').Page) =>
  page.getByRole('navigation', { name: 'Salles du musée' }).getByRole('link')

test.describe('desktop', () => {
  test.use({ viewport: { width: 1400, height: 900 } })

  test('the 3D lobby loads after the 2D plan and works by keyboard', async ({ page }) => {
    await page.goto('/')
    // Server-rendered 2D plan first (also what no-JS visitors get).
    await expect(doors(page)).toHaveCount(7, { timeout: 10_000 })
    await expect(page.locator('.lobby3d canvas')).toHaveCount(1)
    await doors(page).first().focus()
    await page.keyboard.press('ArrowRight')
    await expect(doors(page).nth(1)).toBeFocused()
    await expect(doors(page).nth(1)).toHaveAttribute('tabindex', '0')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/salles\/climat$/)
  })

  test('"Vue 2D" persists across reloads', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Vue 2D' }).click()
    await expect(page.locator('.lobby3d canvas')).toHaveCount(0)
    await page.reload()
    await expect(page.getByRole('button', { name: 'Vue 2D' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.lobby3d canvas')).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Plan du musée' })).toBeVisible()
  })

  test('with reduced motion, a door opens the room at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(doors(page)).toHaveCount(7, { timeout: 10_000 })
    await doors(page).nth(2).click()
    await expect(page).toHaveURL(/\/salles\/espace$/)
  })
})

test('on a phone the 2D plan stays and no 3D loads', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.waitForTimeout(3500)
  await expect(page.locator('.lobby3d canvas')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Vue 2D' })).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Plan du musée' })).toBeVisible()
})
