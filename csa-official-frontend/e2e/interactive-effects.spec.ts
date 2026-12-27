import { expect, test, type Page } from '@playwright/test'

type DrawnFrame = { points: string[]; rings: number; segments: number }
type FeedbackWindow = Window & { drawnFeedback?: DrawnFrame }
const night = new Date('2026-11-24T23:40:00+08:00')
const headerSettings = (page: Page) => page.locator('.pointer-settings > summary')
const overlay = (page: Page) => page.locator('canvas[data-sky-feedback]')

async function traceFeedback(page: Page, freeze = false) {
  if (freeze) {
    await page.clock.install({ time: night })
    await page.clock.pauseAt(new Date(night.getTime() + 1000))
  } else await page.clock.setFixedTime(night)
  await page.route('**/api/**', route => {
    const path = new URL(route.request().url()).pathname
    if (path.endsWith('/sys/user/info')) {
      return route.fulfill({ status: 401, json: { code: 401, message: 'fixture' } })
    }
    const data = path.endsWith('/public/about') ? '<p>协会简介</p>'
      : path.endsWith('/public/competitions') ? { records: [], total: 0 } : []
    return route.fulfill({ json: { code: 200, data } })
  })
  await page.addInitScript(() => {
    const scope = window as FeedbackWindow
    const isFeedback = (context: CanvasRenderingContext2D) => context.canvas.hasAttribute('data-sky-feedback')
    const proto = CanvasRenderingContext2D.prototype
    const { clearRect, arc, lineTo } = proto
    proto.clearRect = function (x, y, w, h) {
      clearRect.call(this, x, y, w, h)
      if (isFeedback(this)) scope.drawnFeedback = { points: [], rings: 0, segments: 0 }
    }
    proto.arc = function (x, y, radius, start, end, endCounterclockwise) {
      arc.call(this, x, y, radius, start, end, endCounterclockwise)
      const frame = scope.drawnFeedback
      if (!isFeedback(this) || !frame) return
      if (radius > 5) frame.rings += 1
      else {
        const key = JSON.stringify([x, y])
        if (!frame.points.includes(key)) frame.points.push(key)
      }
    }
    proto.lineTo = function (x, y) {
      lineTo.call(this, x, y)
      if (isFeedback(this) && scope.drawnFeedback) scope.drawnFeedback.segments += 1
    }
  })
}

function drawn(page: Page) {
  return page.evaluate(() => (window as FeedbackWindow).drawnFeedback ?? { points: [], rings: 0, segments: 0 })
}

