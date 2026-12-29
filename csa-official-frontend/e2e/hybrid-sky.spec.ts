import { test, expect, type Page } from '@playwright/test'
import { fixtures } from './route-fixtures'

type Readback = { pixels: number, lit: number, maximum: number, total: number, error: number }
type Probe = {
  draws: number
  released: number
  inspect: boolean
  sample?: Readback
  context?: WebGL2RenderingContext
  loss?: WEBGL_lose_context
}
type ProbedWindow = Window & { skyProbe: Probe }

async function observe(page: Page) {
  await page.addInitScript(() => {
    const probe: Probe = { draws: 0, released: 0, inspect: false }
    ;(window as unknown as ProbedWindow).skyProbe = probe
    if (typeof WebGL2RenderingContext === 'undefined') return
    const gl = WebGL2RenderingContext.prototype
    const draw = gl.drawArrays, remove = gl.deleteTexture
    gl.deleteTexture = function (texture) {
      if (this === probe.context && texture) probe.released++
      remove.call(this, texture)
    }
    gl.drawArrays = function (mode, start, count) {
      draw.call(this, mode, start, count)
      if (!(this.canvas instanceof HTMLCanvasElement && this.canvas.matches('.hero-light'))) return
      probe.draws++
      probe.context = this
      if (!probe.inspect) return
      // Read only when requested, before the browser discards the frame.
      probe.inspect = false
      const width = this.drawingBufferWidth, height = this.drawingBufferHeight
      const pixels = new Uint8Array(width * height * 4)
      this.readPixels(0, 0, width, height, this.RGBA, this.UNSIGNED_BYTE, pixels)
      let lit = 0, total = 0, maximum = 0
      for (let i = 3; i < pixels.length; i += 4) {
        const a = pixels[i]
        if (a > 4) lit++
        total += a
        maximum = Math.max(a, maximum)
      }
      probe.sample = { pixels: width * height, lit, maximum, total, error: this.getError() }
    }
  })
}
async function sample(page: Page) {
  await page.evaluate(() => {
    const probe = (window as unknown as ProbedWindow).skyProbe
    probe.sample = undefined
    probe.inspect = true
  })
  await page.waitForFunction(() => !!(window as unknown as ProbedWindow).skyProbe.sample)
  return page.evaluate(() => (window as unknown as ProbedWindow).skyProbe.sample!)
}
function draws(page: Page) {
  return page.evaluate(() => (window as unknown as ProbedWindow).skyProbe.draws)
}
async function home(page: Page, hour = 13) {
  await page.clock.setFixedTime(new Date(`2026-12-27T${hour}:00:00+08:00`))
  await page.goto('./')
  await expect(page.locator('.horizon-station .ridge')).toHaveAttribute('data-drawn', /.+/)
}
async function baseControls(page: Page) {
  const time = page.locator('#home-hero-time')
  await page.locator('.sky-settings summary').click()
  await time.fill('1320')
  await expect(page.locator('.hero')).toHaveAttribute('data-daypart', 'night')
  await page.getByRole('button', { name: '聚成 CSA' }).click()
  await expect(page.getByRole('button', { name: '聚成 CSA' })).toHaveAttribute('aria-pressed', 'true')
  await time.press('Escape')
  await expect(page.locator('.sky-settings summary')).toBeFocused()
  expect(await page.locator('[data-horizon-scene]').evaluate(node => {
    const canvas = node as HTMLCanvasElement
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data
    return data.some((value, i) => i % 4 === 3 && value > 64)
  })).toBe(true)
}
test.beforeEach(async ({ page }) => {
  await fixtures(page)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await observe(page)
})

