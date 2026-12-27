import { expect, test } from '@playwright/test'
import { fixtures } from './route-fixtures'

const one = (record: object, total = 1) => ({ records: [record], total, current: 1, pages: 1, size: 1 })
const calendarItem = { id: 12, title: '社区开放日', startTime: '2035-01-05T12:00:00Z', endTime: '2035-01-06T12:00:00Z' }
const role = (roleLevel: number) => ({ id: 8, username: 'operator', realName: '林小夏', roleLevel })

test('概览统计来自对应的队列，过滤过期投票并定位选中的活动和提案', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2035-01-01T12:00:00Z'))
  const calls = await fixtures(page, {
    '/api/sys/user/info': role(4),
    '/api/public/competitions/program': [calendarItem],
    '/api/public/competitions': one(calendarItem),
    '/api/sys/vote/list': [
      { id: 5, title: '增设分享会', type: 'ACTIVITY', status: 0, expireTime: '2035-01-03T12:00:00Z' },
      { id: 7, title: '已过期', type: 'ACTIVITY', status: 0, expireTime: '2034-01-03T12:00:00Z' },
    ],
    '/api/resume/reviews': one({ id: 1, status: 1, realName: '许晨' }, 19),
    '/api/sys/resource/list': one({ id: 1, title: 'Git 协作' }, 52),
  })
  await page.goto('/dashboard')
  await expect(page.locator('.ops-metric strong')).toHaveText(['1场','52份','19份','1项'])
  await expect(page.locator('.ops-updates .ops-line')).toHaveCount(1)
  await expect(page.locator('.ops-updates .ops-line')).toHaveAttribute('href','/competitions?event=12')
  await page.getByText('增设分享会').click()
  await expect(page.locator('article[data-focused]')).toBeFocused()
  await expect(page.locator('article[data-focused] h2')).toHaveText('增设分享会')
  expect(calls).toEqual([])
})

test('会员搜索不泄露管理入口，不会读取审核或投票，资源可直接定位', async ({ page }) => {
  const calls = await fixtures(page, {
    '/api/sys/user/info': role(1),
    '/api/sys/resource/list': one({ id: 2, title: '开发手册', fileUrl: '/guide.pdf', category: '手册' }),
  })
  const endpoints: string[] = []
  page.on('request', r => endpoints.push(new URL(r.url()).pathname))
  await page.goto('/dashboard')
  await page.locator('.ops-list a').click()
  await expect(page.locator('.resource-item[data-focused]')).toBeFocused()
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog', { name: '快速前往' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('searchbox').fill('审核')
  await expect(dialog.getByRole('link')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await page.keyboard.press('Control+k')
  await expect(dialog.getByRole('searchbox')).toHaveValue('')
  await dialog.getByRole('searchbox').fill('提问')
  await dialog.getByRole('searchbox').press('Enter')
  await expect(page).toHaveURL(/dashboard\/ai$/)
  expect(endpoints).not.toContain('/api/resume/reviews')
  expect(endpoints).not.toContain('/api/sys/vote/list')
  expect(calls).toEqual([])
})

test('一项统计失败保留其他内容，刷新恢复后显示确认的零值', async ({ page }) => {
  await fixtures(page, { '/api/sys/user/info': role(3) })
  await page.route('**/api/resume/reviews*', route => route.fulfill({ status: 503, json: { code: 503 } }), { times: 1 })
  await page.goto('/dashboard')
  await expect(page.locator('.pulse-warning')).toContainText('简历审核')
  await expect(page.locator('.ops-metric strong')).toHaveText(['0场','0份','—','0项'])
  await page.getByRole('button', { name: '重新加载' }).click()
  await expect(page.locator('.pulse-warning')).toHaveCount(0)
  await expect(page.locator('.ops-metric strong')).toHaveText(['0场','0份','0份','0项'])
})

test('手机可以读取表格所有字段，筛选审计操作和清除导出条件', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await fixtures(page, {
    '/api/sys/user/info': role(4),
    '/api/sys/audit/list': one({ id: 4, actorUsername: 'operator', action: 'ROLE_CHANGE', result: 'SUCCESS' }),
  })
  await page.goto('/dashboard/audit')
  await page.getByRole('button', { name: '筛选操作 ROLE_CHANGE' }).click()
  await expect(page.getByLabel('操作类型')).toHaveValue('ROLE_CHANGE')
  await expect(page.locator('tbody td')).toHaveCount(6)
  expect(await page.locator('.table-wrap').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy()
  await page.locator('.desk-dock a[href="/dashboard/apps"]').click()
  await page.locator('.directory-grid a[href="/dashboard/member-export"]').click()
  await page.getByLabel('学院', { exact: true }).last().fill('计算机学院')
  await expect(page.locator('.filter-overview')).toContainText('已设置 1 项条件')
  await page.getByRole('button', { name: '清除条件' }).click()
  await expect(page.getByLabel('学院', { exact: true }).last()).toHaveValue('')
  await page.getByRole('button', { name: '清空选择' }).click()
  await expect(page.getByRole('button', { name: '导出 Excel' })).toBeDisabled()
})
