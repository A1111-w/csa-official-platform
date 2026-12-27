import { expect, test, type Page } from '@playwright/test'

async function expectClearIllustration(page: Page) {
  const scene = page.locator('.auth-scene')
  const copy = (await scene.locator('.auth-copy').boundingBox())!
  const figures = await scene.locator('.auth-stage .auth-character').evaluateAll(nodes => nodes.map(node => {
    const { top, left, right } = node.getBoundingClientRect()
    return { top, left, right }
  }))
  expect(figures).toHaveLength(4)
  const screen = page.viewportSize()!
  for (const figure of figures) {
    expect(figure.top - (copy.y + copy.height)).toBeGreaterThanOrEqual(12)
    expect(figure.left).toBeGreaterThanOrEqual(0)
    expect(figure.right).toBeLessThanOrEqual(screen.width)
  }
}

for (const width of [1436, 390, 320]) {
  test(`login copy and characters keep separate space at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width > 720 ? 716 : 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const time = width === 390 ? '11:40' : '23:40'
    await page.clock.setFixedTime(new Date('2026-11-24T' + time + ':00+08:00'))
    await page.route('**/api/**', route => route.fulfill({ json: { code: 401, message: 'fixture' } }))
    await page.goto('./login')
    await expect(page.getByRole('heading', { name: '登录你的账号' })).toBeVisible()
    await expect(page.locator('form').getByRole('combobox')).toHaveCount(0)
    await expectClearIllustration(page)

    await page.locator('input[name="username"]').focus()
    await expectClearIllustration(page)
    const password = page.getByLabel('密码', { exact: true })
    await password.fill('fixture12345')
    await password.focus()
    await expectClearIllustration(page)
    const show = page.getByRole('button', { name: '显示密码', exact: true })
    await expect(show).toHaveAttribute('aria-controls', 'auth-password')
    await expect(show).toHaveText('')
    const inputBox = (await password.boundingBox())!
    const iconBox = (await show.boundingBox())!
    expect(iconBox.x).toBeGreaterThan(inputBox.x)
    expect(iconBox.x + iconBox.width).toBeLessThanOrEqual(inputBox.x + inputBox.width)
    expect(iconBox.width).toBeGreaterThanOrEqual(44)
    await show.click()
    await expect(password).toBeFocused()
    await expect(password).toHaveAttribute('type', 'text')
    await expect(password).toHaveValue('fixture12345')
    await expectClearIllustration(page)
    const hide = page.getByRole('button', { name: '隐藏密码', exact: true })
    await hide.press('Space')
    await expect(password).toHaveAttribute('type', 'password')
    await expect(password).toHaveValue('fixture12345')
    await expect(page.getByRole('button', { name: '立即登录' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}
