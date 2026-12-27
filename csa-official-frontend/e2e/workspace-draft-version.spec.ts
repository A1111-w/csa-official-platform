import { expect, test, type Page, type Route } from '@playwright/test'
import { fixtures } from './route-fixtures'

function ok(route: Route, data: unknown) {
  return route.fulfill({ json: { code: 200, data } })
}

function resumeFixture(initialRepository = 'https://github.com/example/project', initialSync: 'NOT_SYNCED' | 'SYNCING' | 'SUCCEEDED' = 'SYNCING') {
  let draft = { id: 1, content: '原稿', gitRepoUrl: initialRepository, status: 0, version: 4 }
  let sync: 'NOT_SYNCED' | 'SYNCING' | 'SUCCEEDED' = initialSync
  let completedCommit = 'alpha-commit'
  let failNextSubmit = initialSync === 'SYNCING'
  function syncReport() {
    const alphaSynced = sync === 'SUCCEEDED' && draft.gitRepoUrl === initialRepository && !!initialRepository
    return {
      configured: Boolean(draft.gitRepoUrl.trim()), status: sync,
      branch: alphaSynced ? 'alpha-main' : null, commit: alphaSynced ? completedCommit : null,
    }
  }
  const saves: string[] = []
  const attempts: number[] = []
  const submitted: string[] = []
  const syncAttempts: (string | null)[] = []
  const started: string[] = []
  const conflict = (route: Route) => route.fulfill({
    status: 409, json: { code: 409, errorCode: 'RESUME_VERSION_CONFLICT', message: '草稿版本已变化' },
  })
  async function attach(page: Page) {
    await fixtures(page, { '/api/auth/csrf': { csrfToken: 'fixture' } })
    await page.route('**/api/resume/my', route => {
      const report = syncReport()
      return ok(route, { ...draft, gitSyncStatus: sync, gitSyncBranch: report.branch, gitSyncCommit: report.commit })
    })
    await page.route('**/api/resume/git-sync', route => {
      if (route.request().method() === 'GET') return ok(route, syncReport())
      const target = route.request().postDataJSON()?.expectedGitRepoUrl ?? null
      syncAttempts.push(target)
      if (!target || target !== draft.gitRepoUrl) return conflict(route)
      if (sync === 'SYNCING') return route.fulfill({ status: 409, json: { code: 409, errorCode: 'CONFLICT', message: '同步中' } })
      started.push(target)
      sync = 'SYNCING'
      return ok(route, syncReport())
    })
    await page.route('**/api/resume/save*', route => {
      const { expectedVersion, content, gitRepoUrl } = route.request().postDataJSON()
      if (expectedVersion !== draft.version) return conflict(route)
      saves.push(content)
      if (gitRepoUrl !== draft.gitRepoUrl) sync = 'NOT_SYNCED'
      draft = { ...draft, content, gitRepoUrl, version: draft.version + 1 }
      return ok(route, { version: draft.version })
    })
    await page.route('**/api/resume/submit', route => {
      const { expectedVersion } = route.request().postDataJSON()
      attempts.push(expectedVersion)
      if (failNextSubmit) {
        failNextSubmit = false
        return route.fulfill({ status: 503, json: { code: 503, message: '请重试' } })
      }
      if (expectedVersion !== draft.version) return conflict(route)
      submitted.push(draft.content)
      draft = { ...draft, status: 1, version: draft.version + 1 }
      return ok(route, null)
    })
  }
  function finishSync(commit = 'alpha-commit') {
    completedCommit = commit
    sync = 'SUCCEEDED'
  }
  return { attach, saves, attempts, submitted, syncAttempts, started, finishSync }
}

