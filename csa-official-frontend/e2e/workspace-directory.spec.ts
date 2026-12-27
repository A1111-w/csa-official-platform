import { expect, test } from '@playwright/test'
import { fixtures } from './route-fixtures'

const resource = { id: 8, title: '组队开发手册', category: '项目模板', summary: '交接文档', fileUrl: '/files/guide.pdf', uploaderId: 1 }
const event = { id: 11, title: '算法挑战赛', summary: '报名安排', status: 1, canEdit: true }
const one = (record: object) => ({ records: [record], total: 1, pages: 1, current: 1, size: 10 })

for (const width of [390, 1440]) {
  test.describe('工作台目录与编辑器 ' + width, () => {
    test.use({ viewport: { width, height: 900 } })

    test('目录、侧栏与手机导航提供同一组入口', async ({ page }) => {
      const calls = await fixtures(page)
      await page.goto('/dashboard')
      const directory = page.locator('.directory-list a')
      await expect(directory).toHaveCount(13)
      const paths = (await directory.evaluateAll(links => links.map(link => link.getAttribute('href')))).sort()
      const sidebar = page.getByRole('navigation', { name: '工作台栏目', includeHidden: true })
      expect((await sidebar.locator('.rail-group a').evaluateAll(links => links.map(link => link.getAttribute('href')))).sort()).toEqual(paths)
      const tabs = page.getByRole('navigation', { name: '工作台快捷导航' })
      await expect(page.locator('.workspace-nav-select')).toHaveCount(0)
      if (width <= 900) {
        await expect(tabs.getByRole('link')).toHaveCount(5)
        await tabs.getByRole('link', { name: '全部功能' }).click()
        await expect(page).toHaveURL(/\/dashboard\/apps$/)
        await expect(page.getByRole('heading', { name: '全部功能' })).toBeVisible()
        await expect(page.locator('dialog, [aria-modal="true"]')).toHaveCount(0)
        expect((await directory.evaluateAll(links => links.map(link => link.getAttribute('href')))).sort()).toEqual(paths)
      } else {
        await expect(tabs).toHaveCount(0)
      }
      await page.getByRole('searchbox', { name: '查找工作台功能' }).fill('问答')
      await expect(directory).toHaveCount(1)
      await directory.first().click()
      await expect(page.getByRole('heading', { name: 'Agent 实验室' })).toBeVisible()
      expect(calls).toEqual([])
    })

    test('浏览列表、展开原有草稿、从列表编辑并定位标题', async ({ page }) => {
      const calls = await fixtures(page, {
        '/api/sys/resource/list': one(resource),
        '/api/biz/comp/list': one(event),
        '/api/biz/comp/11': { ...event, content: '完整赛制' },
      })
      await page.goto('/dashboard/resources')
      const composer = page.locator('.workspace-composer')
      await expect(composer).not.toHaveAttribute('open', '')
      await composer.locator('summary').first().click()
      await page.getByLabel('资源标题').fill('未保存草稿')
      await composer.locator('summary').first().click()
      await composer.locator('summary').first().click()
      await expect(page.getByLabel('资源标题')).toHaveValue('未保存草稿')
      await composer.locator('summary').first().click()
      await page.getByRole('button', { name: '编辑', exact: true }).click()
      await expect(page.getByLabel('资源标题')).toHaveValue(resource.title)
      await expect(page.getByLabel('资源标题')).toBeFocused()
      await page.goto('/dashboard/competitions')
      await expect(page.getByRole('heading', { name: event.title })).toBeVisible()
      await page.getByRole('button', { name: '编辑', exact: true }).click()
      await expect(page.getByLabel('比赛标题')).toBeFocused()
      await expect(page.getByLabel('比赛详情')).toHaveValue('完整赛制')
      expect(calls).toEqual([])
    })
  })
}


test('工作台按当前角色查找任务，并让成员从无结果继续搜索', async ({ page }) => {
  const calls = await fixtures(page, {
    '/api/sys/user/info': { id: 20, username: 'search-member', roleLevel: 1 },
  })
  await page.goto('/dashboard')
  const query = page.getByRole('searchbox', { name: '查找工作台功能' })
  await query.fill('修改 邮箱')
  await expect(page.locator('.directory-list a')).toHaveCount(0)
  await page.getByRole('button', { name: /清空|清除/ }).click()
  await expect(query).toBeFocused()
  await query.fill('下载')
  await query.press('Enter')
  await expect(page).toHaveURL(/\/dashboard\/resources$/)
  expect(calls).toEqual([])
})
