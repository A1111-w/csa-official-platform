import { expect, test, type Page } from '@playwright/test'

async function fillRegistration(page: Page) {
  await page.route('**/api/sys/user/info', route => route.fulfill({
    json: { code: 401, message: '请登录' },
  }))
  await page.route('**/api/public/privacy', route => route.fulfill({
    json: { code: 200, data: { policyVersion: 'welcome-test', collectedFields: [], purposes: {}, retention: {}, userRights: [] } },
  }))
  await page.goto('register')
  await page.locator('[name="username"]').fill('new_member')
  await page.locator('[name="password"]').fill('sample123')
  await page.locator('[name="confirmPassword"]').fill('sample123')
  await page.locator('[name="email"]').fill('new.member@example.invalid')
  await page.locator('[name="code"]').fill('123456')
  await page.locator('[name="privacyConsent"]').check()
}

test('confirmed registration welcomes the new member and continues to login', async ({ page }) => {
  let requests = 0
  await page.route('**/api/auth/register', route => {
    requests++
    return route.fulfill({ json: { code: 200, data: '注册成功' } })
  })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await fillRegistration(page)
  await page.getByRole('button', { name: '立即注册' }).click()
  const scene = page.locator('[data-auth-mode="welcome"]')
  await expect(scene.getByRole('heading', { name: '欢迎加入 CSA' })).toBeFocused()
  await expect(scene.locator('.auth-character')).toHaveCount(4)
  await expect(scene.locator('.auth-character').first()).toHaveCSS('animation-name', /arrival-hop/)
  await expect(scene.getByRole('link', { name: '前往登录' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '登录你的账号' })).toBeVisible({ timeout: 7000 })
  expect(requests).toBe(1)
})

test('mobile registration keeps code delivery and errors distinct from a static reduced-motion welcome', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/auth/send-code*', route => route.fulfill({ json: { code: 200, data: '已发送' } }))
  let attempts = 0
  await page.route('**/api/auth/register', route => {
    attempts++
    return route.fulfill({ json: attempts === 1
      ? { code: 400, message: '验证码已过期' }
      : { code: 200, data: '注册成功' },
    })
  })
  await fillRegistration(page)
  const scene = page.locator('[data-auth-mode="welcome"]')
  await page.getByRole('button', { name: '发送验证码' }).click()
  await expect(page.locator('.auth-card [role="status"]')).toContainText('验证码已发送')
  await expect(scene).toHaveCount(0)
  await page.getByRole('button', { name: '立即注册' }).click()
  await expect(page.locator('.auth-card [role="alert"]')).toContainText('验证码已过期')
  await expect(scene).toHaveCount(0)
  await page.locator('[name="code"]').fill('654321')
  await page.getByRole('button', { name: '立即注册' }).click()
  await expect(scene.getByRole('heading', { name: '欢迎加入 CSA' })).toBeInViewport()
  await expect(scene.locator('.auth-character').first()).toHaveCSS('animation-name', 'none')
  await expect(scene.locator('.arrival-orbit i').first()).toHaveCSS('animation-name', 'none')
  await scene.getByRole('link', { name: '前往登录' }).click()
  await expect(page.getByRole('heading', { name: '登录你的账号' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: '登录你的账号' })).toBeVisible()
  await expect(scene).toHaveCount(0)
})