for (const order of ['先点击送审', '先收到轮询结果']) {
  for (const choice of ['使用服务器版本', '保留本页编辑稿']) {
    test(`另一页保存 C 后${order}，选择「${choice}」再送审`, async ({ page, context }) => {
      const api = resumeFixture()
      await page.clock.install({ time: new Date('2026-12-01T06:00:00Z') })
      await page.clock.pauseAt(new Date('2026-12-01T06:00:04Z'))
      await api.attach(page)
      await page.goto('/dashboard/resume')
      const editor = page.getByLabel('详细介绍（Markdown）')
      const submit = page.getByRole('button', { name: '提交审核' })
      const local = '待提交 B', server = '另存草稿 C'
      await editor.fill(local)
      await submit.click()
      await expect.poll(() => api.attempts).toEqual([5])
      await expect(submit).toBeEnabled()

      const other = await context.newPage()
      await api.attach(other)
      await other.goto('/dashboard/resume')
      await expect(other.getByLabel('详细介绍（Markdown）')).toHaveValue(local)
      await other.getByLabel('详细介绍（Markdown）').fill(server)
      await other.getByRole('button', { name: '保存草稿' }).click()
      await expect.poll(() => api.saves).toEqual([local, server])
      await page.bringToFront()
      const clickFirst = order === '先点击送审'
      const comparison = page.getByRole('region', { name: '核对简历版本' })
      const viewServer = comparison.getByRole('button', { name: '查看服务器版本' })
      if (clickFirst) {
        await submit.click()
        await expect(viewServer).toBeVisible()
        await viewServer.click()
      } else {
        await page.clock.runFor(2100)
      }
      const attemptsBeforeChoice = clickFirst ? [5, 5] : [5]
      await expect(comparison.getByText(server, { exact: true })).toBeVisible()
      await expect(viewServer).toHaveCount(0)
      await expect(submit).toBeDisabled()
      await expect(editor).toHaveValue(local)
      expect(api.attempts).toEqual(attemptsBeforeChoice)
      expect(api.submitted).toEqual([])

      const useServer = choice === '使用服务器版本'
      const selected = useServer ? server : local
      await comparison.getByRole('button', { name: choice }).click()
      await expect(editor).toHaveValue(selected)
      await expect(submit).toBeEnabled()
      expect(api.saves).toEqual([local, server])
      expect(api.attempts).toEqual(attemptsBeforeChoice)
      expect(api.submitted).toEqual([])
      await submit.click()
      await expect(page.getByText('审核期间暂时锁定编辑，请等待审核结果。')).toBeVisible()
      expect(api.submitted).toEqual([selected])
      expect(api.attempts).toEqual([...attemptsBeforeChoice, useServer ? 6 : 7])
      expect(api.saves).toEqual(useServer ? [local, server] : [local, server, local])
    })
  }
}

test('同步完成后重试审核使用已保存的版次，只送审一次', async ({ page }) => {
  const api = resumeFixture()
  await api.attach(page)
  await page.goto('/dashboard/resume')
  await page.getByLabel('详细介绍（Markdown）').fill('定稿 B')
  const submit = page.getByRole('button', { name: '提交审核' })
  await submit.click()
  await expect.poll(() => api.attempts).toEqual([5])
  await expect(submit).toBeEnabled()
  api.finishSync()
  await page.getByRole('button', { name: '刷新同步状态' }).click()
  await expect(page.locator('.repo-sync .badge')).toHaveText('同步成功')
  await submit.click()
  await expect.poll(() => api.submitted).toEqual(['定稿 B'])
  expect(api.saves).toEqual(['定稿 B'])
  expect(api.attempts).toEqual([5, 5])
})

for (const choice of ['使用服务器版本', '保留本页编辑稿']) {
  test(`确认仓库后另一页再次换址，选择「${choice}」并重新点击才会同步`, async ({ page, context }) => {
    const beta = 'https://github.com/example/beta', gamma = 'https://github.com/example/gamma'
    const api = resumeFixture('', 'NOT_SYNCED')
    const other = await context.newPage()
    await api.attach(page)
    await api.attach(other)
    await page.goto('/dashboard/resume')
    await other.goto('/dashboard/resume')
    const input = page.getByLabel('项目仓库链接')
    const sync = page.getByRole('button', { name: '同步仓库', exact: true })
    const comparison = page.getByRole('region', { name: '核对简历版本' })
    await expect(sync).toBeDisabled()
    await other.getByLabel('项目仓库链接').fill(beta)
    await other.getByRole('button', { name: '保存草稿' }).click()
    await expect(other.getByRole('button', { name: '同步仓库', exact: true })).toBeEnabled()
    if (choice === '保留本页编辑稿') await input.fill(beta)
    await page.getByRole('button', { name: '刷新同步状态' }).click()
    await comparison.getByRole('button', { name: choice }).click()
    await expect(input).toHaveValue(beta)

    await other.getByLabel('项目仓库链接').fill(gamma)
    await other.getByRole('button', { name: '保存草稿' }).click()
    await expect.poll(() => api.saves.length).toBe(2)
    await sync.click()
    await expect(comparison).toContainText(gamma)
    await expect(comparison).toContainText('仓库同步尚未启动')
    await expect(input).toHaveValue(beta)
    await expect(sync).toBeDisabled()
    expect(api.syncAttempts).toEqual([beta])
    expect(api.started).toEqual([])

    await comparison.getByRole('button', { name: choice }).click()
    const selected = choice === '使用服务器版本' ? gamma : beta
    await expect(input).toHaveValue(selected)
    expect(api.saves).toHaveLength(2)
    expect(api.started).toEqual([])
    await sync.click()
    await expect(page.locator('.repo-sync .badge')).toHaveText('同步中')
    expect(api.syncAttempts).toEqual([beta, selected])
    expect(api.started).toEqual([selected])
    expect(api.saves).toHaveLength(choice === '使用服务器版本' ? 2 : 3)
  })

  test(`更换仓库后${choice}，同步面板跟随已保存仓库`, async ({ page, context }) => {
    const alpha = 'https://github.com/example/alpha'
    const beta = 'https://github.com/example/beta'
    const api = resumeFixture(alpha, 'SUCCEEDED')
    const other = await context.newPage()
    await api.attach(page)
    await api.attach(other)
    await page.goto('/dashboard/resume')
    const panel = page.locator('.repo-sync')
    await expect(panel).toContainText('alpha-commit')
    await other.goto('/dashboard/resume')
    await other.getByLabel('项目仓库链接').fill(beta)
    await other.getByRole('button', { name: '保存草稿' }).click()
    await expect(other.locator('.repo-sync .badge')).toHaveText('尚未同步')

    await page.bringToFront()
    await page.getByRole('button', { name: '提交审核' }).click()
    await page.getByRole('button', { name: '查看服务器版本' }).click()
    await page.getByRole('button', { name: choice }).click()
    await expect(page.getByLabel('项目仓库链接')).toHaveValue(choice === '使用服务器版本' ? beta : alpha)
    await expect(panel.locator('.badge')).toHaveText('尚未同步')
    await expect(panel).not.toContainText('alpha-main')
    await expect(panel).not.toContainText('alpha-commit')
    if (choice === '保留本页编辑稿') await expect(panel).toContainText('example/beta')
    expect(api.saves).toEqual(['原稿'])
    expect(api.submitted).toEqual([])
  })
}

