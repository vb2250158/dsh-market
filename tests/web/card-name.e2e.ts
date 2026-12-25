/**
 * The card header, against the browse catalog's compound identity.
 *
 * Live catalogs carry entries like `OpenViking#examples/dsh-memory-plugin`
 * when a repository holds several plugins. The unit spec pins the transform;
 * this pins that a compound identity still renders as a cleaned title — the
 * browse catalog seeds one such name so CI does not depend on today's live
 * listing answering inside the wait.
 *
 * It fails loudly when no compound entry is on screen rather than passing
 * on having checked nothing.
 */

import { chromium } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { dshAvailable, launchMarketScaffold, openMarketPage, openMarketUi, waitMarketCatalog } from './scaffold.ts'
import type { WebScaffold } from './scaffold.ts'

describe.skipIf(!dshAvailable())('web e2e: card header', () => {
  let s: WebScaffold, browser: any, page: any
  beforeAll(async () => {
    s = await launchMarketScaffold()
    browser = await chromium.launch()
    page = await browser.newPage({ viewport: { width: 1200, height: 800 } })
    await openMarketPage(page, s)
  }, 300_000)
  afterAll(async () => { await browser?.close(); await s?.close() })

  it('shows author-and-avatar as one byline under the plugin name', async () => {
    await openMarketUi(page)
    await waitMarketCatalog(page)
    // Walk the grid to the seeded compound identity. Its title attribute
    // keeps the raw catalog name while the button shows the cleaned title.
    const fixture = 'OpenViking#examples/dsh-memory-plugin'
    const name = page.locator(`[class*="masonryCol"] [class*="nmButton"][title="${fixture}"]`)
    let found: { shown: string; identity: string } | null = null
    for (let page_ = 1; page_ <= 12 && found === null; page_++) {
      if (await name.isVisible()) {
        const byline = name.locator('..').locator('xpath=following-sibling::*[1]').and(page.locator('[class$="_byline"]'))
        expect(await byline.getByText('OpenViking', { exact: true }).isVisible()).toBe(true)
        expect(await byline.locator('[class$="_av"]').isVisible()).toBe(true)
        found = { shown: (await name.innerText()).trim(), identity: (await name.getAttribute('title')) ?? '' }
        break
      }
      const next = page.getByRole('button', { name: /^(下一页|Next|›|»)$/ }).first()
      if (await next.count() === 0) break
      await next.click().catch(() => {})
      await page.waitForTimeout(700)
    }
    console.log('FOUND=' + JSON.stringify(found))
    expect(found, 'no compound entry was on screen, so nothing was verified').not.toBeNull()
    expect(found!.identity).toContain('#')
    expect(found!.shown, 'the card still shows the catalog identity').not.toContain('#')
    expect(found!.identity.endsWith(found!.shown)).toBe(true)
  }, 300_000)
})