test('the seven rays share a viewport canvas and two persistent settings across public pages', async ({ page }) => {
  await traceFeedback(page)
  await page.goto('./')
  await expect(overlay(page)).toHaveCount(1)
  await page.mouse.move(960, 200)
  await expect.poll(async () => (await drawn(page)).points.length).toBe(7)
  await page.mouse.move(1110, 310, { steps: 4 })
  await page.mouse.move(970, 420, { steps: 4 })
  await expect.poll(async () => (await drawn(page)).segments).toBeGreaterThan(10)

  const skyOptions = page.locator('.sky-settings')
  await skyOptions.locator('summary').click()
  await skyOptions.getByRole('checkbox', { name: '鼠标跟随' }).uncheck()
  await skyOptions.getByRole('checkbox', { name: '鼠标跟随' }).press('Escape')
  await headerSettings(page).click()
  const follow = page.locator('.pointer-settings').getByRole('checkbox', { name: '鼠标跟随' })
  const burst = page.locator('.pointer-settings').getByRole('checkbox', { name: '点击特效' })
  await expect(follow).not.toBeChecked()
  await expect(burst).toBeChecked()
  await burst.press('Escape')
  await expect(headerSettings(page)).toBeFocused()

  const nav = page.getByRole('navigation', { name: '主导航' })
  for (const [caption, path] of [['关于', 'about'], ['竞赛', 'competitions'], ['资源', 'resources'], ['贡献者', 'contributors']]) {
    await nav.getByRole('link', { name: caption, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/${path}$`))
    await expect(overlay(page)).toHaveCount(1)
    await headerSettings(page).click()
    await expect(follow).not.toBeChecked()
    await expect(burst).toBeChecked()
    await burst.press('Escape')
  }
  await page.mouse.move(960, 170)
  expect((await drawn(page)).points).toHaveLength(0)
  await page.mouse.click(960, 170)
  await expect.poll(async () => (await drawn(page)).rings).toBeGreaterThan(0)

  await headerSettings(page).click()
  await burst.uncheck()
  await page.reload()
  await headerSettings(page).click()
  await expect(follow).not.toBeChecked()
  await expect(burst).not.toBeChecked()
  await follow.check()
  await follow.press('Escape')
  await page.mouse.move(920, 185)
  await expect.poll(async () => (await drawn(page)).points.length).toBe(7)
  await page.mouse.click(940, 185)
  await expect.poll(async () => (await drawn(page)).rings).toBe(0)
  await page.goto('./forbidden')
  await expect(overlay(page)).toHaveCount(0)
})

test('login figures lean and stretch at different rates and settle in the password pose', async ({ page }) => {
  await traceFeedback(page)
  await page.goto('./login')
  const characters = page.locator('.auth-scene-login .auth-character')
  await expect(characters).toHaveCount(4)
  const pose = () => characters.evaluateAll(nodes => nodes.map(node => {
    const style = (node as HTMLElement).style
    return { tilt: parseFloat(style.rotate), height: Number(style.scale.split(' ')[1]) }
  }))
  await page.mouse.move(1080, 115)
  await expect.poll(async () => (await pose()).every(body => body.tilt > 2 && body.height > 1)).toBe(true)
  const upper = await pose()
  expect(new Set(upper.map(body => body.tilt)).size).toBe(4)
  await page.mouse.move(100, 655, { steps: 4 })
  await expect.poll(async () => (await pose()).every(body => body.tilt < -1 && body.height < 1)).toBe(true)
  await page.getByLabel('密码', { exact: true }).focus()
  await expect.poll(async () => (await pose()).map(body => body.tilt)).toEqual([0, 0, 0, 0])
  await expect(page.locator('.auth-character-purple')).toHaveAttribute('style', /skewX\(-14deg\)/)

  await page.locator('.auth-copy').click()
  await headerSettings(page).click()
  await page.locator('.pointer-settings').getByRole('checkbox', { name: '鼠标跟随' }).uncheck()
  await page.keyboard.press('Escape')
  await page.mouse.move(1080, 120)
  expect((await pose()).map(body => body.tilt)).toEqual([0, 0, 0, 0])
})

test('homepage pause, keyboard activation and the system motion preference work with the shared effect', async ({ page }) => {
  await traceFeedback(page, true)
  await page.goto('./')
  const settings = page.locator('.sky-settings')
  await settings.locator('summary').click()
  await settings.getByRole('button', { name: '暂停星空动效' }).click()
  const sky = page.locator('.hero-sky')
  await sky.press('Enter')
  await page.clock.runFor(70)
  expect((await drawn(page)).rings).toBe(0)
  await settings.getByRole('button', { name: '播放星空动效' }).click()
  await sky.press('Enter')
  await page.clock.runFor(70)
  await expect.poll(async () => (await drawn(page)).rings).toBeGreaterThan(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.hero')).toHaveAttribute('data-motion', 'reduced')
  await page.mouse.click(940, 180)
  await page.clock.runFor(70)
  expect((await drawn(page)).rings).toBe(0)
  await page.mouse.move(980, 215)
  expect((await drawn(page)).points).toHaveLength(0)
})

test.describe('mobile feedback', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 740 } })

  test('blank areas respond to taps and the shared settings fit a narrow screen', async ({ page }) => {
    await traceFeedback(page)
    await page.goto('./competitions')
    await expect(page.locator('main h1').first()).toBeVisible()
    await expect(overlay(page)).toBeVisible()
    await page.touchscreen.tap(285, 190)
    await expect.poll(async () => (await drawn(page)).rings).toBeGreaterThan(0)
    await headerSettings(page).tap()
    const options = page.locator('.pointer-settings-panel')
    await expect(options).toBeVisible()
    const bounds = (await options.boundingBox())!
    expect(bounds.x).toBeGreaterThanOrEqual(0)
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(320)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await options.getByRole('checkbox', { name: '点击特效' }).uncheck()
    await page.touchscreen.tap(285, 220)
    await expect.poll(async () => (await drawn(page)).rings).toBe(0)
  })

  test('a sky tap does not tint the panorama and reduced motion cancels the current shield flash', async ({ page }) => {
    await traceFeedback(page)
    await page.route('**/api/public/privacy', route => route.fulfill({ json: { code: 200, data: {
      policyVersion: 'test', collectedFields: [], purposes: {}, retention: {}, userRights: [],
      contactEmail: 'test@example.invalid',
    } } }))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const cue = page.locator('[data-sky-cue]')
    for (const path of ['competitions', 'contributors', 'resources', 'about', 'privacy']) {
      await page.goto('./' + path)
      await expect(cue).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)')
    }
    await cue.tap()
    const shield = page.locator('.heading-art canvas')
    // Freeze the flash so a normal end after 700ms cannot pass this assertion.
    const started = await shield.evaluate(el => {
      const animations = el.getAnimations()
      animations.forEach(animation => animation.pause())
      return animations.length
    })
    expect(started).toBe(1)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(cue).toBeHidden()
    await expect.poll(() => shield.evaluate(el => el.getAnimations().length)).toBe(0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await cue.press('Enter')
    await expect(cue).toBeFocused()
    await expect.poll(async () => (await drawn(page)).rings).toBeGreaterThan(0)
  })
})
