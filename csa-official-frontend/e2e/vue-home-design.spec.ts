import { expect, test, type Page } from '@playwright/test'

async function mockPublicHome(page: Page, { failFirstCarousel = false } = {}) {
  let carouselRequests = 0
  const data: Record<string, unknown> = {
    '/api/sys/user/info': { id: 1, username: 'vue-demo', realName: '演示用户', roleLevel: 99, balance: 0 },
    '/api/public/about': '<p>这是浏览器验收所用的协会介绍。</p>',
    '/api/public/contributors': [
      { id: 2, realName: '演示贡献成员', avatar: '', deptName: '开发组', title: '项目成员', roleLevel: 3 },
    ],
    '/api/public/carousel/list': [
      { id: 1, title: '演示活动一', imgUrl: '/files/home-design-fixture.svg', targetUrl: '/about' },
      { id: 2, title: '演示活动二', imgUrl: '/files/home-design-fixture.svg', targetUrl: null },
    ],
    '/api/public/contribution/rank': [
      { userId: 2, realName: '演示贡献成员', username: null, avatar: null, deptName: '开发组', contributionCount: 7, score: 98.5 },
    ],
    '/api/public/competitions': { records: [], total: 0, pages: 1, current: 1, size: 10 },
    '/api/public/competitions/program': [],
  }
  const unexpected: string[] = []
  await page.route('**/api/**', route => {
    const path = new URL(route.request().url()).pathname.replace(/^\/csa(?=\/api\/)/, '')
    if (path === '/api/public/carousel/list') {
      carouselRequests += 1
      if (failFirstCarousel && carouselRequests === 1) {
        return route.fulfill({ status: 503, json: { code: 503, message: 'fixture' } })
      }
    }
    if (!Object.hasOwn(data, path)) {
      unexpected.push(path)
      return route.fulfill({ status: 404, json: { code: 404, message: 'fixture' } })
    }
    return route.fulfill({ json: { code: 200, data: data[path] } })
  })
  await page.route('**/files/home-design-fixture.svg', route => route.fulfill({
    contentType: 'image/svg+xml',
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="360"><rect width="960" height="360" fill="#246778"/></svg>',
  }))
  return { unexpected, carouselRequests: () => carouselRequests }
}

test('home star map keeps real routes while independently loading and retrying public data', async ({ page }) => {
  const fixture = await mockPublicHome(page, { failFirstCarousel: true })
  await page.goto('./')

  const map = page.getByRole('region', { name: '协会功能星图' })
  const base = new URL('.', page.url()).pathname
  for (const [name, href] of [
    ['竞赛活动', '/competitions'],
    ['资源库', '/resources'],
    ['成员主页', '/members'],
    ['Agent 实验室', '/dashboard/ai'],
    ['公开成员与贡献榜', '/contributors'],
  ]) {
    await expect(map.getByRole('link', { name })).toHaveAttribute('href', base + href.slice(1))
  }

  const error = page.getByRole('alert').filter({ hasText: '部分首页数据加载失败' })
  await expect(error).toBeVisible()
  await expect(page.getByText('这是浏览器验收所用的协会介绍。')).toBeVisible()
  await expect(page.getByRole('heading', { name: '演示贡献成员' })).toBeVisible()
  await expect(page.getByRole('cell', { name: '98.5' })).toBeVisible()
  await error.getByRole('button', { name: '重新加载' }).click()
  await expect(error).toHaveCount(0)

  const carousel = page.getByRole('region', { name: '协会动态' })
  await expect(carousel.getByRole('heading', { name: '演示活动一' })).toBeVisible()
  await expect(carousel.getByRole('link', { name: '查看详情' })).toHaveAttribute('href', base + 'about')
  await carousel.getByRole('button', { name: '下一张轮播图' }).click()
  await expect(carousel.getByRole('heading', { name: '演示活动二' })).toBeVisible()
  await carousel.getByRole('button', { name: '上一张轮播图' }).click()
  await expect(carousel.getByRole('heading', { name: '演示活动一' })).toBeVisible()
  expect(fixture.carouselRequests()).toBe(2)

  await map.getByRole('link', { name: '竞赛活动' }).click()
  await expect(page).toHaveURL(/\/competitions$/)
  await expect(page.getByRole('heading', { name: '比赛与活动', level: 1 })).toBeVisible()
  expect(fixture.unexpected).toEqual([])
})

