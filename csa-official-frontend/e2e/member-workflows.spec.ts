import { expect, test } from '@playwright/test'
import { fixtures } from './route-fixtures'

const rows = (records: object[]) => ({ records, total: records.length, pages: 1, current: 1, size: 10 })
const sparse = { id: 1, username: 'jinyiwang', roleLevel: 99, balance: 0 }

test('稀疏账号只有一个资料空状态，并有可用的简历入口', async ({ page }) => {
  const calls = await fixtures(page, { '/api/sys/user/info': sparse })
  await page.goto('/dashboard/profile')
  await expect(page.locator('.member-id h2')).toHaveText('jinyiwang')
  await expect(page.locator('.member-role')).toHaveText('超级管理员')
  await expect(page.locator('.account-ledger')).toContainText('0.00')
  await expect(page.locator('.member-empty')).toHaveCount(1)
  await expect(page.locator('main')).not.toContainText('未填写')
  await expect(page.getByRole('button', { name: '显示联系方式与学号' })).toHaveCount(0)
  await page.getByRole('link', { name: '写第一份简历' }).click()
  const field = page.getByLabel('详细介绍（Markdown）')
  const draft = '## 课程项目\n\n- 优化检索\n- 完成评审\n\n<script>literal</script>'
  await field.fill(draft)
  await page.getByRole('button', { name: '排版预览' }).click()
  const paper = page.locator('.resume-paper')
  await expect(paper.getByRole('heading', { name: '课程项目' })).toBeVisible()
  await expect(paper.getByRole('listitem')).toHaveText(['优化检索', '完成评审'])
  await expect(paper).toContainText('<script>literal</script>')
  await page.getByRole('button', { name: '编辑', exact: true }).click()
  await expect(field).toHaveValue(draft)
  await page.goto('/dashboard')
  await expect(page.locator('.recent-links a')).toHaveText(['我的简历', '个人资料'])
  expect(calls).toEqual([])
})

