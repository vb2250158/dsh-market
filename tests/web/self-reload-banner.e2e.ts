/**
 * The stale-server banner, end to end, against a real host and a real browser.
 *
 * The market updates itself: the files on disk (and so the client bundle the
 * page loads) are new, the server half in the process is still the old one.
 * Deferring keeps that process and page running until the next normal start.
 * A user who explicitly confirms an immediate reload can still switch in place.
 */

import { mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium, type Browser, type Page } from 'playwright'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { hostCanSwap, landBuild } from './market-build.ts'
import { dshAvailable, enableMarketSettings, launchMarketScaffold, openMarketPage, openMarketSettings, watchConsole } from './scaffold.ts'
import type { WebScaffold } from './scaffold.ts'

const SHOTS = join(tmpdir(), 'self-reload-shots')

describe.skipIf(!dshAvailable() || !hostCanSwap()).sequential('web e2e: activation after the market updated itself', () => {
  let scaffold: WebScaffold
  let browser: Browser
  // Each choice starts from the shipped market. A failed defer must never
  // leave the confirmation case running against its partially updated profile.
  beforeEach(async () => {
    mkdirSync(SHOTS, { recursive: true })
    scaffold = await launchMarketScaffold()
    await enableMarketSettings(scaffold)
    browser = await chromium.launch()
    // A first visit can make the host recompose the profile for the market's
    // default settings, and a recompose replaces a market whose
    // files changed. Let that settle BEFORE the update lands, so the update
    // is the only thing that differs afterwards.
    await (await openMarket('en-US')).context().close()
    await new Promise(resolve => setTimeout(resolve, 8000))
  }, 600_000)
  afterEach(async () => {
    try { await browser?.close() } finally { await scaffold?.close() }
  })

  async function openMarket(locale: string): Promise<Page> {
    const context = await browser.newContext({ locale, viewport: { width: 1200, height: 800 } })
    try {
      const page = await context.newPage()
      await openMarketPage(page, scaffold)
      await enterMarket(page)
      return page
    } catch (error) {
      await context.close()
      throw error
    }
  }

  // The host can keep another panel mounted behind Settings. Search and
  // activation must refer to the same visible instance across the update.
  function market(page: Page) {
    return page.locator('[data-shortcut-modal="settings"] [data-dsh-market-root]:visible')
  }

  async function enterMarket(page: Page): Promise<void> {
    await openMarketSettings(page)
    const root = market(page)
    const search = root.getByPlaceholder(/搜索插件|Search plugins/)
    const failure = root.getByText(/插件目录加载失败|The plugin catalog failed to load/)
    await search.or(failure).waitFor({ state: 'visible', timeout: 60_000 })
    expect(await failure.isVisible(), 'the Settings catalog failed to load').toBe(false)
    expect(await search.isVisible()).toBe(true)
  }

  const status = async (): Promise<{ version: string; selfReload: boolean }> => (await scaffold.api('/dsh-market/status')).json() as Promise<{ version: string; selfReload: boolean }>

  function watchActivation(page: Page) {
    const activity = { posts: [] as string[], navigations: 0 }
    page.on('request', request => {
      const path = new URL(request.url()).pathname
      if (request.method() === 'POST' && /\/dsh-market\/(?:restart|reload-self)$/.test(path)) activity.posts.push(path)
    })
    page.on('framenavigated', frame => { if (frame === page.mainFrame()) activity.navigations++ })
    return activity
  }

  it('can wait in Chinese and English without interrupting the page, then activates on a normal restart (#1321)', async () => {
    expect((await status()).selfReload).toBe(true)
    const running = (await status()).version
    const newVersion = await landBuild(scaffold, 1, { newRoute: '/dsh-market/e2e-banner-new' })
    expect(running).not.toBe(newVersion)
    expect((await status()).version).toBe(running)
    const cases = [
      ['zh-CN', '重启后生效', '将在下次启动 DeepSeek Harness 时生效。', 'banner-zh.png'],
      ['en-US', 'Apply on next restart', 'Will apply on the next DeepSeek Harness restart.', 'banner-en.png'],
    ] as const
    for (const [locale, label, message, file] of cases) {
      const page = await openMarket(locale)
      try {
        const banner = market(page).locator('[data-dshm-stale-server]')
        const defer = banner.getByRole('button', { name: label, exact: true })
        await defer.waitFor({ timeout: 30_000 })
        await banner.scrollIntoViewIfNeeded()
        await page.screenshot({ path: join(SHOTS, file) })
        const activity = watchActivation(page)
        await defer.click()
        const deferred = banner.getByRole('status')
        await deferred.waitFor()
        expect(await deferred.innerText()).toBe(message)
        expect(await defer.count()).toBe(0)
        expect((await status()).version).toBe(running)
        expect(activity).toEqual({ posts: [], navigations: 0 })
      } finally { await page.context().close() }
    }

    await scaffold.restart()
    expect((await status()).version).toBe(newVersion)
    const page = await openMarket('en-US')
    try {
      expect(await page.locator('[data-dshm-stale-server]').count()).toBe(0)
      const route = await scaffold.api('/dsh-market/e2e-banner-new')
      expect(route.status).toBe(200)
      expect(await route.text()).toBe(`new-build ${newVersion}`)
    } finally { await page.context().close() }
  }, 300_000)

  it('reloads the page and activates a newer build in place only after confirmation', async () => {
    const running = (await status()).version
    const nextVersion = await landBuild(scaffold, 2, { newRoute: '/dsh-market/e2e-banner-confirmed' })
    expect((await status()).version).toBe(running)
    const page = await openMarket('en-US')
    const errors = watchConsole(page)
    try {
      const banner = market(page).locator('[data-dshm-stale-server]')
      await banner.waitFor({ timeout: 30_000 })
      const activity = watchActivation(page)
      await banner.getByRole('button', { name: 'Apply now' }).click()
      const confirm = page.getByRole('dialog').getByRole('button', { name: 'Reload market now' })
      await confirm.waitFor()
      expect((await status()).version).toBe(running)
      expect(activity).toEqual({ posts: [], navigations: 0 })
      await Promise.all([page.waitForEvent('load', { timeout: 60_000 }), confirm.click()])
      expect(activity.posts).toEqual(['/dsh-market/reload-self'])
      expect((await status()).version).toBe(nextVersion)
      await enterMarket(page)
      expect(await page.locator('[data-dshm-stale-server]').count()).toBe(0)
      const route = await scaffold.api('/dsh-market/e2e-banner-confirmed')
      expect(route.status).toBe(200)
      expect(await route.text()).toBe(`new-build ${nextVersion}`)
      expect(errors.errors().filter(text => !/net::|Failed to load resource/.test(text))).toEqual([])
    } finally { await page.context().close() }
  }, 300_000)
})