test('carousel links preserve the app base, manual theme, query and fragment', async ({ page }, testInfo) => {
  const base = new URL(testInfo.project.use.baseURL!)
  const about = new URL('about?from=activity#about-members', base)
  const destinations = [about.pathname + about.search + about.hash, about.href, 'https://example.org/event', 'javascript:void(0)']
  await mockPublicHome(page)
  await page.route('**/api/public/carousel/list', route => route.fulfill({
    json: { code: 200, data: destinations.map((targetUrl, i) => ({
      id: i + 1, title: '活动 ' + (i + 1), imgUrl: '/files/home-design-fixture.svg', targetUrl,
    })) },
  }))
  await page.clock.setFixedTime(new Date('2026-11-22T12:00:00+08:00'))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await page.getByRole('button', { name: '切换到深色模式' }).click()
  const carousel = page.getByRole('region', { name: '协会动态' })
  const details = carousel.getByRole('link', { name: '查看详情' })
  const next = carousel.getByRole('button', { name: '下一张轮播图' })
  await expect(details).toHaveAttribute('href', about.pathname + about.search + about.hash)
  await details.click()
  await expect(page).toHaveURL(about.href)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.goBack()
  await next.click()
  await expect(details).toHaveAttribute('href', about.pathname + about.search + about.hash)
  await next.click()
  await expect(details).toHaveAttribute('href', 'https://example.org/event')
  await expect(details).toHaveAttribute('target', '_blank')
  await next.click()
  await expect(details).toHaveCount(0)
})

test('time preview follows Beijing and the interactive sky keeps a fixed viewpoint', async ({ page }) => {
  await mockPublicHome(page)
  await page.clock.setFixedTime(new Date('2026-11-18T02:30:00Z'))
  await page.goto('./')

  const hero = page.locator('.hero')
  const slider = hero.getByRole('slider', { name: '时段预览' })
  const followClock = hero.getByRole('button', { name: '跟随北京时间' })
  await expect(slider).toBeHidden()
  await hero.locator('summary').filter({ hasText: '星空设置' }).click()
  await expect(slider).toHaveAttribute('aria-valuetext', '10:30 · 上午')
  await expect(hero).toHaveAttribute('data-daypart', 'day')
  await slider.fill('1035')
  await expect(hero).toHaveAttribute('data-daypart', 'dusk')
  const grade = () => hero.locator('.hero-landscape .sky-day').evaluate(node => getComputedStyle(node).opacity)
  const earlyEvening = await grade()
  await slider.fill('1065')
  await expect(hero).toHaveAttribute('data-daypart', 'dusk')
  await expect.poll(grade).not.toBe(earlyEvening)
  await slider.fill('1320')
  await expect(slider).toHaveAttribute('aria-valuetext', '22:00 · 星夜')
  await expect(hero).toHaveAttribute('data-daypart', 'night')
  await expect(followClock).toHaveAttribute('aria-pressed', 'false')
  await followClock.click()
  await expect(followClock).toHaveAttribute('aria-pressed', 'true')
  await expect(hero).toHaveAttribute('data-daypart', 'day')

  const sky = hero.getByRole('region', { name: '可交互的星空动画' })
  const canvas = sky.locator('canvas[data-horizon-scene]')
  await expect(canvas).toBeVisible()
  await hero.getByRole('button', { name: '暂停星空动效' }).click()
  await expect(hero).toHaveAttribute('data-motion', 'paused')
  await expect(hero.getByRole('button', { name: '重置视角' })).toHaveCount(0)

  const frame = () => canvas.evaluate(node => (node as HTMLCanvasElement).toDataURL())
  const original = await frame()
  await sky.focus()
  await sky.press('ArrowRight')
  await expect.poll(frame).toBe(original)

  await sky.scrollIntoViewIfNeeded()
  const bounds = await sky.boundingBox()
  if (!bounds) throw new Error('The sky interaction region is outside of the browser layout')
  const x = bounds.x + bounds.width * .72
  const y = bounds.y + bounds.height * .30
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 72, y + 28, { steps: 6 })
  await page.mouse.up()
  await expect.poll(frame).toBe(original)

  const shape = hero.getByRole('button', { name: '聚成 CSA', exact: true })
  await expect(shape).toHaveAttribute('aria-pressed', 'false')
  await shape.click()
  await expect(shape).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(frame).not.toBe(original)
  await shape.click()
  await expect(shape).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(frame).toBe(original)
})

