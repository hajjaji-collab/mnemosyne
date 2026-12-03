import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  // Skip the greeting so tests start from a quiet mascot.
  await page.addInitScript(() => sessionStorage.setItem('mnemo:greeted', '1'))
})

test('Mnémo opens by keyboard, explains the fading, and Escape closes it', async ({ page }) => {
  await page.goto('/')
  const toggle = page.getByRole('button', { name: /Ouvrir Mnémo/ })
  await toggle.focus()
  await page.keyboard.press('Enter')
  await page.getByRole('button', { name: /Pourquoi les images/ }).click()
  await expect(page.getByText(/mes souvenirs du futur s’effacent/).first()).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('group', { name: 'Bulle de Mnémo' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Ouvrir Mnémo/ })).toBeFocused()
})

test('Mnémo reacts to entering a room', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/salles/espace')
  await expect(page.getByText(/Bienvenue dans la salle Espace/).first()).toBeVisible()
})

test('mascot settings persist across reloads', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Ouvrir Mnémo/ }).click()
  await page.getByText('Réglages de Mnémo').click()
  await page.getByLabel('Bavardage').selectOption('discret')
  await page.getByRole('button', { name: /Son : coupé/ }).click()
  await page.getByRole('button', { name: /Réduire Mnémo/ }).click()
  await page.reload()
  const prefs = await page.evaluate(() => JSON.parse(localStorage.getItem('mnemo:prefs') ?? '{}'))
  expect(prefs.mascot).toEqual({ minimised: true, muted: false, level: 'discret' })
  await expect(page.locator('.mnemo[data-minimised="true"]')).toBeVisible()
})
