import { expect, test, type Locator, type Page } from '@playwright/test'
import type { Studio } from '../src/services/member-pages'

// Intercept at context level so a link opened in a new tab uses the same fixtures.
async function fixtures(page: Page, failFirstRead = false) {
  const member = {
    id: 44, name: '测试成员', department: '项目部', roleLevel: 1,
    positionType: 0, headline: null, theme: null, mode: null,
  }
  const state: Studio = { member, draft: null, published: null, version: 0 }
  const extra = Array.from({ length: 13 }, (_, i) => ({ ...member, id: 101 + i, name: '分页成员' + (i + 1) }))
  await page.context().route('**/api/**', route => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname.split('/api/')[1]
    const reply = (data: unknown, code = 200) => route.fulfill({ status: code, json: { data, code } })
    if (path === 'sys/user/info') return reply({ id: member.id, username: 'test-member', roleLevel: 1 })
    if (path === 'auth/csrf') return reply({ csrfToken: 'local-only' })
    if (path === 'public/member-pages') {
      const start = (Number(url.searchParams.get('page')) - 1) * 12
      const matches = url.searchParams.get('q') === '分页' ? extra : []
      return reply({ total: matches.length, records: matches.slice(start, start + 12) })
    }
    if (path === 'public/member-pages/113') return reply({ member: extra[12], content: null })
    if (path === 'member-page' && request.method() === 'GET') {
      if (!failFirstRead) return reply(state)
      failFirstRead = false
      return reply(null, 503)
    }
    if (path === 'member-page' && request.method() === 'PUT') {
      const { action, content } = request.postDataJSON()
      state.version++
      state.draft = content
      if (action === 'PUBLISH') state.published = content
      return reply(state)
    }
    return reply(null, 404)
  })
  return state
}

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

test('mobile search, clear, profile return and founder return keep the expected list', async ({ page }) => {
  await fixtures(page)
  await page.goto('members')
  const search = page.getByRole('searchbox')
  const links = page.locator('.postcard')
  await search.fill('未匹配样本')
  await page.getByRole('button', { name: '清空搜索' }).tap()
  await expect(search).toBeFocused()
  await expect(search).toHaveValue('')
  await search.fill('项目部')
  await expect(page.locator('.total')).toContainText('共 6')
  await links.last().evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const position = await page.evaluate(() => scrollY)
  expect(position).toBeGreaterThan(500)
  await links.last().tap()
  await page.locator('.rail a').first().tap()
  await expect(search).toHaveValue('项目部')
  await expect(links).toHaveCount(6)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(position, 0)
  await links.first().tap()
  await page.locator('.forge .return').tap()
  await expect(search).toHaveValue('项目部')
  await expect(links).toHaveCount(6)
})

test('browser back restores the second page after the list is fetched again', async ({ page }) => {
  await fixtures(page)
  await page.goto('members')
  const search = page.getByRole('searchbox')
  await search.fill('分页')
  await page.getByRole('button', { name: /查看更多成员/ }).tap()
  const last = page.getByRole('link', { name: '查看分页成员13的个人主页' })
  await last.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const position = await page.evaluate(() => scrollY)
  await last.tap()
  await expect(page.locator('.folio h1')).toHaveText('分页成员13')
  await page.goBack()
  await expect(search).toHaveValue('分页')
  await expect(last).toBeInViewport()
  await expect(page.locator('.postcard')).toHaveCount(13)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(position, 0)
})

test('keyboard users can continue to the next card after returning from a profile', async ({ page }) => {
  await fixtures(page)
  await page.goto('members')
  await page.getByRole('searchbox').fill('项目部')
  await expect(page.locator('.total')).toContainText('共 6')
  const cards = page.locator('.postcard')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: '清空搜索' })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(cards.nth(1)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('.folio h1')).toBeVisible()
  await page.goBack()
  await expect(cards.nth(1)).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(cards.nth(2)).toBeFocused()
})

test('a landscape skill search opens the exercise below the header and keeps the route feedback visible', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await fixtures(page)
  await page.goto('members')
  const search = page.getByRole('searchbox')
  await search.fill('图论')
  await expect(page.locator('.total')).toContainText('共 2')
  await page.getByRole('link', { name: '查看顾明澈的个人主页' }).tap()
  await page.getByRole('button', { name: /给校园下一场雨/ }).tap()
  const panel = page.locator('#exercise')
  await expect(panel).toBeFocused()
  await expect.poll(() => panel.evaluate(el => el.getBoundingClientRect().top >=
    (document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0))).toBe(true)
  await panel.getByRole('button', { name: '下雨了' }).tap()
  await expect(panel.getByRole('status')).toContainText('淋雨 40 米')
  await expect(panel.getByRole('status')).toBeInViewport({ ratio: .99 })
  await page.locator('.rail a').first().tap()
  await expect(search).toHaveValue('图论')
  await expect(page.locator('.postcard')).toHaveCount(2)
  const clear = page.getByRole('button', { name: '清空搜索' })
  await expect(clear).toHaveCount(1)
  await clear.tap()
  await expect(search).toBeFocused()
  await expect(search).toHaveValue('')
  await expect(clear).toHaveCount(0)
  await expect(page.locator('.postcard')).toHaveCount(12)
})