test('ice lanes travel at a fixed viewpoint and stop when the sky is paused', async ({ page }) => {
  await mockPublicHome(page)
  await page.clock.setFixedTime(new Date('2026-11-18T14:30:00Z'))
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('./')
  const sky = page.getByRole('region', { name: '可交互的星空动画' })
  const canvas = sky.locator('canvas[data-horizon-scene]')
  await expect(canvas).toBeVisible()
  const bounds = await canvas.boundingBox()
  if (!bounds) throw new Error('Sky canvas has no drawing area')
  const sampleRings = () => canvas.evaluate(element => {
    const node = element as HTMLCanvasElement
    const context = node.getContext('2d')!
    const { width, height } = node.getBoundingClientRect()
    const radius = Math.min(width * .083, height * .133, 111)
    const tilt = -.41
    const data = context.getImageData(0, 0, node.width, node.height).data
    const samples: number[] = []
    // Sample ice outside the globe, without including the moon or background stars.
    for (const lane of [1.65, 1.74, 1.84, 2.04, 2.11, 2.19]) {
      for (let i = 0; i < 72; i++) {
        const angle = i * Math.PI / 36
        const x = Math.cos(angle) * lane
        if (Math.abs(x) < 1.05) continue
        const y = Math.sin(angle) * lane * .29
        const screenX = width * .726 + radius * (x * Math.cos(tilt) - y * Math.sin(tilt))
        const screenY = height * .36 + radius * (x * Math.sin(tilt) + y * Math.cos(tilt))
        const index = 4 * (Math.round(screenY * node.height / height) * node.width + Math.round(screenX * node.width / width))
        samples.push(data[index])
      }
    }
    return samples
  })
  const start = await sampleRings()
  await expect.poll(async () => {
    const next = await sampleRings()
    return next.filter((value, i) => Math.abs(value - start[i]) > 9).length
  }, { intervals: [250, 450, 650] }).toBeGreaterThan(start.length * .08)
  await page.getByText('星空设置', { exact: true }).click()
  await page.getByRole('button', { name: '暂停星空动效' }).click()
  await expect(page.locator('.hero')).toHaveAttribute('data-motion', 'paused')
  const held = await sampleRings()
  await page.evaluate(() => new Promise<void>(resolve => {
    let ticks = 0
    function tick() { if (++ticks >= 8) resolve(); else requestAnimationFrame(tick) }
    requestAnimationFrame(tick)
  }))
  expect(await sampleRings()).toEqual(held)
})

