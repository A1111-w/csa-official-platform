import { expect, test } from '@playwright/test'
import { fixtures } from './route-fixtures'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

test('资源分类读取失败不会把旧结果标成新分类，重试后仍保留选择', async ({ page }) => {
  const calls = await fixtures(page, { '/api/sys/resource/categories': ['开发工具', '校内资料'] })
  let attempts = 0
  await page.route('**/api/sys/resource/list*', route => {
    const category = new URL(route.request().url()).searchParams.get('category')
    if (category === '校内资料' && ++attempts === 1) {
      return route.fulfill({ status: 503, json: { code: 503, message: '列表暂时不可用' } })
    }
    const records = [{ id: 32, category: category || '开发工具', title: category ? '机房开放安排' : '开发环境设置' }]
    return route.fulfill({ json: { code: 200, data: { records, pages: 1, total: 1 } } })
  })
  await page.goto('/dashboard/resources')
  await expect(page.locator('.resource-item')).toContainText('开发环境设置')
  await page.locator('.resource-category select').selectOption('校内资料')
  await expect(page.locator('main [role=alert]')).toBeVisible()
  await expect(page.locator('.resource-item')).toHaveCount(0)
  await page.getByRole('button', { name: '重试', exact: true }).tap()
  await expect(page.locator('.resource-category select')).toHaveValue('校内资料')
  await expect(page.locator('.resource-item')).toContainText('机房开放安排')
  await page.getByRole('searchbox', { name: '搜索本页资源' }).fill('机房')
  const clear = page.getByRole('button', { name: '清空资源搜索' })
  await clear.tap()
  await expect(page.locator('.shelf-search input')).toHaveValue('')
  await expect(page.locator('.shelf-search input')).toBeFocused()
  expect(attempts).toBe(2)
  expect(calls).toEqual([])
})

test('部门列表刷新失败后不允许使用先前的成员名单任命干部', async ({ page }) => {
  const calls = await fixtures(page, {
    '/api/sys/dept/list': [{ id: 1, name: '技术部' }],
    '/api/sys/user/list': [{ id: 9, username: 'zhou', roleLevel: 1, realName: '周子宁' }],
  })
  await page.goto('/dashboard/departments')
  const action = page.getByRole('button', { name: '任命为部长' })
  await expect(action).toBeVisible()
  await page.route('**/api/sys/user/list*', route => route.fulfill({
    status: 503, json: { code: 503, message: '名单暂时不可用' },
  }), { times: 1 })
  const refresh = page.getByRole('button', { name: '刷新', exact: true })
  await refresh.tap()
  await expect(page.locator('main [role=alert]')).toBeVisible()
  await expect(action).toHaveCount(0)
  await expect(page.locator('main')).not.toContainText('周子宁')
  await refresh.tap()
  await expect(action).toBeEnabled()
  expect(calls).toEqual([])
})

test('名单导出中断仍然返回 200 时提示重试，不生成残缺文件', async ({ page }) => {
  const calls = await fixtures(page, { '/api/auth/csrf': { csrfToken: 'fixture' } })
  await page.route('**/api/sys/export/members', route => route.fulfill({
    status: 200, contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    body: Buffer.from([80, 75, 3, 4, 2, 0, 0, 0]),
  }))
  let count = 0
  page.on('download', () => count++)
  await page.goto('/dashboard/member-export')
  const action = page.getByRole('button', { name: '导出 Excel' })
  await action.tap()
  await expect(page.getByText('导出文件不完整，请重新导出。')).toBeVisible()
  await expect(action).toBeEnabled()
  expect(count).toBe(0)
  expect(calls).toEqual([])
})

test('尾部斜杠地址仍显示正确的选中项，并可从我的页面正常退出', async ({ page }) => {
  const calls = await fixtures(page, { '/api/auth/csrf': { csrfToken: 'fixture' } })
  await page.route('**/api/auth/logout', route => route.fulfill({ json: { code: 200, data: null } }))
  await page.goto('/dashboard/profile/?from=mobile')
  await expect(page).toHaveURL(/\/dashboard\/profile\?from=mobile$/)
  await expect(page.locator('.desk-dock [aria-current=page]')).toHaveText('我的')
  await expect(page.locator('.member-id')).toBeVisible()
  await page.locator('.desk-logout').tap()
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.locator('.desk-dock')).toHaveCount(0)
  expect(calls).toEqual([])
})

test('会员协作入口只读取被授权的赛事，保留编辑功能且不显示发布和再授权', async ({ page }) => {
  const competition = { id: 22, title: '开源工作坊', status: 0, canEdit: true, canGrant: false }
  const calls = await fixtures(page, {
    '/api/sys/user/info': { id: 6, username: 'student', roleLevel: 1 },
    '/api/biz/comp/assigned': { records: [competition], total: 1, pages: 1, current: 1 },
    '/api/biz/comp/22': { ...competition, content: '准备好一个演示项目。' },
  })
  const paths: string[] = []
  page.on('request', r => { if (r.url().includes('/api/')) paths.push(new URL(r.url()).pathname) })
  await page.goto('/dashboard/profile')
  await page.getByRole('link', { name: '协作比赛', exact: true }).tap()
  await expect(page.locator('.agenda-entry')).toContainText('开源工作坊')
  await expect(page.getByText('授权协作')).toHaveCount(0)
  await expect(page.locator('.workspace-composer')).toHaveCount(0)
  await page.getByRole('button', { name: '编辑', exact: true }).tap()
  await expect(page.getByLabel('比赛标题')).toBeFocused()
  await expect(page.getByLabel('比赛详情')).toHaveValue('准备好一个演示项目。')
  await page.getByRole('button', { name: '取消 / 清空' }).tap()
  await expect(page.locator('.workspace-composer')).toHaveCount(0)
  await expect(page.getByRole('button', { name: '编辑', exact: true })).toBeFocused()
  expect(paths).not.toContain('/api/biz/comp/list')
  expect(paths).not.toContain('/api/sys/user/list')
  expect(calls).toEqual([])
})