test('the return link supports a separate tab and deep-link refresh', async ({ page }) => {
  await fixtures(page)
  await page.goto('members')
  await page.getByRole('searchbox').fill('项目部')
  await page.locator('.postcard').last().click()
  const link = page.locator('.rail a').first()
  await expect(link).toBeVisible()
  const profile = page.url()
  for (const method of ['middle', 'modifier']) {
    const newTab = page.context().waitForEvent('page')
    if (method === 'middle') await link.click({ button: 'middle' })
    else await link.click({ modifiers: ['ControlOrMeta'] })
    const tab = await newTab
    await expect(tab.getByRole('searchbox')).toHaveValue('')
    await tab.close()
    await expect(page).toHaveURL(profile)
  }
  const direct = await page.context().newPage()
  await direct.goto(profile)
  await direct.reload()
  await direct.locator('.rail a').first().click()
  await expect(direct).toHaveURL(/\/members\/?$/)
  await direct.close()
})

test('read retry keeps local input and each cover is a separate touch target', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const state = await fixtures(page, true)
  await page.goto('members/studio')
  const editor = page.locator('.editor')
  await expect(editor.getByRole('alert')).toBeInViewport()
  const name = editor.getByLabel('公开名称')
  await name.fill('星河')
  await editor.getByRole('button', { name: '重新读取' }).tap()
  await expect(editor.getByRole('button', { name: '发布主页' })).toBeEnabled()
  await expect(name).toHaveValue('星河')
  const covers = editor.locator('.covers button')
  await expect(covers).toHaveCount(12)
  const separated = await covers.evaluateAll(elements => {
    const rects = elements.map(el => el.getBoundingClientRect())
    return rects.every((a, i) => a.width >= 44 && a.height >= 44 && rects.slice(i + 1).every(b =>
      a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top))
  })
  expect(separated).toBe(true)
  await editor.getByRole('button', { name: '极光' }).tap()
  await editor.getByRole('button', { name: '保存草稿' }).tap()
  await expect(editor.getByRole('status')).toBeInViewport()
  expect(state.draft).toMatchObject({ name: '星河', theme: 'grove' })
})

test('publishing highlights and focuses the matching field in all three modes', async ({ page }) => {
  const state = await fixtures(page)
  await page.goto('members/studio')
  const editor = page.locator('.editor')
  const publish = editor.getByRole('button', { name: '发布主页' })
  async function checkError(field: Locator) {
    await publish.tap()
    await expect(field).toBeFocused()
    await expect(field).toHaveAttribute('aria-invalid', 'true')
    await expect(field).toHaveAttribute('aria-describedby', 'studio-validation')
    await expect(editor.getByRole('alert')).toBeInViewport()
    expect(state.version).toBe(0)
  }
  await editor.getByRole('button', { name: /添加作品/ }).tap()
  await editor.getByLabel('简介', { exact: true }).fill('刚完成的图书角')
  const title = editor.getByLabel('作品名称')
  await checkError(title)
  await title.fill('图书角')
  const url = editor.getByLabel('作品链接')
  await url.fill('example.org')
  await checkError(url)
  await url.fill('https://example.org')
  const skills = editor.getByLabel('兴趣与技术')
  await skills.fill(Array.from({ length: 13 }, (_, i) => String(i)).join('，'))
  await checkError(skills)
  await skills.fill('编程，摄影')
  await editor.getByRole('button', { name: '个人博客' }).tap()
  await checkError(editor.getByLabel('博客或个人网站地址'))
  await editor.getByRole('button', { name: '自写页面' }).tap()
  const html = editor.getByLabel('HTML', { exact: true })
  await checkError(html)
  await html.fill('<h1>星河</h1>')
  await publish.tap()
  await expect(editor.getByRole('status')).toBeInViewport()
  expect(state.published).toMatchObject({ mode: 'custom', html: '<h1>星河</h1>' })
})

for (const resizing of [false, true]) {
  test('holding publish during ' + (resizing ? 'keyboard resize' : 'pending focus adjustment') + ' submits once', async ({ page }) => {
    const start = new Date('2026-12-20T10:00:00Z')
    await page.clock.install({ time: start })
    const state = await fixtures(page)
    await page.goto('members/studio')
    const editor = page.locator('.editor')
    await editor.getByRole('button', { name: '自写页面' }).tap()
    const html = editor.getByLabel('HTML', { exact: true })
    const publish = editor.getByRole('button', { name: '发布主页' })
    await html.fill('<h1>星河</h1>')
    await html.blur()
    await page.clock.pauseAt(new Date(start.getTime() + 60000))
    await html.focus()
    const contact = await publish.evaluate(el => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
      const box = el.getBoundingClientRect()
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    })
    const touch = await page.context().newCDPSession(page)
    try {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [contact] })
      if (resizing) {
        await page.clock.runFor(30)
        await page.evaluate(() => window.visualViewport?.dispatchEvent(new Event('resize')))
      }
      await page.clock.runFor(130)
      const held = await publish.evaluate((el, { x, y }) => el.contains(document.elementFromPoint(x, y)), contact)
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      expect(held).toBe(true)
    } finally {
      await touch.detach()
    }
    await expect(editor.getByRole('status')).toBeInViewport()
    expect(state.version).toBe(1)
    expect(state.published).toMatchObject({ mode: 'custom', html: '<h1>星河</h1>' })
  })
}