test('mobile reduced-motion visitors can read the homepage and preview another time', async ({ page }) => {
  await mockPublicHome(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')

  const hero = page.locator('.hero')
  await expect(hero.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(hero).toHaveAttribute('data-motion', 'reduced')
  await hero.locator('summary').filter({ hasText: '星空设置' }).click()
  await expect(hero.getByRole('button', { name: /星空动效/ })).toHaveCount(0)
  const slider = hero.getByRole('slider', { name: '时段预览' })
  const landscape = hero.locator('.hero-landscape')
  const dawnOpacity = () => landscape.locator('.sky-day').evaluate(node => Number(getComputedStyle(node).opacity))
  await slider.fill('0')
  expect(await dawnOpacity()).toBeLessThan(.01)
  await slider.fill('300')
  const predawn = await dawnOpacity()
  expect(predawn).toBeGreaterThan(.1)
  expect(predawn).toBeLessThan(.9)
  await slider.fill('720')
  expect(await dawnOpacity()).toBe(1)
  await expect(hero).toHaveAttribute('data-daypart', 'day')
  await expect(page.getByRole('region', { name: '协会功能星图' }).getByRole('link', { name: '资源库' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)

  await page.setViewportSize({ width: 320, height: 740 })
  const rank = page.getByRole('region', { name: '贡献排行榜' })
  await expect(rank.getByRole('table')).toBeVisible()
  await expect(rank.getByRole('cell', { name: '98.5' })).toHaveCount(1)
  const table = rank.getByRole('region', { name: '贡献积分表格' })
  const scrollsInPlace = await table.evaluate(node => node.scrollWidth > node.clientWidth)
  expect(scrollsInPlace).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('one click pins the theme during navigation and reloading resumes the Beijing sky and theme', async ({ page }) => {
  await mockPublicHome(page)
  await page.clock.install({ time: new Date('2026-11-22T10:59:50Z') })
  await page.addInitScript(() => {
    // Returning visitors may still have preferences from the old release.
    localStorage.setItem('csa-theme', 'dark')
    localStorage.setItem('csa-sky-minute', '120')
  })
  await page.goto('./')
  const hero = page.locator('.hero')
  const clock = hero.locator('.sky-clock time')
  const lightButton = page.getByRole('button', { name: '切换到浅色模式' })
  const darkButton = page.getByRole('button', { name: '切换到深色模式' })
  await expect(hero).toHaveAttribute('data-color-mode', 'light')
  await expect(clock).toHaveText('18:59')
  await expect(page.locator('.header-actions select')).toHaveCount(0)
  await page.clock.fastForward(75_000)
  await expect(hero).toHaveAttribute('data-color-mode', 'dark')
  await lightButton.press('Enter')
  await hero.locator('summary').click()
  const slider = hero.getByRole('slider')
  await slider.fill('1320')
  const landscape = hero.locator('.hero-landscape')
  const sunlight = () => landscape.locator('.sky-day').evaluate(el => Number(getComputedStyle(el).opacity))
  await expect.poll(sunlight).toBe(0)
  await page.getByRole('link', { name: '关于', exact: true }).click()
  await expect(page).toHaveURL(/\/about$/)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('link', { name: '首页', exact: true }).click()
  await expect(hero).toHaveAttribute('data-color-mode', 'light')
  await expect(clock).toHaveText('22:00')
  await darkButton.click()
  await hero.locator('summary').click()
  await slider.fill('720')
  await expect(hero).toHaveAttribute('data-color-mode', 'dark')
  await expect.poll(sunlight).toBe(1)
  await page.clock.fastForward(3 * 60 * 60_000)
  await expect(clock).toHaveText('12:00')
  await hero.getByRole('button', { name: '跟随北京时间' }).click()
  await expect(clock).toHaveText('22:01')
  await lightButton.click()
  await slider.fill('540')
  await expect(clock).toHaveText('09:00')
  await page.reload()
  await expect(hero).toHaveAttribute('data-color-mode', 'dark')
  await expect(clock).toHaveText('22:01')
})

test('widescreen hero is edge to edge and its settings are keyboard accessible', async ({ page }) => {
  await mockPublicHome(page)
  await page.setViewportSize({ width: 2120, height: 1100 })
  await page.goto('./')
  const hero = page.locator('.hero')
  await expect(hero.getByRole('heading', { name: '计算机协会', exact: true })).toBeVisible()
  const faces = await page.evaluate(async () => {
    await document.fonts.ready
    return [...document.fonts].filter(face => face.status === 'loaded').map(face => [face.family.replace(/["']/g, ''), face.style])
  })
  expect(faces).toEqual(expect.arrayContaining([
    ['Noto Serif SC Heading', 'normal'], ['Instrument Serif', 'normal'], ['Instrument Serif', 'italic'],
  ]))
  const bounds = await hero.boundingBox()
  expect(bounds?.x).toBe(0)
  expect(bounds?.width).toBe(2120)
  const settings = hero.locator('summary').filter({ hasText: '星空设置' })
  await settings.focus()
  await settings.press('Enter')
  const slider = hero.getByRole('slider', { name: '时段预览' })
  await expect(slider).toBeVisible()
  await slider.focus()
  await slider.press('Escape')
  await expect(slider).toBeHidden()
  await expect(settings).toBeFocused()
})

function skyLight(canvas: ReturnType<Page['locator']>, x: number, y: number, radius: number) {
  return canvas.evaluate((node, { x, y, radius }) => {
    const surface = node as HTMLCanvasElement
    const { width, height } = surface.getBoundingClientRect()
    const sx = surface.width / width
    const sy = surface.height / height
    const pixels = surface.getContext('2d')!.getImageData(
      Math.round((x - radius) * sx), Math.round((y - radius) * sy),
      Math.round(radius * 2 * sx), Math.round(radius * 2 * sy),
    ).data
    let alpha = 0
    for (let i = 3; i < pixels.length; i += 4) alpha += pixels[i]
    return alpha / (sx * sy)
  }, { x, y, radius })
}

test('mouse sparks follow with a short delay and sky clicks flash at the original position', async ({ page }) => {
  await mockPublicHome(page)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1280, height: 800 })
  const midnight = new Date('2026-11-24T00:30:00+08:00')
  await page.clock.install({ time: midnight })
  await page.clock.pauseAt(new Date(midnight.getTime() + 1500))
  await page.goto('./')
  const sky = page.locator('.hero-sky')
  const canvas = page.locator('canvas[data-sky-feedback]')
  await expect(canvas).toBeVisible()
  await page.clock.runFor(132)
  const bounds = (await sky.boundingBox())!
  const left = bounds.width * .36
  const right = bounds.width * .60
  const y = bounds.y + bounds.height * .68
  const at = (x: number, radius = 28) => skyLight(canvas, x, y, radius)
  const baselineLeft = await at(left)
  const baselineRight = await at(right)
  await page.mouse.move(bounds.x + left, y)
  await page.clock.runFor(340)
  expect(await at(left)).toBeGreaterThan(baselineLeft + 1050)
  await page.mouse.move(bounds.x + right, y)
  await page.clock.runFor(32)
  expect(await at(right)).toBeLessThan(baselineRight + 450)
  await page.clock.runFor(365)
  expect(await at(right)).toBeGreaterThan(baselineRight + 1050)

  const beforeClick = await at(right, 7)
  await page.mouse.click(bounds.x + right, y)
  await page.clock.runFor(66)
  expect(await at(right, 7)).toBeGreaterThan(beforeClick + 2100)
  await page.mouse.move(bounds.x + left, y)
  await page.clock.runFor(264)
  expect(await at(right, 42)).toBeGreaterThan(baselineRight + 1350)
  await page.mouse.move(bounds.x + left, 20)
  await page.clock.runFor(1050)
  expect(await at(left)).toBeLessThan(baselineLeft + 450)
  expect(await at(right)).toBeLessThan(baselineRight + 450)

  // The pointer may travel during a press, without creating a click flash at release.
  const beforeSweep = await at(right, 7)
  await page.mouse.move(bounds.x + left, y)
  await page.mouse.down()
  await page.mouse.move(bounds.x + right, y, { steps: 6 })
  await page.mouse.up()
  await page.clock.runFor(66)
  expect(await at(right, 7)).toBeLessThan(beforeSweep + 1500)
})

test.describe('touch feedback', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test('a tap makes one burst and reduced motion suppresses it', async ({ page }) => {
    await mockPublicHome(page)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const dawn = new Date('2026-11-24T09:08:00+08:00')
    await page.clock.install({ time: dawn })
    await page.clock.pauseAt(new Date(dawn.getTime() + 1500))
    await page.goto('./')
    const hero = page.locator('.hero')
    const canvas = page.locator('canvas[data-sky-feedback]')
    await expect(canvas).toBeVisible()
    await page.clock.runFor(132)
    const bounds = (await hero.locator('.hero-sky').boundingBox())!
    const x = bounds.width * .74, y = bounds.y + bounds.height * .69
    const sample = () => skyLight(canvas, x, y, 13)
    const baseline = await sample()
    await page.touchscreen.tap(bounds.x + x, y)
    await page.clock.runFor(66)
    expect(await sample()).toBeGreaterThan(baseline + 1600)
    await page.clock.runFor(1050)
    expect(await sample()).toBeLessThan(baseline + 500)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(hero).toHaveAttribute('data-motion', 'reduced')
    const quiet = await sample()
    await page.touchscreen.tap(bounds.x + x, y)
    await page.clock.runFor(180)
    expect(await sample()).toBe(quiet)
  })
})

test('goals draw usable routes and selected links stay reachable with reduced motion', async ({ page }) => {
  await mockPublicHome(page)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('./')
  const map = page.getByRole('region', { name: '协会功能星图' })
  const goals = map.getByRole('group', { name: '按目标探索' })
  const active = map.locator('svg:visible .goal-path:visible')
  await goals.getByRole('button', { name: '全部' }).focus()
  for (const [goal, count] of [['学习', 2], ['参赛', 2], ['主页', 1]] as const) {
    await page.keyboard.press('ArrowRight')
    const button = goals.getByRole('button', { name: goal })
    await expect(button).toBeFocused()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(map.locator('.suggested')).toHaveCount(count)
    await expect(active).toHaveCount(1)
    expect(await active.evaluate(el => (el as SVGPathElement).getTotalLength())).toBeGreaterThan(30)
  }
  await page.setViewportSize({ width: 320, height: 740 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await goals.getByRole('button', { name: '参赛' }).click()
  await expect(active).toHaveCSS('animation-name', 'none')
  await expect(map.getByRole('link')).toHaveCount(5)
  await page.keyboard.press('Home')
  await expect(active).toHaveCount(0)
})

test('carousel waits for the viewport and preserves arrow-key focus across linked and plain slides', async ({ page }) => {
  await mockPublicHome(page)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.clock.install({ time: new Date('2026-11-22T12:00:00+08:00') })
  await page.goto('./')
  const deck = page.locator('.carousel')
  const frame = deck.locator('.carousel-frame')
  const heading = deck.getByRole('heading')
  await expect(deck).toHaveAttribute('data-playing', 'false')
  await page.clock.fastForward(8000)
  await expect(heading).toHaveText('演示活动一')
  await deck.scrollIntoViewIfNeeded()
  await expect(deck).toHaveAttribute('data-playing', 'true')
  await page.clock.fastForward(7000)
  await expect(heading).toHaveText('演示活动二')
  await frame.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(heading).toHaveText('演示活动一')
  await expect(frame).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(heading).toHaveText('演示活动二')
  await expect(frame).toBeFocused()
  await expect(deck.locator('.carousel-art:not([inert])')).toHaveCount(1)
  await page.clock.fastForward(8000)
  await expect(heading).toHaveText('演示活动二')
})

test.describe('mobile activity covers', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('horizontal swipes change slides, vertical swipes keep scrolling, taps follow the cover link', async ({ page }) => {
    await mockPublicHome(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./')
    const deck = page.locator('.carousel')
    const frame = deck.locator('.carousel-frame')
    const heading = deck.getByRole('heading')
    const client = await page.context().newCDPSession(page)
    const swipe = async (dx: number, dy: number) => {
      await frame.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const bounds = (await frame.boundingBox())!
      for (let i = 0; i <= 8; i++) {
        await client.send('Input.dispatchTouchEvent', {
          type: i === 0 ? 'touchStart' : 'touchMove',
          touchPoints: [{ x: bounds.x + bounds.width / 2 + dx * (i / 8 - .5), y: bounds.y + bounds.height / 2 + dy * (i / 8 - .5) }],
        })
      }
      // Release a stationary finger after vertical movement. A fling consumes
      // the next native tap to stop momentum before a click can be delivered.
      if (Math.abs(dy) > Math.abs(dx)) await page.waitForTimeout(180)
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    await expect(heading).toHaveText('演示活动一')
    await swipe(-155, 5)
    await expect(heading).toHaveText('演示活动二')
    await swipe(160, 0)
    await expect(heading).toHaveText('演示活动一')
    const y = await page.evaluate(() => scrollY)
    await swipe(-4, -115)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y + 40)
    await expect(heading).toHaveText('演示活动一')
    await client.detach()
    await frame.tap()
    await expect(page).toHaveURL(/\/about$/)
  })

  test('dismissing a mobile activity restores the selected card and list position', async ({ page }) => {
    const fixture = await mockPublicHome(page)
    const program = Array.from({ length: 8 }, (_, i) => ({
      id: i + 1, title: '公开训练 ' + (i + 1), startTime: '2036-12-18T12:00:00+08:00',
      content: '<p>结对训练</p>', coverImg: '/files/home-design-fixture.svg',
    }))
    await page.route('**/api/public/competitions/program', route =>
      route.fulfill({ json: { code: 200, data: program } }))
    await page.route('**/api/public/competitions/*/registration', route =>
      route.fulfill({ json: { code: 200, data: { phase: 'OPEN', registered: false, capacity: null, registeredCount: 0 } } }))
    await page.goto('./competitions')
    const card = page.getByRole('article').last()
    const trigger = card.getByRole('button')
    await trigger.scrollIntoViewIfNeeded()
    const position = await page.evaluate(() => window.scrollY)
    expect(position).toBeGreaterThan(800)
    await trigger.tap()
    const sheet = page.getByRole('dialog')
    await expect(sheet).toBeVisible()
    const header = sheet.locator('.dialog-header')
    await header.scrollIntoViewIfNeeded()
    const bounds = (await header.boundingBox())!
    const client = await page.context().newCDPSession(page)
    for (let i = 0; i <= 8; i++) {
      await client.send('Input.dispatchTouchEvent', {
        type: i === 0 ? 'touchStart' : 'touchMove',
        touchPoints: [{ x: bounds.x + 60, y: bounds.y + 24 + 17 * i }],
      })
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await client.detach()
    await expect(sheet).toHaveCount(0)
    await expect(trigger).toBeFocused()
    await expect(trigger).toBeInViewport()
    expect(Math.abs(await page.evaluate(() => window.scrollY) - position)).toBeLessThan(2)
    expect(fixture.unexpected).toEqual([])
  })
})

test('a preset cover falls back and recovers on its next turn', async ({ page }) => {
  await mockPublicHome(page)
  await page.route('**/api/public/carousel/list',route=>route.fulfill({json:{code:200,data:[
    {id:1,title:'示例展览',imgUrl:'/brand/events/project-showcase.webp',targetUrl:null},
    {id:2,title:'开发讲座',imgUrl:'/brand/events/api-workshop.webp',targetUrl:null}
  ]}}))
  let failures=0
  await page.route('**/assets/plates/project-showcase-*.webp',route=>{
    if(++failures<=2)return route.abort()
    return route.continue()
  })
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('./')
  const deck=page.locator('.carousel')
  await deck.scrollIntoViewIfNeeded()
  const art=deck.locator('.carousel-art[aria-hidden=false] canvas')
  await expect(art).toHaveAttribute('data-fallback','brand/csa-compute-bridge')
  await deck.getByRole('button',{name:'下一张轮播图'}).click()
  await expect(art).toHaveAttribute('data-drawn','api-workshop')
  await deck.getByRole('button',{name:'上一张轮播图'}).click()
  await expect(art).toHaveAttribute('data-drawn','project-showcase')
  await expect(art).not.toHaveAttribute('data-fallback',/.+/)
  expect(failures).toBeGreaterThanOrEqual(3)
})

test('a failed day plate recovers when moving the clock within daytime', async ({page})=>{
  await mockPublicHome(page)
  await page.clock.setFixedTime(new Date('2026-12-27T22:00:00+08:00'))
  await page.emulateMedia({reducedMotion:'reduce'})
  let attempts=0
  await page.route('**/assets/plates/csa-sunrise-light-*.webp',route=>{
    if(++attempts<=2)return route.abort()
    return route.continue()
  })
  await page.goto('./')
  const slider=page.locator('#home-hero-time')
  const set=(n:number)=>slider.evaluate((input,value)=>{
    ;(input as HTMLInputElement).value=String(value)
    input.dispatchEvent(new Event('input',{bubbles:true}))
  },n)
  await set(780)
  const sunrise=page.locator('.hero canvas.sunrise')
  await expect(sunrise).toHaveAttribute('data-missing','true')
  await set(790)
  await expect(sunrise).toHaveAttribute('data-drawn','home-day')
  await expect(sunrise).not.toHaveAttribute('data-missing','true')
  expect(attempts).toBe(3)
})
