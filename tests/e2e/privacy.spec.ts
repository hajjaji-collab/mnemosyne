import { expect, test } from '@playwright/test'

for (const path of ['/', '/oeuvres/crispr-cas9', '/souvenirs', '/copilote']) {
  test(`no third-party request and no cookie on ${path} before any click`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin
    const external: string[] = []
    page.on('request', (r) => {
      const url = r.url()
      if (!url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:')) external.push(url)
    })
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    expect(external).toEqual([])
    expect(await page.context().cookies()).toEqual([])
  })
}