test('the day and night lighting passes shade different local regions and respond to the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await home(page)
  const light = page.locator('.hero-light')
  await expect(light).toHaveAttribute('data-light', 'webgl2', { timeout: 12_000 })
  await expect(light).toHaveCSS('pointer-events', 'none')
  const day = await sample(page)
  expect(day.error).toBe(0)
  expect(day.pixels).toBeLessThanOrEqual(216_000)
  expect(day.lit).toBeGreaterThan(1600)
  expect(day.lit).toBeLessThan(day.pixels)
  await page.locator('.hero-sky').press('Enter')
  await expect.poll(async () => (await sample(page)).maximum).toBeGreaterThan(day.maximum + 12)
  await page.locator('.sky-settings summary').click()
  await page.locator('#home-hero-time').fill('1320')
  await page.locator('#home-hero-time').press('Escape')
  const night = await sample(page)
  expect(night.error).toBe(0)
  expect(night.lit).toBeGreaterThan(900)
  expect(night.lit).toBeLessThan(night.pixels * .63)
  expect(night.total).not.toBe(day.total)
  expect((await light.boundingBox())!.width).toBeLessThan(600)
  await page.locator('.hero-sky').press('Enter')
  await expect.poll(async () => (await sample(page)).total).toBeGreaterThan(night.total * 1.20)
  await page.locator('.hero-secondary').click()
  await expect(page).toHaveURL(/\/about$/)
  await expect.poll(() => page.evaluate(() => (window as unknown as ProbedWindow).skyProbe.released)).toBe(2)
})

test('losing the WebGL context leaves the 2D controls live and restores the pass', async ({ page }) => {
  await home(page, 22)
  const light = page.locator('.hero-light')
  await expect(light).toHaveAttribute('data-light', 'webgl2', { timeout: 12_000 })
  await page.evaluate(() => {
    const probe = (window as unknown as ProbedWindow).skyProbe
    probe.loss = probe.context!.getExtension('WEBGL_lose_context')!
    probe.loss.loseContext()
  })
  await expect(light).toHaveAttribute('data-light', 'canvas2d')
  await expect(light).toBeHidden()
  await baseControls(page)
  await page.evaluate(() => (window as unknown as ProbedWindow).skyProbe.loss!.restoreContext())
  await expect(light).toHaveAttribute('data-light', 'webgl2', { timeout: 10_000 })
  const recovered = await sample(page)
  expect(recovered.error).toBe(0)
  expect(recovered.maximum).toBeGreaterThan(15)
})

test('pause, reduced motion and leaving the viewport stop new light passes', async ({ page }) => {
  await home(page)
  const light = page.locator('.hero-light')
  await expect(light).toHaveAttribute('data-light', 'webgl2', { timeout: 12_000 })
  await page.locator('.sky-settings summary').click()
  await page.getByRole('button', { name: '暂停星空动效' }).click()
  const paused = await draws(page)
  await page.waitForTimeout(380)
  expect(await draws(page)).toBe(paused)
  await page.getByRole('button', { name: '播放星空动效' }).click()
  await expect.poll(() => draws(page)).toBeGreaterThan(paused)
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  await page.waitForTimeout(220)
  const stopped = await draws(page)
  await page.waitForTimeout(460)
  expect(await draws(page)).toBe(stopped)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect.poll(() => draws(page)).toBeGreaterThan(stopped)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(light).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(light).toHaveAttribute('data-light', 'webgl2', { timeout: 10_000 })
})

test('with WebGL disabled, time preview, 2D controls and links remain available', async ({ playwright, baseURL }) => {
  const browser = await playwright.chromium.launch({ args: ['--disable-webgl'] })
  try {
    const page = await browser.newPage({ baseURL, reducedMotion: 'no-preference' })
    await fixtures(page)
    await observe(page)
    await home(page)
    await expect(page.locator('.hero-light')).toHaveAttribute('data-light', 'canvas2d')
    await expect(page.locator('.hero-light')).toBeHidden()
    await baseControls(page)
    expect(await draws(page)).toBe(0)
    await page.locator('.hero-secondary').click()
    await expect(page.getByRole('heading', { name: '关于 CSA' })).toBeVisible()
  } finally {
    await browser.close()
  }
})

