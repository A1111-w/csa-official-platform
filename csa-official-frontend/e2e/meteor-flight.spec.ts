import { expect, test, type Page } from '@playwright/test'
import { fixtures } from './route-fixtures'

async function open(page: Page, width: number, reduce = false) {
  await fixtures(page)
  await page.setViewportSize({ width, height: 850 })
  await page.emulateMedia({ reducedMotion: reduce ? 'reduce' : 'no-preference' })
  const start = new Date('2026-12-27T14:00:00Z')
  await page.clock.install({ time: start })
  await page.clock.pauseAt(new Date(+start + 10000))
  await page.goto('competitions')
  await expect(page.locator('.comet-circuit canvas[data-drawn]')).toHaveCount(1)
  await expect(page.locator('.comet-ring-front canvas[data-drawn]')).toHaveCount(1)
  await page.evaluate(() => document.fonts.ready)
}

async function advance(page: Page, ms: number) {
  await page.clock.fastForward(ms - 32)
  await page.clock.runFor(32)
}

test('all five complete gates and the cloud vortex stay in frame, clear of the text', async ({ page }) => {
  await open(page, 320, true)
  const scene = page.locator('.comet-scene')
  for (const width of [320, 390, 620, 621, 768, 850, 900, 901, 981, 1440, 2120]) {
    await page.setViewportSize({ width, height: 850 })
    await expect.poll(() => scene.evaluate(el => {
      const view = el.getBoundingClientRect()
      const art = el.querySelector('.comet-circuit')!.getBoundingClientRect()
      const text = Array.from(document.querySelectorAll('.heading-copy span'))
        .flatMap(span => Array.from(span.getClientRects()))
      const rings = Array.from(el.querySelectorAll('ellipse')).map(e => e.getBoundingClientRect())
      const inView = rings.every(b => b.left > view.left && b.right < view.right &&
        b.top > view.top && b.bottom < view.bottom)
      const overlaps = rings.some(b => text.some(r => r.left < b.right && r.right > b.left &&
        r.top < b.bottom && r.bottom > b.top))
      return {
        rings: rings.length, inView, overlaps, width: document.documentElement.scrollWidth,
        storm: art.left + 1530 / 1920 * art.width < view.right && art.top + 477 / 685 * art.height < view.bottom,
      }
    })).toEqual({ rings: 5, inView: true, overlaps: false, width, storm: true })
  }
})

// The rock's own coordinates keep these probes valid when the plate is
// reframed, the head rotates, the image is scaled, or device density changes.
async function readFlame(page: Page) {
  return page.locator('canvas.comet-trail').evaluate(node => {
    const canvas = node as HTMLCanvasElement
    const rock = document.querySelector<SVGSVGElement>('.comet-rock')!
    const matrix = rock.getScreenCTM()!, box = canvas.getBoundingClientRect()
    const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data
    const at = (x: number, y: number) => {
      const p = new DOMPoint(44 + x, 26 + y).matrixTransform(matrix)
      const u = Math.floor((p.x - box.left) * canvas.width / box.width)
      const v = Math.floor((p.y - box.top) * canvas.height / box.height)
      return (v * canvas.width + u) * 4
    }
    const connection = []
    for (let x = -56; x <= 20; x += 2) connection.push(pixels[at(x, 0) + 3])
    const widths: number[] = [], temperatures = new Set<number>()
    for (let x = -60; x >= -290; x -= 5) {
      let width = 0
      for (let y = -80; y <= 80; y++) {
        const i = at(x, y)
        if (pixels[i + 3] > 100) {
          width++
          temperatures.add(Math.floor(pixels[i + 1] / 16))
        }
      }
      widths.push(width)
    }
    return {
      connection: Math.min(...connection), colors: temperatures.size,
      spread: Math.max(...widths) - Math.min(...widths), x: matrix.e,
      around: [pixels[at(-15, -21) + 3], pixels[at(-15, 23) + 3]],
    }
  })
}

test('the hot core meets the rock, spreads around it and cools into a variable-width wake', async ({ page }) => {
  await open(page, 1440)
  await expect(page.locator('.comet-rock canvas[data-drawn]')).toHaveCount(5)
  await advance(page, 1216)
  for (const ms of [0, 144, 144]) {
    if (ms) await advance(page, ms)
    const flame = await readFlame(page)
    expect(flame.connection).toBeGreaterThan(150)
    expect(Math.min(...flame.around)).toBeGreaterThan(85)
    expect(flame.colors).toBeGreaterThan(6)
    expect(flame.spread).toBeGreaterThan(9)
  }
})

test.describe('meteor controls', () => {
  test.use({ hasTouch: true })
  test('tapping a ring and pressing Enter restart the first flight, reduced motion holds its pose', async ({ page }) => {
    await open(page, 390)
    const cue = page.getByRole('button', { name: '发射一颗彗星' })
    const gate = (await page.locator('.comet-circuit ellipse').last().boundingBox())!
    const x = () => page.locator('.comet-rock').first().evaluate(el => el.getBoundingClientRect().left)
    await advance(page, 1280)
    const expected = await x()
    await page.touchscreen.tap(gate.x + gate.width / 2, gate.y + gate.height / 2)
    await advance(page, 160)
    expect(await x()).toBeLessThan(expected - 100)
    await advance(page, 1120)
    expect(Math.abs(await x() - expected)).toBeLessThan(6)
    await cue.press('Enter')
    await advance(page, 160)
    expect(await x()).toBeLessThan(expected - 100)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(cue).toBeHidden()
    await expect.poll(x).toBeGreaterThan(expected - 25)
    const still = await readFlame(page)
    await advance(page, 4096)
    expect(await readFlame(page)).toEqual(still)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(cue).toBeVisible()
    await advance(page, 240)
    expect(await x()).toBeLessThan(expected - 50)
  })
})

test('a failed rock plate can recover on reconnect without reloading the course', async ({ page }) => {
  const rock = '**/assets/plates/comet-rock-*.webp'
  await page.route(rock, route => route.abort())
  await open(page, 390, true)
  await expect(page.locator('.comet-rock canvas[data-missing]')).toHaveCount(5)
  await expect(page.getByRole('heading', { name: '比赛与活动', exact: true })).toBeVisible()
  await page.unroute(rock)
  await page.evaluate(() => window.dispatchEvent(new Event('online')))
  await expect(page.locator('.comet-rock canvas[data-drawn]')).toHaveCount(5)
  expect((await readFlame(page)).connection).toBeGreaterThan(150)
})