test('低权限账号不会收到上一个账号的历史、简历请求或协会编辑器', async ({ page }) => {
  let resumeCalls = 0
  page.on('request', req => { if (new URL(req.url()).pathname.endsWith('/api/resume/my')) resumeCalls++ })
  const calls = await fixtures(page, { '/api/sys/user/info': { id: 12, username: 'guest', roleLevel: 0, college: '理学院', studentId: 'private-0002' } })
  await page.addInitScript(() => { sessionStorage.setItem('csa:workspace:recent:jinyiwang', JSON.stringify(['/dashboard/audit'])) })
  await page.goto('/dashboard')
  await expect(page.locator('.recent-zone')).toHaveCount(0)
  await page.locator('.directory-list').getByRole('link', { name: /^个人资料/ }).click()
  await expect(page.locator('.record-groups')).toContainText('理学院')
  await expect(page.locator('.record-groups')).not.toContainText('private-0002')
  await expect(page.locator('.portfolio-leaf')).toHaveCount(0)
  await page.locator('main').getByRole('link', { name: '账户设置' }).click()
  await expect(page.getByRole('button', { name: '协会介绍', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: '个人数据', exact: true }).click()
  await expect(page.getByRole('button', { name: '导出个人数据' })).toBeVisible()
  await expect(page.getByLabel('当前密码')).toBeHidden()
  expect(resumeCalls).toBe(0)
  expect(calls).toEqual([])
})

test('资料目录、日期待定的赛程与过期提案可以分别检索', async ({ page }) => {
  const calls = await fixtures(page, {
    '/api/sys/resource/list': rows([{ id: 3, title: 'Git 基础', category: '开发', fileUrl: '/guide.pdf' }]),
    '/api/biz/comp/list': rows([{ id: 2, title: '时间待公布', status: 1 }, { id: 1, title: '项目交流会', startTime: '2026-12-05 14:30:00', status: 1 }]),
    '/api/sys/vote/list': [{ id: 1, type: 'ACTIVITY', title: '待表决', status: 0 }, { id: 2, type: 'ACTIVITY', title: '过了截止日', status: 0, expireTime: '2020-01-01' }],
  })
  await page.goto('/dashboard/resources')
  const shelf = page.getByRole('searchbox', { name: '搜索本页资源' })
  await shelf.fill('无匹配')
  await page.getByRole('button', { name: '清除搜索' }).click()
  await expect(page.locator('.resource-item')).toContainText('Git 基础')
  await page.goto('/dashboard/competitions')
  await expect(page.locator('.agenda-entry h2')).toHaveText(['项目交流会', '时间待公布'])
  await expect(page.locator('.agenda-time')).toHaveText(['14:30', '待定'])
  await page.getByRole('button', { name: '活动海报' }).click()
  await expect(page.locator('.event')).toHaveCount(2)
  await page.goto('/dashboard/vote')
  await page.getByRole('button', { name: '已结束', exact: true }).click()
  await expect(page.locator('.vote-ledger article h2')).toHaveText('过了截止日')
  await page.getByRole('button', { name: '投票中', exact: true }).click()
  await expect(page.locator('.vote-ledger article h2')).toHaveText('待表决')
  expect(calls).toEqual([])
})

test.describe('赛程统一使用北京时间', () => {
  test.use({ timezoneId: 'America/Los_Angeles', viewport: { width: 320, height: 720 } })
  test('出差时编辑仍是北京时间，开赛与结束时列表自动更新', async ({ page }) => {
    const item = { id: 9, title: '项目协作训练营', status: 1, canEdit: true,
      startTime: '2026-12-21T06:00:00Z', endTime: '2026-12-21 15:00:00' }
    const calls = await fixtures(page, {
      '/api/biz/comp/list': rows([item]),
      '/api/biz/comp/9': { ...item, content: '带上电脑。' },
    })
    await page.clock.install({ time: new Date('2026-12-21T05:58:00Z') })
    await page.clock.pauseAt(new Date('2026-12-21T05:59:58Z'))
    await page.goto('/dashboard/competitions')
    const status = page.locator('.agenda-entry .event-status')
    await expect(status).toHaveText('已发布 · 未开始')
    await expect(page.locator('.agenda-time')).toHaveText('14:00')
    await page.clock.fastForward(2000)
    await expect(status).toHaveText('已发布 · 进行中')
    await page.clock.fastForward(3600000)
    await expect(status).toHaveText('已发布 · 已结束')
    await page.getByRole('button', { name: '编辑', exact: true }).click()
    await expect(page.getByLabel('开始时间', { exact: true })).toHaveValue('2026-12-21T14:00')
    await expect(page.getByLabel('结束时间', { exact: true })).toHaveValue('2026-12-21T15:00')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
    expect(calls).toEqual([])
  })
})

test('素材选中后载入原图，设置切换保留未保存的草稿', async ({ page }) => {
  const calls = await fixtures(page, { '/api/sys/carousel/list': [{ id: 4, title: '训练营', imgUrl: '/brand/csa-comet-circuit.webp', sortOrder: 2, status: 1 }] })
  await page.goto('/dashboard/carousels')
  await page.getByRole('button', { name: '编辑 训练营' }).click()
  await expect(page.getByLabel('标题', { exact: true })).toBeFocused()
  await expect(page.getByLabel('图片地址', { exact: true })).toHaveValue('/brand/csa-comet-circuit.webp')
  await page.getByRole('button', { name: '取消编辑' }).click()
  await expect(page.getByLabel('标题', { exact: true })).toBeEmpty()
  await page.goto('/dashboard/settings')
  await page.getByRole('button', { name: '协会介绍', exact: true }).click()
  const content = page.getByLabel('编辑内容')
  await expect(content).not.toBeEmpty()
  await content.fill('<p>未保存的介绍</p>')
  await page.getByRole('button', { name: '安全与会话' }).click()
  await expect(page.getByLabel('当前密码')).toBeVisible()
  await page.getByRole('button', { name: '协会介绍', exact: true }).click()
  await expect(content).toHaveValue('<p>未保存的介绍</p>')
  expect(calls).toEqual([])
})

test('概览使用工作台插画，其他四个场景按偏好和可见性绘制', async ({ page }) => {
  const calls = await fixtures(page)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const scene = page.locator('.scene-plane img')
  for (const path of ['/dashboard', '/dashboard/profile', '/dashboard/resources', '/dashboard/ai', '/dashboard/resume']) {
    await page.goto(path)
    const key = path.split('/')[2] || 'overview'
    await expect(page.locator('.workspace-atmosphere button')).toHaveCount(0)
    await expect(page.locator('.workspace-shell')).toHaveAttribute('data-member-scene', key)
    if (path === '/dashboard') {
      await expect(page.locator('.ops-illustration')).toBeVisible()
      await expect(page.locator('.workspace-atmosphere')).toBeHidden()
      continue
    }
    await expect.poll(() => scene.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    await expect.poll(() => page.locator('.scene-spark').evaluate(el => getComputedStyle(el).animationPlayState)).toBe('running')
    const at = () => page.locator('.scene-spark').evaluate(el => ({
      time: el.getAnimations()[0]?.currentTime,
      name: getComputedStyle(el).animationName,
    }))
    const first = await at()
    expect(first.name).not.toBe('none')
    await expect.poll(async () => Number((await at()).time)).toBeGreaterThan(Number(first.time))
  }
  await expect(page.getByRole('button', { name: /[播暂].*背景动效/ })).toHaveCount(0)
  await page.locator('.workspace-atmosphere').evaluate(el => { (el as HTMLElement).style.display = 'none' })
  await expect(page.locator('.scene-spark')).toHaveCSS('animation-play-state', 'paused')
  await page.locator('.workspace-atmosphere').evaluate(el => { (el as HTMLElement).style.display = '' })
  await expect(page.locator('.scene-spark')).toHaveCSS('animation-play-state', 'running')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.scene-spark')).toBeHidden()
  await expect(scene).toBeVisible()
  await expect(page.locator('.scene-control')).toBeHidden()
  await page.goto('/dashboard/audit')
  await expect(page.locator('.workspace-atmosphere')).toHaveCount(0)
  expect(calls).toEqual([])
})

test('问答能编辑示例、换行、快捷发送、阅读回答并重试', async ({ page }) => {
  await fixtures(page, { '/api/auth/csrf': { csrfToken: 'flow-test-csrf' } })
  let attempts = 0
  await page.route('**/api/ai/**', async route => {
    const req = route.request()
    if (req.method() !== 'POST' || !req.url().endsWith('/runs')) return route.fallback()
    attempts++
    const question = req.postDataJSON().question
    if (attempts === 2) return route.fulfill({ status: 503, json: { message: '临时不可用' } })
    return route.fulfill({ json: { code: 200, data: { id: 'r1', question, answer: '先看协会学习手册。', model: 'sample', mode: 'offline', citations: [], steps: [], durationMs: 5, promptTokens: 0, completionTokens: 0 } } })
  })
  await page.goto('/dashboard/ai')
  const editor = page.getByRole('textbox', { name: '今天想了解什么？' })
  await editor.fill('我在学 Java。')
  await page.getByRole('button', { name: 'Java 学习路径有哪些步骤？' }).click()
  await expect(editor).toHaveValue('我在学 Java。\nJava 学习路径有哪些步骤？')
  await editor.press('Enter')
  await expect(editor).toBeFocused()
  expect(attempts).toBe(0)
  await editor.press('Control+Enter')
  await expect(page.getByRole('heading', { name: '回答', exact: true })).toBeFocused()
  await expect(page.locator('.answer-body')).toHaveText('先看协会学习手册。')
  await page.getByRole('button', { name: '编辑问题' }).click()
  await expect(editor).toBeFocused()
  await editor.fill('另一道题')
  await editor.press('Meta+Enter')
  await expect(page.locator('.question-desk [role=alert]')).toBeVisible()
  await expect(editor).toHaveValue('另一道题')
  await expect(page.locator('.answer-body')).toHaveText('先看协会学习手册。')
  await page.getByRole('button', {name: '发送问题'}).click()
  await expect(page.getByRole('heading',{name:'回答',exact:true})).toBeFocused()
  expect(attempts).toBe(3)
})

test('目录直接打开唯一匹配，资源搜索在指南之前，简历正文优先', async ({page}) => {
  await fixtures(page)
  await page.goto('/dashboard')
  const search = page.getByRole('searchbox', {name:'查找工作台功能'})
  await search.fill('资源库')
  await search.press('Enter')
  await expect(page.getByRole('searchbox',{name:'搜索本页资源'})).toBeVisible()
  const order = await page.locator('.shelf-search input').evaluate(el => !!(el.compareDocumentPosition(document.querySelector('.public-guide')!) & Node.DOCUMENT_POSITION_FOLLOWING))
  expect(order).toBe(true)
  await page.goto('/dashboard/resume')
  const body = page.getByLabel('详细介绍（Markdown）')
  await body.fill('我完成了一个项目')
  await expect(page.locator('.draft-status')).toContainText('有未保存的修改')
  expect(await body.evaluate(el=>!!(el.compareDocumentPosition(document.querySelector('input[placeholder^="https://github"]')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true)
})

test('提案失败保留草稿，成功返回列表，可从审计空结果直接清除筛选', async ({ page }) => {
  const unexpected = await fixtures(page, { '/api/auth/csrf': { csrfToken: 'flow-test-csrf' } })
  let posted = 0
  await page.route('**/api/sys/vote/create', async route => {
    posted++
    expect(route.request().postDataJSON().title).toBe('开源日')
    await route.fulfill(posted === 1 ? { status: 409, json: { message: '本次未保存' } } : { json: { code: 200, data: { id: 12 } } })
  })
  await page.goto('/dashboard/vote')
  const composer = page.locator('.workspace-composer')
  await composer.locator('summary').click()
  await page.getByLabel('提案标题').fill('开源日')
  await page.getByLabel('背景与理由').fill('周末展示成员的开源项目')
  await composer.getByRole('button',{name:'发起提案'}).click()
  await expect(composer.getByRole('button',{name:'发起提案'})).toBeEnabled()
  await expect(page.getByLabel('背景与理由')).toHaveValue('周末展示成员的开源项目')
  await composer.getByRole('button',{name:'发起提案'}).click()
  await expect(composer).not.toHaveAttribute('open','')
  await expect(composer.locator('summary')).toBeFocused()
  expect(posted).toBe(2)
  await page.goto('/dashboard/audit')
  await page.getByLabel('请求 ID').fill('request-with-no-match')
  await page.getByRole('button',{name:'查询'}).click()
  await page.getByRole('button',{name:'清除筛选'}).click()
  await expect(page.getByLabel('请求 ID')).toBeEmpty()
  await expect(page.getByRole('button',{name:'清除筛选'})).toHaveCount(0)
  expect(unexpected).toEqual([])
})
