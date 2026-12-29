import { expect, test, type Locator, type Page } from '@playwright/test'
import { fixtures } from './route-fixtures'

async function open(page: Page, route: string, width: number) {
  const unexpectedArt: string[] = [], errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    const url = new URL(request.url())
    const path = url.pathname
    if (path.includes('/material/') || (/\.(?:avif|gif|jpe?g|png|webp)$/i.test(path) &&
        !/^\/(?:csa\/)?assets\/plates\/[\w-]+-[a-f0-9]{12}\.webp$/.test(path))) {
      unexpectedArt.push(path)
    }
  })
  await fixtures(page)
  await page.route('**/api/sys/user/info', request => request.fulfill({ json: { code: 401 } }))
  await page.clock.setFixedTime(new Date('2026-12-27T05:00:00Z'))
  await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(route)
  return () => {
    expect(unexpectedArt).toEqual([])
    expect(errors).toEqual([])
  }
}

async function material(page: Page, name: string, width: number, height: number) {
  const layer = page.locator(`canvas[data-surface="${name}"]`).first()
  await expect(layer).toHaveAttribute('data-drawn', /.+/, { timeout: 15_000 })
  await expect(layer).toHaveJSProperty('width', width)
  await expect(layer).toHaveJSProperty('height', height)
  return layer
}

// A single opaque pixel also passes for a solid placeholder. Check luminance,
// fine edges and transparency in meaningful parts of the unscaled surfaces.
async function sample(layer: Locator, area: [number, number, number, number]) {
  return layer.evaluate((node, [x, y, w, h]) => {
    const context = (node as HTMLCanvasElement).getContext('2d')!
    const pixels = context.getImageData(x, y, w, h).data
    let sum = 0, edges = 0, coverage = 0, previous = 0
    for (let i = 0; i < w * h; ++i) {
      const p = 4 * i
      const light = .2126 * pixels[p] + .7152 * pixels[p + 1] + .0722 * pixels[p + 2]
      sum += light
      if (i % w) edges += Math.abs(light - previous)
      coverage += pixels[p + 3]
      previous = light
    }
    return { mean: sum / (w * h), edges: edges / ((w - 1) * h), coverage: coverage / (255 * w * h) }
  }, area)
}

for (const width of [1440, 390]) {
  test(`the dawn crop, optical dome and night rings retain independent detail at ${width}px`, async ({ page }) => {
    const check = await open(page, './', width)
    const sun = await material(page, 'brand/csa-sunrise-light', 1672, 941)
    const ridge = await material(page, 'member-sky/overview-1584', 1584, 528)
    const midday = await sample(sun, [1349, 490, 90, 91])
    expect(midday.mean).toBeGreaterThan(234)
    expect((await sample(ridge, [1015, 315, 166, 38])).edges).toBeGreaterThan(6)
    expect((await sample(ridge, [1004, 385, 571, 102])).edges).toBeGreaterThan(1.8)
    const box = (await page.locator('.hero-sky').boundingBox())!
    const station = (await ridge.boundingBox())!
    const day = (await sun.boundingBox())!
    expect(day.height / box.height).toBeCloseTo(width === 390 ? .49 : 1, 2)
    expect((station.x + station.width * 1089 / 1584) / box.width).toBeCloseTo(width === 390 ? .58 : .672, 2)
    expect((station.y + station.height - box.y) / box.height).toBeCloseTo(width === 390 ? .5 : 1, 2)
    await expect(sun).toHaveCSS('object-fit', 'cover')
    if (width === 1440) {
      await expect(page.locator('.hero .sky-night')).toHaveCount(0)
      const heading = page.getByRole('heading', { name: '计算机协会', exact: true })
      const title = (await heading.boundingBox())!
      const y = title.y + title.height / 2
      await page.mouse.move(title.x + 2, y)
      await page.mouse.down()
      await page.mouse.move(title.x + title.width - 2, y, { steps: 8 })
      await page.mouse.up()
      expect(await page.evaluate(() => getSelection()?.toString())).toContain('计算机协会')
    }
    await page.locator('.sky-settings summary').click()
    await page.locator('#home-hero-time').fill('1320')
    await expect(page.locator('.hero')).toHaveAttribute('data-daypart', 'night')
    await expect(page.locator('.sky-day')).toHaveCSS('opacity', '0')
    await expect(page.locator('.hero .sunrise')).toHaveCount(0)
    const rings = await material(page, 'brand/csa-ring-horizon-midnight', 2022, 778)
    expect((await sample(rings, [621, 110, 620, 279])).edges).toBeGreaterThan(2.8)
    expect(await ridge.boundingBox()).toEqual(station)
    await expect(page.locator('.horizon-station .beacon').first()).toHaveCSS('animation-name', 'none')
    check()
  })
}

