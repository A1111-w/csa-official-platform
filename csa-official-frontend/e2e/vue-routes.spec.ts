import { expect, test } from '@playwright/test'
import { fixtures } from './route-fixtures'

test('all migrated routes render without JavaScript errors or unhandled API requests', async ({ page }) => {
  // This case navigates 28 documents and waits for network-idle on each.
  test.setTimeout(120_000)
  const unexpected = await fixtures(page)
  const unexpectedArt: string[] = []
  page.on('request', req=>{
    const path=new URL(req.url()).pathname
    if (path.includes('/material/') || (/^\/(?:csa\/)?(?:assets|brand)\/.*\.(?:webp|png|avif|jpg|jpeg|gif)$/i.test(path)
        && !/^\/(?:csa\/)?assets\/plates\/[\w-]+-[a-f0-9]{12}\.webp$/.test(path))) unexpectedArt.push(path)
  })
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  const publicMotifs: Record<string, string> = {
    '/about': 'circuit', '/contributors': 'network', '/privacy': 'shield',
    '/resources': 'layers', '/competitions': 'meteors',
  }
  const paths = ['/', '/about', '/contributors', '/members', '/members/wang-yuwei', '/members/studio', '/privacy', '/resources', '/competitions', '/login', '/register', '/forgot-password', '/reset-password', '/dashboard', '/dashboard/profile', '/dashboard/resources', '/dashboard/ai', '/dashboard/resume', '/dashboard/resume-reviews', '/dashboard/collaborations', '/dashboard/competitions', '/dashboard/vote', '/dashboard/departments', '/dashboard/audit', '/dashboard/contributions', '/dashboard/member-export', '/dashboard/carousels', '/dashboard/settings']
  for (const path of paths) {
    await page.goto('.'+path)
    const base=new URL(test.info().project.use.baseURL!)
    expect(new URL(page.url()).pathname).toBe(new URL('.'+path,base).pathname)
    await expect(page.locator('main h1').first()).toBeVisible()
    if (publicMotifs[path]) await expect(page.locator('main [data-motif]')).toHaveAttribute('data-motif', publicMotifs[path])
    await page.waitForLoadState('networkidle')
    await expect(page.locator('main [role="alert"]')).toHaveCount(0)
    expect(errors, path).toEqual([])
    expect(unexpected, path).toEqual([])
    expect(unexpectedArt, path).toEqual([])
  }
})

test('public and AI layouts remain usable at mobile widths and in the dark theme', async ({ page }) => {
  await fixtures(page)
  await page.clock.setFixedTime(new Date('2026-11-22T00:00:00+08:00'))
  await page.goto('./')
  await expect(page.locator('.hero h1')).toBeVisible()
  await page.screenshot({ path: test.info().outputPath('vue-home-desktop.png'), fullPage: true, animations: 'disabled' })
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.getByRole('button', { name: '导航', exact: true })).toHaveCount(0)
  await expect(page.locator('#site-nav')).toBeVisible()
  await expect(page.locator('#site-nav a')).toHaveCount(6)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.screenshot({ path: test.info().outputPath('vue-home-mobile.png'), fullPage: true, animations: 'disabled' })
  await page.goto('./dashboard/ai')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: '切换到浅色模式' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: '切换到深色模式' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('tab', { name: '评测', exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.screenshot({ path: test.info().outputPath('vue-agent-mobile-dark.png'), fullPage: true, animations: 'disabled' })
})
