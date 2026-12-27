import { expect, test } from '@playwright/test'
import { fixtures } from './route-fixtures'

const csrf = { '/api/auth/csrf': { csrfToken: 'focus-fixture' } }

test('快捷发送失败可以直接重试，草稿不必重新定位', async ({ page }) => {
  const calls = await fixtures(page, csrf)
  const questions: string[] = []
  await page.route('**/api/ai/runs', route => {
    const question: string = route.request().postDataJSON().question
    questions.push(question)
    if (questions.length === 1) return route.fulfill({ status: 503, json: { message: '暂时不可用' } })
    return route.fulfill({ json: { code: 200, data: {
      id: 'fixture', question, answer: '已找到资料', mode: 'offline', model: 'fixture',
      citations: [], steps: [], durationMs: 1, promptTokens: 0, completionTokens: 0,
    } } })
  })
  await page.goto('/dashboard/ai')
  const input = page.getByLabel('今天想了解什么？')
  await input.fill('有哪些资料？')
  await page.keyboard.press('Control+Enter')
  await expect(page.locator('.question-desk [role=alert]')).toBeVisible()
  await expect(input).toBeFocused()
  await expect(input).toHaveValue('有哪些资料？')
  await page.keyboard.press('Control+Enter')
  await expect(page.getByRole('heading', { name: '回答', exact: true })).toBeFocused()
  expect(questions).toEqual(['有哪些资料？', '有哪些资料？'])
  expect(calls).toEqual([])
})

test('问答请求未完成时可移开焦点，失败后保留用户选择的标签', async ({ page }) => {
  const calls = await fixtures(page, csrf)
  let respond!: () => void
  const hold = new Promise<void>(resolve => { respond = resolve })
  await page.route('**/api/ai/runs', async route => {
    await hold
    await route.fulfill({ status: 503, json: { message: '暂时不可用' } })
  })
  await page.goto('/dashboard/ai')
  const input = page.getByLabel('今天想了解什么？')
  await input.fill('待处理的问题')
  await page.keyboard.press('Meta+Enter')
  await expect(input).not.toBeEditable()
  await expect(input).toBeFocused()
  const tab = page.getByRole('tab', { name: '知识库' })
  await tab.click()
  respond()
  await expect(page.locator('.question-desk [role=alert]')).toBeAttached()
  await expect(tab).toBeFocused()
  await expect(tab).toHaveAttribute('aria-selected', 'true')
  expect(calls).toEqual([])
})

test('长比赛详情留出内边距，切换视图后关掉详情仍回到原比赛', async ({ page }) => {
  const item = { id: 35, title: '开源协作训练营 · ' + 'Algorithm'.repeat(9), status: 1,
    startTime: '2036-12-21 14:30:00', endTime: '2036-12-21 17:00:00', summary: '报名请阅读详情。' }
  const line = 'https://example.org/' + 'competition'.repeat(16)
  const calls = await fixtures(page, {
    '/api/biz/comp/list': { records: [item], pages: 1, total: 1, current: 1 },
    '/api/biz/comp/35': { ...item, content: '<p>提交代码并参加评审。</p><pre>' + line + '</pre>' },
  })
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
    await page.goto('/dashboard/competitions')
    const title = page.locator('.agenda-entry h2').first()
    await expect(title).toHaveText(item.title)
    expect(await title.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    await page.locator('.agenda-entry .actions button').first().click()
    const detail = page.getByRole('region', { name: '比赛详情' })
    await expect(detail.getByRole('heading', { name: item.title })).toBeFocused()
    await expect(detail.locator('.event-period')).toContainText('14:30')
    await expect(detail.locator('pre')).toHaveText(line)
    expect(await detail.locator('pre').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    const edges = await detail.evaluate(el => {
      const box = el.getBoundingClientRect()
      const prose = el.querySelector('.prose')!.getBoundingClientRect()
      return [prose.left - box.left, box.right - prose.right, el.scrollWidth - el.clientWidth, document.documentElement.scrollWidth - innerWidth]
    })
    expect(Math.min(edges[0], edges[1])).toBeGreaterThanOrEqual(14)
    expect(Math.max(edges[2], edges[3])).toBeLessThanOrEqual(1)
    await page.getByRole('button', { name: '活动海报' }).click()
    await detail.getByRole('button', { name: '关闭详情' }).click()
    const fromPoster = page.locator('.competition-grid .event .actions button').first()
    await expect(fromPoster).toBeFocused()
    await expect(fromPoster).toBeInViewport()
    expect(await fromPoster.evaluate(el => {
      const r = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
    })).toBe(true)
    await fromPoster.click()
    await page.getByRole('button', { name: '时间表' }).click()
    await detail.getByRole('button', { name: '关闭详情' }).click()
    await expect(page.locator('.agenda-entry .actions button').first()).toBeFocused()
  }
  expect(calls).toEqual([])
})

test('切换展示方式或翻页后关闭授权时，聚焦对应比赛或当前列表标题', async ({ page }) => {
  const member = { id: 12, roleLevel: 2, username: 'fixture-user', realName: '测试成员' }
  const calls = await fixtures(page, { ...csrf, '/api/sys/user/list': [member] })
  await page.route('**/api/biz/comp/list?**', route => {
    const current = Number(new URL(route.request().url()).searchParams.get('page'))
    const records = (current === 2 ? [3] : [1, 2]).map(id => ({
      id, title: '比赛 ' + id, status: 1, canGrant: true, startTime: null,
    }))
    return route.fulfill({ json: { code: 200, data: { records, current, pages: 2, total: 3 } } })
  })
  const grants: unknown[] = []
  await page.route('**/api/biz/comp/grant', route => {
    grants.push(route.request().postDataJSON())
    return route.fulfill({ json: { code: 200, data: 'ok' } })
  })
  await page.goto('/dashboard/competitions')
  const selected = page.getByRole('article').filter({ has: page.getByRole('heading', { name: '比赛 2', exact: true }) })
  const grant = selected.getByRole('button', { name: '授权协作', exact: true })
  await grant.click()
  await page.getByRole('button', { name: '活动海报' }).click()
  await page.getByRole('button', { name: '取消', exact: true }).click()
  await expect(grant).toBeFocused()

  await grant.click()
  await page.getByRole('button', { name: '时间表' }).click()
  await page.getByLabel('选择协作者').selectOption(String(member.id))
  await page.getByRole('button', { name: '确认授权' }).click()
  await expect(grant).toBeFocused()
  expect(grants).toEqual([{ compId: 2, targetUserId: member.id }])

  await grant.click()
  await page.getByRole('button', { name: '下一页' }).click()
  await expect(page.getByRole('heading', { name: '比赛 3', exact: true })).toBeVisible()
  await page.getByRole('button', { name: '取消', exact: true }).click()
  await expect(page.getByRole('heading', { name: '已录入的比赛' })).toBeFocused()
  expect(calls).toEqual([])
})
