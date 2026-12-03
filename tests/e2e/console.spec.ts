import { expect, test } from '@playwright/test'

// Also catches Content-Security-Policy violations, which the browser reports as console errors.
for (const path of ['/', '/oeuvres/bibliotheque-qui-oublie', '/frise', '/visites/express/1', '/copilote', '/souvenirs', '/jury']) {
  test(`no console error on ${path}`, async ({ page }) => {
    const errors: string[] = []
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    page.on('pageerror', (e) => errors.push(e.message))
    const res = await page.goto(path)
    expect(res?.headers()['content-security-policy']).toContain("default-src 'self'")
    await page.waitForLoadState('networkidle')
    expect(errors).toEqual([])
  })
}