test.describe('touch and reduced motion', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('a phone keeps the light on the artwork and responds to a tap', async ({ page }) => {
    await home(page, 22)
    const light = page.locator('.hero-light')
    await expect(light).toHaveAttribute('data-light', 'webgl2', { timeout: 12_000 })
    const night = await sample(page)
    expect(night.pixels).toBeLessThanOrEqual(144_000)
    const bounds = (await page.locator('.hero-sky').boundingBox())!
    await page.touchscreen.tap(.686 * bounds.width, bounds.y + .194 * bounds.height)
    await expect.poll(async () => (await sample(page)).total).toBeGreaterThan(night.total * 1.20)
    await page.setViewportSize({ width: 844, height: 390 })
    await expect.poll(async () => (await light.boundingBox())!.width).toBeGreaterThan(300)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(844)
  })
  test('reduced motion does not load animation chunks or hide the first screen', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const requests: string[] = []
    page.on('request', r => { if (/sky-light|gsap[-_/]/i.test(r.url())) requests.push(r.url()) })
    await home(page)
    await expect(page.locator('.hero-light')).toHaveCount(0)
    await expect(page.getByRole('heading', { name: '计算机协会', exact: true })).toBeInViewport()
    await baseControls(page)
    await page.locator('.hero-jump').click()
    await expect(page).toHaveURL(/#home-activity$/)
    await expect(page.locator('#home-activity-title')).toBeInViewport()
    expect(requests).toEqual([])
    expect(await draws(page)).toBe(0)
  })
})

test('GSAP follows native scrolling without moving content, links or the hash target', async ({ page }) => {
  const requests: string[] = []
  page.on('request', r => { if (/gsap[-_/]/i.test(r.url())) requests.push(r.url()) })
  await page.setViewportSize({ width: 1440, height: 900 })
  await home(page)
  const news = page.locator('#home-activity-title')
  const heading = () => news.evaluate(el => {
    const rect = el.getBoundingClientRect()
    return { top: rect.top + scrollY, x: rect.x, height: rect.height, width: rect.width }
  })
  const progress = () => news.evaluate(el => Number(el.style.getPropertyValue('--pass')))
  await page.evaluate(() => document.fonts.ready)
  const original = await heading()
  expect(requests).toEqual([])
  await page.evaluate(() => {
    const news = document.querySelector('#home-activity')!
    window.scrollTo({ top: news.getBoundingClientRect().top + scrollY - innerHeight * .82, behavior: 'instant' })
  })
  await expect.poll(progress).toBeGreaterThan(.01)
  const first = await progress()
  expect(requests.length).toBeGreaterThan(0)
  await page.evaluate(() => window.scrollBy({ top: 125, behavior: 'instant' }))
  await expect.poll(progress).toBeGreaterThan(first)
  expect(await heading()).toEqual(original)
  await page.evaluate(() => window.scrollBy({ top: -125, behavior: 'instant' }))
  await expect.poll(progress).toBeCloseTo(first, 2)
  const rank = page.locator('.home-ranking')
  const scan = () => rank.evaluate(el => Number(el.style.getPropertyValue('--scan')))
  await rank.evaluate(el => {
    window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * .66, behavior: 'instant' })
  })
  await expect.poll(scan).toBeGreaterThan(.05)
  expect(await scan()).toBeLessThan(1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(progress).toBe(0)
  await expect.poll(scan).toBe(0)
  expect(await heading()).toEqual(original)
  await page.locator('.hero-jump').click()
  await expect(page).toHaveURL(/#home-activity$/)
  await expect(news).toBeInViewport()
  await page.getByRole('link', { name: '浏览竞赛' }).focus()
  await expect(page.getByRole('link', { name: '浏览竞赛' })).toBeFocused()
})

test('missing lighting and chapter chunks never gate reading or navigation', async ({ page }) => {
  const failed: string[] = [], errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route(/(?:sky-light|gsap[-_/]core|gsap_gsap-core).*\.(?:js|ts)(?:\?.*)?$/, route => {
    failed.push(route.request().url())
    return route.abort()
  })
  await home(page)
  await expect(page.locator('.hero-light')).toHaveAttribute('data-light', 'canvas2d')
  await baseControls(page)
  await page.locator('.hero-jump').click()
  await expect(page.locator('#home-activity-title')).toBeInViewport()
  await expect.poll(() => failed.filter(url => url.includes('gsap')).length).toBeGreaterThan(0)
  await expect(page.locator('#home-activity-title')).toHaveCSS('opacity', '1')
  await page.getByRole('link', { name: '浏览竞赛' }).click()
  await expect(page).toHaveURL(/\/competitions$/)
  expect(errors).toEqual([])
})