for (const initial of ['NOT_SYNCED', 'SUCCEEDED'] as const) {
  test(`同仓库重复同步时第二页自动跟踪已有任务（${initial === 'SUCCEEDED' ? '有旧结果' : '首次同步'}）`, async ({ page, context }) => {
    const repository = 'https://github.com/example/project'
    const api = resumeFixture(repository, initial)
    const other = await context.newPage()
    await api.attach(other)
    await api.attach(page)
    await other.goto('/dashboard/resume')
    await page.goto('/dashboard/resume')
    await page.clock.install()
    const panel = page.locator('.repo-sync')
    const button = page.getByRole('button', { name: '同步仓库', exact: true })
    const editor = page.getByLabel('详细介绍（Markdown）')
    await expect(panel.locator('.badge')).toHaveText(initial === 'SUCCEEDED' ? '同步成功' : '尚未同步')
    if (initial === 'SUCCEEDED') await expect(panel.locator('.commit')).toHaveText('alpha-commit')
    await editor.fill('尚未保存的项目经历')

    await other.getByRole('button', { name: '同步仓库', exact: true }).click()
    await expect(other.locator('.repo-sync .badge')).toHaveText('同步中')
    await button.click()
    await expect(panel.locator('.badge')).toHaveText('同步中')
    await expect(panel.locator('.commit')).toHaveCount(0)
    await expect(button).toBeDisabled()
    await expect(page.getByText(/仓库同步启动失败|仓库同步任务已启动/)).toHaveCount(0)
    expect(api.started).toEqual([repository])

    api.finishSync('updated-commit')
    await page.clock.runFor(2100)
    await expect(panel.locator('.badge')).toHaveText('同步成功')
    await expect(panel.locator('.commit')).toHaveText('updated-commit')
    await expect(editor).toHaveValue('尚未保存的项目经历')
    expect(api.syncAttempts).toEqual([repository, repository])
    expect(api.started).toEqual([repository])
    expect(api.saves).toEqual([])
  })
}

test('两份同名资料问同一问题，后一次失败仍显示上次回答的来源', async ({ page }) => {
  const docs = ['甲组', '乙组'].map((source, i) => ({
    id: 'doc-' + i, title: '训练手册', source, chunkCount: 1, minRoleLevel: 1,
  }))
  await fixtures(page, { '/api/auth/csrf': { csrfToken: 'fixture' }, '/api/ai/documents': docs })
  const ids: string[] = []
  await page.route('**/api/ai/runs', route => {
    const { question, documentId } = route.request().postDataJSON()
    ids.push(documentId)
    if (documentId === docs[1].id) return route.fulfill({ status: 503, json: { code: 503, message: '请重试' } })
    return ok(route, { id: 'r1', question, answer: '周一开班。', mode: 'offline', model: 'fixture', durationMs: 2,
      steps: [], citations: [], promptTokens: 0, completionTokens: 0 })
  })
  await page.goto('/dashboard/ai')
  const answer = page.locator('.result-sheet')
  for (const doc of docs) {
    await page.getByRole('tab', { name: '知识库' }).click()
    await page.getByPlaceholder('按标题或来源搜索').fill(doc.source)
    await page.getByRole('button', { name: '围绕这份资料提问' }).click()
    await page.locator('#agent-question').fill('哪天开班？')
    await page.getByRole('button', { name: '发送问题' }).click()
    if (doc === docs[0]) await expect(answer).toContainText('周一开班。')
  }
  await expect(page.locator('.question-desk [role=alert]')).toContainText('乙组')
  await expect(answer.getByText(/甲组/)).toBeVisible()
  await expect(answer).toContainText('周一开班。')
  expect(ids).toEqual(['doc-0', 'doc-1'])
})