test('all mobile cover choices work even when the full preview is unavailable', async ({ page }) => {
  await fixtures(page)
  const originals: string[] = []
  await page.route('**/assets/plates/csa-optical-archive-*.webp', route => {
    originals.push(new URL(route.request().url()).pathname.split('/').pop()!)
    return route.abort()
  })
  await page.goto('members/studio')
  const choices = page.getByRole('group', { name: '挑选封面' })
  const previews=choices.locator('canvas[data-scene]')
  await expect(previews).toHaveCount(12)
  expect(await previews.evaluateAll(list=>new Set(list.map(c=>c.getAttribute('data-scene'))).size)).toBe(12)
  await expect(page.locator('.preview canvas.backdrop')).toHaveAttribute('data-scene','ring-horizon-midnight')
  const last = choices.getByRole('button', { name: '光廊' })
  await last.tap()
  await expect(last).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.choose summary')).toContainText('光廊')
  await expect(last.locator('canvas')).toHaveAttribute('data-drawn','optical-archive')
  const panel = page.locator('.preview canvas.backdrop')
  await panel.scrollIntoViewIfNeeded()
  await expect(panel).toHaveAttribute('data-drawn','optical-archive')
  await expect(panel).toHaveCSS('opacity','1')
  expect(originals).toHaveLength(2)
  await expect(panel).toHaveAttribute('data-fallback','cover-swatches/optical-archive')
  await page.unroute('**/assets/plates/csa-optical-archive-*.webp')
  await page.evaluate(()=>window.dispatchEvent(new Event('online')))
  await expect(panel).not.toHaveAttribute('data-fallback',/.+/)
  await expect(panel).toHaveAttribute('data-drawn','optical-archive')
})

test('the editor stays usable as the onscreen keyboard reduces the viewport', async ({ page }) => {
  await fixtures(page)
  await page.goto('members/studio')
  await page.getByRole('button', { name: '自写页面' }).tap()
  const code = page.locator('#site-script')
  await expect(code).toHaveCSS('font-size', '16px')
  const height = await code.evaluate(el => el.clientHeight)
  await code.focus()
  await page.setViewportSize({ width: 390, height: 275 })
  await expect.poll(() => code.evaluate(el => {
    const box = el.getBoundingClientRect()
    const header = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0
    return box.top >= Math.max(header, 0) && box.bottom <= innerHeight && box.height > 80
  })).toBe(true)
  await expect(code).toBeFocused()
  await code.blur()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => code.evaluate(el => el.clientHeight)).toBe(height)
})

test('mobile preview and edit jumps retain the current draft and gallery entry', async ({ page }) => {
  await fixtures(page)
  await page.goto('members')
  const search = page.getByRole('searchbox')
  await search.fill('项目部')
  await expect(page.locator('.total')).toContainText('共 6')
  await page.locator('.gallery .build').tap()
  const name = page.getByLabel('公开名称')
  await name.fill('星河')
  const shortcuts = page.locator('.shortcuts a')
  await expect(shortcuts).toHaveCount(2)
  const row = await shortcuts.evaluateAll(links => links.map(el => el.getBoundingClientRect().top))
  expect(row[0]).toBeCloseTo(row[1], 0)
  const studio = page.url()
  const preview = page.getByRole('heading', { name: '实时预览' })
  await page.getByRole('link', { name: '查看预览 ↓' }).tap()
  await expect(preview).toBeFocused()
  await expect(page.locator('.preview h1')).toBeInViewport()
  await page.locator('.jump-back').tap()
  await expect(page.locator('.top h1')).toBeFocused()
  await expect(name).toHaveValue('星河')
  await page.getByRole('button', { name: '自写页面' }).tap()
  await page.getByRole('button', { name: '载入起始代码' }).tap()
  await page.getByRole('link', { name: '查看交互预览 ↓' }).tap()
  await expect(preview).toBeFocused()
  await expect(preview).toBeInViewport()
  await page.locator('.jump-back').tap()
  await expect(page).toHaveURL(studio)
  await page.getByRole('button', { name: '保存草稿' }).tap()
  await expect(page.locator('.publish [role=status]')).toBeVisible()
  await page.locator('.top a').first().tap()
  await expect(search).toHaveValue('项目部')
  await expect(page.locator('.postcard')).toHaveCount(6)
})
