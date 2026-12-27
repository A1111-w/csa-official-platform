import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/**', route => {
    const path = new URL(route.request().url()).pathname
    if (path.endsWith('/public/privacy')) {
      return route.fulfill({ json: { code: 200, data: { policyVersion: 'fixture', collectedFields: [], purposes: {}, retention: {}, userRights: [] } } })
    }
    if (path.endsWith('/auth/forgot-password')) return route.fulfill({ json: { code: 200, data: 'ok' } })
    return route.fulfill({ json: { code: 401, message: '请登录' } })
  })
})

test('characters respond to each step and close their eyes until both secrets are hidden', async ({ page }) => {
  await page.goto('./register')
  const scene = page.locator('.auth-scene')
  const field = (name: string) => page.locator(`input[name="${name}"]`)
  await field('username').focus()
  await expect(scene).toHaveAttribute('data-mood', 'username')
  await field('username').press('Enter')
  await expect(field('email')).toBeFocused()
  await expect(scene).toHaveAttribute('data-mood', 'email')
  await field('email').press('Enter')
  await expect(field('code')).toBeFocused()
  await expect(scene).toHaveAttribute('data-mood', 'code')
  await field('code').press('Enter')
  await expect(scene).toHaveAttribute('data-mood', 'password')
  await field('password').press('Enter')
  await expect(field('confirmPassword')).toBeFocused()
  const show = page.locator('[aria-controls="auth-password"]')
  const confirm = page.locator('[aria-controls="auth-confirm"]')
  await show.click()
  await confirm.click()
  await show.click()
  await expect(scene).toHaveAttribute('data-mood', 'peek')
  await expect(scene.locator('.auth-lid')).toHaveCount(8)
  const openEyes = () => scene.locator('.auth-eyeball, .auth-bare-pupil').evaluateAll(eyes =>
    eyes.filter(eye => getComputedStyle(eye).opacity === '1').length,
  )
  await expect.poll(openEyes).toBe(0)
  await confirm.click()
  await expect.poll(openEyes).toBe(8)
  await expect(field('confirmPassword')).toBeFocused()
  await page.locator('.auth-submit').click()
  await expect(scene).toHaveAttribute('data-mood', 'error')
  await expect(field('username')).toBeFocused()
})

test('recovery retains the mailbox only for the current in-memory handoff', async ({ page }) => {
  const address = 'member@example.invalid'
  await page.goto('./forgot-password?redirect=%2Fdashboard%2Fprofile')
  await page.locator('[name="email"]').fill(address)
  await page.locator('.auth-submit').click()
  await expect(page.locator('.auth-scene')).toHaveAttribute('data-mood', 'success')
  await page.getByRole('link', { name: '已收到验证码，重置密码' }).click()
  await expect(page.locator('#auth-code')).toBeVisible()
  await expect(page.locator('[name="email"]')).toHaveValue(address)
  expect(new URL(page.url()).searchParams.get('redirect')).toBe('/dashboard/profile')
  expect(decodeURIComponent(page.url())).not.toContain(address)
  expect(await page.evaluate(() => JSON.stringify([history.state, localStorage, sessionStorage]))).not.toContain(address)
  await page.getByRole('link', { name: '重新发送验证码' }).click()
  await expect(page.locator('.mail-help')).toBeVisible()
  await expect(page.locator('[name="email"]')).toHaveValue(address)
  await page.reload()
  await expect(page.locator('[name="email"]')).toHaveValue('')
})

test.describe('touch and small viewports', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('a tap attracts the gaze briefly and reduced motion stops it', async ({ page }) => {
    await page.goto('./login')
    const scene = page.locator('.auth-scene')
    const stage = scene.locator('.auth-stage')
    const actors = scene.locator('.auth-character')
    await expect(stage).toBeVisible()
    const box = (await stage.boundingBox())!
    const tap = () => page.touchscreen.tap(box.x + box.width * .88, box.y + box.height * .31)
    const isResting = () => actors.evaluateAll(nodes => nodes.every(node => parseFloat((node as HTMLElement).style.rotate) === 0))
    await tap()
    await expect(scene).toHaveClass(/auth-scene-greeting/)
    await expect.poll(isResting).toBe(false)
    await expect.poll(isResting).toBe(true)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(scene).toHaveAttribute('data-paused', 'true')
    await tap()
    await expect(scene).not.toHaveClass(/auth-scene-greeting/)
    await expect(scene.locator('.auth-lid').first()).toHaveCSS('animation-name', 'none')
    expect(await isResting()).toBe(true)
  })

  for (const path of ['login', 'register', 'forgot-password', 'reset-password']) {
    test(`${path} keeps the active field above the simulated keyboard`, async ({ page }) => {
      await page.goto('./' + path)
      const field = page.locator('form input').first()
      await field.tap()
      await page.setViewportSize({ width: 390, height: 444 })
      await expect(field).toBeFocused()
      await expect.poll(() => field.evaluate(input => {
        const { top, bottom } = input.getBoundingClientRect()
        return top >= 90 && bottom < innerHeight - 36 && document.documentElement.scrollWidth <= innerWidth
      })).toBe(true)
    })
  }
})