test('the dish mesh, its fixed landscape and the project lab are independent layers', async ({ page }) => {
  const check = await open(page, 'about', 1440)
  await material(page, 'scenes/radar-landscape', 1920, 685)
  const dish = await material(page, 'scenes/radar-reflector', 383, 267)
  const texture = await sample(dish, [0, 0, 383, 267])
  expect(texture.coverage).toBeGreaterThan(.4)
  expect(texture.coverage).toBeLessThan(.47)
  expect(texture.edges).toBeGreaterThan(6)
  await material(page, 'brand/csa-project-lab', 1536, 1024)
  await expect(page.getByRole('img', { name: '同学围桌讨论开发思路的项目协作场景' })).toBeVisible()
  const landscape = await material(page, 'scenes/day-alpine-observatory', 1520, 855)
  await expect(landscape).toHaveCSS('opacity', '0.79')
  check()
})

test('the comet travels between an opaque course and a transparent foreground rim', async ({ page }) => {
  const check = await open(page, 'competitions', 390)
  await material(page, 'scenes/comet-circuit', 1920, 685)
  await material(page, 'scenes/comet-rock', 88, 52)
  const rim = await material(page, 'scenes/comet-ring-front', 1920, 685)
  const texture = await sample(rim, [0, 0, 1920, 685])
  expect(texture.coverage).toBeGreaterThan(.004)
  expect(texture.coverage).toBeLessThan(.01)
  check()
})

for (const [route, name, height] of [
  ['contributors', 'brand/csa-mirror-constellation', 640],
  ['resources', 'brand/csa-optical-archive', 685],
  ['privacy', 'brand/csa-magnetic-veil', 711],
] as const) {
  test(`${route} shows the detailed panorama while motion is reduced`, async ({ page }) => {
    const sequences: string[] = []
    page.on('request', request => {
      if (/\/assets\/plates\/archive-(?:impact|reassembly)-/.test(request.url())) sequences.push(request.url())
    })
    const check = await open(page, route, 390)
    const panorama = await material(page, name, 1920, height)
    expect((await sample(panorama, [0, 0, 1920, height])).edges).toBeGreaterThan(1.5)
    await expect(panorama).toBeInViewport()
    await expect(page.locator('.sky-cue')).toBeHidden()
    if (route === 'resources') {
      await expect(page.locator('.archive-scene')).toHaveAttribute('data-playback', 'still')
      expect(sequences).toHaveLength(0)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await expect(page.locator('.archive-scene')).toHaveAttribute('data-playback', 'running', { timeout: 15_000 })
      expect(sequences).toHaveLength(2)
    }
    check()
  })
}

test('expanding the mirror panorama restores the original high-frequency detail', async ({ page }) => {
  const check = await open(page, 'contributors', 1440)
  const mirror = await material(page, 'brand/csa-mirror-constellation', 1920, 640)
  const detail = async () => (await sample(mirror, [1050, 160, 720, 320])).edges
  const wide = await detail()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(detail).toBeLessThan(wide * .9)
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect.poll(detail).toBeCloseTo(wide, 3)
  check()
})

test('a failed impact layer leaves the restored scene visible and replay can retry', async ({ page }) => {
  let attempts = 0
  await page.route(/\/assets\/plates\/archive-reassembly-/, request => {
    if (++attempts === 1) return request.abort()
    return request.fallback()
  })
  const check = await open(page, 'resources', 1440)
  const story = page.locator('.archive-scene')
  await expect(story).toHaveAttribute('data-playback', 'still', { timeout: 15_000 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(story).toHaveAttribute('data-playback', 'poster')
  await expect(story).toHaveAttribute('data-phase', 'restored')
  await page.getByRole('button', { name: '重放星球重组' }).press('Enter')
  await expect(story).toHaveAttribute('data-playback', 'running', { timeout: 15_000 })
  expect(attempts).toBe(2)
  check()
})
