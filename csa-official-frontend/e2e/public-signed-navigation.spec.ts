import { expect, test } from '@playwright/test'
import { fixtures } from './route-fixtures'

const member = { id: 7, username: 'member', realName: '阿林', roleLevel: 1 }
const labels = ['首页', '关于', '竞赛', '资源', '贡献者', '成员主页']
test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

test('从工作台返回官网后，手机与横屏平板直接显示六个可点的栏目', async ({ page }) => {
  const calls = await fixtures(page, { '/api/sys/user/info': member })
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/dashboard')
  await page.locator('.desk-brand').tap()
  await expect(page.locator('.hero h1')).toBeVisible()
  const nav = page.getByRole('navigation', { name: '主导航' })
  await expect(nav.getByRole('link')).toHaveText(labels)
  await expect(page.locator('.mobile-nav-toggle, dialog[open], [aria-modal=true]')).toHaveCount(0)
  for (const width of [280, 320, 360, 390, 430, 540, 659, 660, 720, 721, 760, 761, 768, 820, 930, 941]) {
    await page.setViewportSize({ width, height: width >= 660 ? 390 : 844 })
    await expect(nav).toBeVisible()
    const layout = await page.locator('.atlas-header').evaluate(header => {
      const bounds = header.getBoundingClientRect()
      const links = Array.from(header.querySelectorAll('#site-nav a'))
      const actions = Array.from(header.querySelectorAll('.header-actions :is(a, button, summary)'))
      const outside = [...links, ...actions].filter(el => {
        const b = el.getBoundingClientRect()
        const center = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)
        return b.width < 25 || b.height < 34 || b.left < 0 || b.right > innerWidth ||
          b.top < bounds.top - 1 || b.bottom > bounds.bottom + 1 || !el.contains(center)
      })
      return {
        outside: outside.map(el => el.textContent),
        rows: new Set(links.map(link => Math.round(link.getBoundingClientRect().top))).size,
        headerHeight: bounds.height,
      }
    })
    expect(layout.outside, width + 'px navigation').toEqual([])
    expect(layout.rows, width + 'px link rows').toBe(1)
    expect(layout.headerHeight).toBeLessThanOrEqual(width < 660 ? 96 : 70)
  }
  const planet = page.locator('.hero-planets')
  await expect.poll(() => planet.evaluate((canvas: HTMLCanvasElement) => (
    canvas.width === canvas.clientWidth && canvas.height === canvas.clientHeight
  ))).toBe(true)
  expect(errors).toEqual([])
  expect(calls).toEqual([])
})

test('窄屏动效设置不盖住导航，轻点文字可切换选项，点外部收起', async ({ page }) => {
  await fixtures(page, { '/api/sys/user/info': member })
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  await expect(page.locator('.member-header')).toBeVisible()
  const settings = page.locator('.pointer-settings')
  const panel = settings.locator('.pointer-settings-panel')
  await settings.locator('summary').tap()
  await expect(panel).toBeVisible()
  const nav = (await page.locator('#site-nav').boundingBox())!
  expect((await panel.boundingBox())!.y).toBeGreaterThanOrEqual(nav.y + nav.height)
  const burst = settings.getByRole('checkbox', { name: '点击特效' })
  const previous = await burst.isChecked()
  await panel.getByText('点击特效').tap()
  await expect(burst).toBeChecked({ checked: !previous })
  await expect(panel).toBeVisible()
  await page.touchscreen.tap(24, 240)
  await expect(panel).toBeHidden()
})

test('登录后的栏目、主题、工作台和退出可以连续操作，退出后恢复访客导航', async ({ page }) => {
  const calls = await fixtures(page, { '/api/sys/user/info': member, '/api/auth/csrf': { csrfToken: 'ui-test-csrf' } })
  let signedIn = true
  await page.route('**/api/auth/logout', route => {
    signedIn = false
    return route.fulfill({ json: { code: 200 } })
  })
  await page.route('**/api/sys/user/info', route => signedIn ? route.fallback() : route.fulfill({ status: 401, json: { code: 401 } }))
  await page.goto('/')
  const header = page.locator('.atlas-header')
  const nav = page.getByRole('navigation', { name: '主导航' })
  const theme = await page.locator('html').getAttribute('data-theme')
  await expect(header.getByRole('link', { name: '工作台', exact: true })).toBeVisible()
  await header.locator('.theme-toggle').tap()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', theme || '')
  for (const [index, path] of ['/about', '/competitions', '/resources', '/contributors', '/members', '/'].entries()) {
    const link = nav.getByRole('link', { name: labels[(index + 1) % labels.length]!, exact: true })
    await link.tap()
    await expect(page).toHaveURL(url => url.pathname === path)
    await expect(link).toHaveAttribute('aria-current', 'page')
    await expect(nav.getByRole('link')).toHaveCount(6)
    await expect(page.locator('dialog[open], [aria-modal=true]')).toHaveCount(0)
  }
  await header.getByRole('link', { name: '工作台', exact: true }).tap()
  await expect(page.getByRole('navigation', { name: '工作台快捷导航' })).toBeVisible()
  await page.locator('.desk-brand').tap()
  await header.getByRole('button', { name: '退出', exact: true }).tap()
  await expect(page).toHaveURL(/\/login$/)
  for (const width of [390, 320, 280]) {
    await page.setViewportSize({ width, height: 640 })
    await expect(header).toHaveCSS('height', '60px')
    await expect(nav).toBeHidden()
  }
  const toggle = header.getByRole('button', { name: '导航', exact: true })
  await toggle.tap()
  await expect(nav).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
  await expect(nav).toBeHidden()
  expect(calls).toEqual([])
})
