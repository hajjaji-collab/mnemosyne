import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const pages = ['/', '/salles/vivant', '/oeuvres/crispr-cas9', '/frise', '/visites/express/1', '/copilote', '/copilote/comment-ca-marche', '/confidentialite', '/mentions-legales', '/souvenirs', '/stats', '/jury', '/salles/7', '/visite-3d']

for (const path of pages) {
  test(`axe: no serious or critical violation on ${path}`, async ({ page }) => {
    await page.goto(path)
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    const blocking = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
  })
}

test('settings dialog works by keyboard and Escape returns focus', async ({ page }) => {
  await page.goto('/')
  const trigger = page.getByRole('button', { name: 'Réglages' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: "Réglages d'affichage" })
  await expect(dialog).toBeVisible()

  await dialog.getByLabel('Contraste élevé').check()
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'true')

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'true')
})

test('keyboard path: skip link, hall to room to exhibit', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Aller au contenu' })).toBeFocused()

  await page.getByRole('link', { name: /Vivant/ }).first().focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/salles\/vivant/)

  // The room grid card (the 3D gallery overlay lists the same link).
  await page.locator('.card-link', { hasText: 'Les ciseaux génétiques' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Les ciseaux génétiques')
})

test('a guided tour can be finished by keyboard and offers "Reprendre"', async ({ page }) => {
  await page.goto('/visites/express/1')
  await expect(page.getByText('Étape 1 / 3')).toBeVisible()
  await page.getByRole('link', { name: /Étape suivante/ }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Étape 2 / 3')).toBeVisible()

  await page.goto('/visites')
  await expect(page.getByRole('link', { name: /Reprendre à l'étape 2 sur 3/ })).toBeVisible()

  await page.goto('/visites/express/3')
  await page.getByRole('link', { name: /Terminer la visite/ }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/visites$/)
  await expect(page.getByRole('link', { name: /Reprendre/ })).toHaveCount(0)
})
