import { expect, test } from '@playwright/test'
import { fixtures } from './route-fixtures'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
const staff = (roleLevel: number) => ({ '/api/sys/user/info': { id: 17, username: 'member', roleLevel } })
for (const [role, count, tab] of [[0, 2, ''], [1, 5, 'AI 问答'], [2, 6, '简历'], [3, 8, '简历审核'], [4, 13, '简历审核'], [99, 13, '简历审核']] as const) {
  test('移动工作台提供当前角色可用的功能和常用入口 ' + role, async ({ page }) => {
    const calls = await fixtures(page, staff(role))
    await page.goto('/dashboard')
    const dock = page.locator('.desk-dock')
    await expect(dock.getByRole('link')).toHaveCount(role === 0 ? 3 : 5)
    if (tab) await expect(dock.getByRole('link', { name: tab, exact: true })).toBeVisible()
    await dock.getByText('全部功能').tap()
    await expect(page).toHaveURL(/dashboard\/apps$/)
    await expect(page.locator('.directory-list a')).toHaveCount(count)
    await expect(page.locator('.desk-finder, .desk-compact select, .workspace-shell dialog[open]')).toHaveCount(0)
    await expect(dock.locator('[aria-current=page]')).toHaveText('全部功能')
    await dock.getByText('我的').tap()
    await expect(page.locator('main .desk-logout')).toHaveText('退出登录')
    await expect(page.locator('.desk-compact .desk-logout')).toHaveCount(0)
    expect(calls).toEqual([])
  })
}

test('触屏搜索直接进入页面，返回保留筛选，清空后可以逐项访问每个功能', async ({ page }) => {
  const calls = await fixtures(page, staff(4))
  await page.goto('/dashboard')
  await page.locator('.desk-find').tap()
  const search = page.getByRole('searchbox', { name: '查找工作台功能' })
  await expect(page).toHaveURL(/dashboard\/apps\?focus=search$/)
  await expect(search).toBeFocused()
  await search.fill('导出Excel')
  await search.press('Enter')
  await expect(page).toHaveURL(/member-export$/)
  await page.locator('.desk-return').tap()
  await expect(search).toHaveValue('导出Excel')
  await search.fill('不存在的任务')
  await page.getByRole('button', { name: '清空搜索' }).tap()
  await expect(search).toBeFocused()
  const links = page.locator('.directory-list a')
  const paths = await links.evaluateAll(els => els.map(el => el.getAttribute('href')))
  expect(paths).toHaveLength(13)
  const dock = page.locator('.desk-dock')
  for (const path of paths) {
    await page.locator('.directory-list a[href="' + path + '"]').tap()
    await expect.poll(() => new URL(page.url()).pathname).toBe(path)
    await expect(page.locator('main h1')).toBeVisible()
    await expect(page.locator('main')).not.toHaveAttribute('aria-busy', 'true')
    await expect(dock.locator('.current')).toHaveCount(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy()
    await page.locator('.desk-return').tap()
    await expect(page).toHaveURL(/dashboard\/apps\?focus=search$/)
    await expect(page.locator('dialog[open], [aria-modal=true]')).toHaveCount(0)
  }
  expect(calls).toEqual([])
})

test('竖屏、横屏和平板互换时导航可操作，关闭桌面快捷搜索', async ({ page }) => {
  await fixtures(page, staff(4))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/dashboard/resources')
  for (const [width, height] of [[320, 568], [360, 800], [430, 932], [768, 1024], [896, 414], [932, 430]] as const) {
    await page.setViewportSize({ width, height })
    const tabs = page.locator('.desk-dock a')
    await expect(tabs).toHaveCount(5)
    expect(await tabs.evaluateAll(links => links.every(el => {
      const rect = el.getBoundingClientRect()
      return rect.width >= 44 && rect.height >= 44 && rect.bottom <= innerHeight + 1 && rect.top >= 0 &&
        !!document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)?.closest('.desk-dock a')
    }))).toBeTruthy()
    await expect(page.locator('.dock-track')).toHaveCSS('transition-duration', '0s')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy()
  }
  await page.setViewportSize({ width: 1280, height: 900 })
  await expect(page.locator('.desk-dock')).toHaveCount(0)
  await page.locator('.desk-find').tap()
  await expect(page.locator('dialog[open]')).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await page.locator('.desk-dock a').first().tap()
  await expect(page).toHaveURL(/dashboard$/)
})

test('概览同步期间保留已显示的数字与可点开的项目，结束后整批更新', async ({ page }) => {
  await fixtures(page, {
    ...staff(4),
    '/api/sys/resource/list': { records: [{ id: 9, title: '组队手册' }], total: 5 },
  })
  await page.goto('/dashboard')
  const values = page.locator('.ops-metric strong')
  await expect(values).toHaveText(['0场','5份','0份','0项'])
  let finish!: () => void
  const waiting = new Promise<void>(resolve => { finish = resolve })
  await page.route('**/api/sys/resource/list*', async route => {
    await waiting
    await route.fulfill({ json: { code: 200, data: { records: [{ id: 10, title: '比赛通知' }], total: 6 } } })
  })
  await page.locator('.ops-refresh').tap()
  await expect(page.locator('.ops-refresh')).toBeDisabled()
  await expect(values).toHaveText(['0场','5份','0份','0项'])
  await expect(page.locator('.ops-list a')).toContainText('组队手册')
  await expect(page.locator('.ops-list .ops-blank')).toHaveCount(0)
  finish()
  await expect(values).toHaveText(['0场','6份','0份','0项'])
  await expect(page.locator('.ops-list a')).toContainText('比赛通知')
})
