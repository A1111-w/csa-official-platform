import { expect, test, type Page } from '@playwright/test'
import { fixtures } from './route-fixtures'

async function prepare(page: Page, roleLevel?: number) {
  const unexpected = await fixtures(page, {
    '/api/sys/user/info': { id: 7, username: 'guide-demo', realName: '演示成员', roleLevel },
  })
  // The same scripts run at the domain root and under the deployed /csa/ prefix.
  await page.route('**/csa/api/**', route => {
    const url = new URL(route.request().url())
    url.pathname = url.pathname.slice(4)
    return route.fallback({ url: url.href })
  })
  if (roleLevel === undefined) {
    await page.route('**/api/sys/user/info', route => route.fulfill({ status: 401, json: { code: 401 } }))
  }
  const launcher = page.locator('.stack-guide button[aria-controls="stack-chat"]')
  const chat = page.getByRole('dialog', { name: '小栈' })
  const question = chat.getByRole('textbox', { name: '向小栈提问' })
  const log = chat.getByRole('log', { name: '对话记录' })
  return { launcher, chat, question, log, unexpected }
}

test('访客使用本地导览，跨页保留最近十二轮与未发草稿', async ({ page }) => {
  const { launcher, chat, question, log, unexpected } = await prepare(page)
  await page.goto('./')
  const base = new URL('.', page.url()).pathname
  await expect(launcher).toHaveCount(1)
  await expect(page.locator('#home-ask-question')).toHaveCount(1)
  await launcher.press('Enter')
  await expect(chat).toBeVisible()
  await expect(question).toBeFocused()
  await expect(chat.getByRole('link', { name: /登录后可查知识库/ })).toHaveAttribute('href', base + 'login')
  await expect(log.getByRole('button')).toHaveCount(4)
  await log.getByRole('button', { name: '比赛组队' }).click()
  await expect(log).toBeFocused()
  await expect(log.getByRole('link', { name: '寻找队友' })).toHaveAttribute('href', base + 'contributors')
  await question.fill('纪念册怎么用')
  await log.getByRole('link', { name: '浏览比赛' }).click()
  await expect(page).toHaveURL(/\/competitions$/)
  await expect(chat).toBeHidden()
  await launcher.click()
  await expect(question).toHaveValue('纪念册怎么用')
  await question.press('Enter')
  await expect(log.getByRole('link', { name: '翻开纪念册' })).toHaveAttribute('href', base + 'members#stamps')
  await chat.getByRole('button', { name: '常用问题' }).press('Enter')
  await expect(chat.getByRole('button', { name: '比赛组队' })).toBeFocused()
  await chat.getByRole('button', { name: '搭建主页' }).click()
  await expect(log.getByRole('link', { name: '搭建我的主页' })).toHaveAttribute('href', base + 'members/studio')
  for (let i = 1; i <= 10; i++) {
    await question.fill('学习资料 ' + i)
    await question.press('Enter')
  }
  await expect(log.getByRole('article')).toHaveCount(12)
  await expect(log.getByRole('article').first()).toContainText('纪念册怎么用')
  await expect(log.getByRole('article').last()).toContainText('学习资料 10')
  await question.press('Escape')
  await expect(launcher).toBeFocused()
  await expect(launcher).toHaveAttribute('aria-expanded', 'false')
  expect(unexpected).toEqual([])
})

test('鼠标拖动不会打开对话，键盘可移动和复位，收起后仍能提问', async ({ page }) => {
  const { launcher, chat, unexpected } = await prepare(page)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('./')
  const pet = page.locator('.stack-pet')
  await expect(launcher).toBeVisible()
  const original = (await pet.boundingBox())!
  await launcher.press('Alt+ArrowLeft')
  await expect.poll(async () => (await pet.boundingBox())!.x).toBe(original.x - 32)
  const from = (await launcher.boundingBox())!
  await page.mouse.move(from.x + 32, from.y + 32)
  await page.mouse.down()
  await page.mouse.move(120, 214, { steps: 6 })
  await page.mouse.up()
  await expect.poll(async () => (await pet.boundingBox())!.x).toBeLessThan(135)
  await expect(chat).toBeHidden()
  await launcher.click()
  await expect.poll(async () => (await chat.boundingBox())!.x).toBeLessThan(30)
  await page.mouse.click(700, 115)
  await expect(chat).toBeHidden()
  await launcher.press('Alt+Home')
  await expect.poll(async () => (await pet.boundingBox())!.x).toBe(original.x)
  await page.getByRole('button', { name: '收起小栈' }).click()
  await expect(page.getByRole('button', { name: '展开小栈' })).toBeFocused()
  expect((await pet.boundingBox())!.height).toBeLessThan(original.height / 2)
  await launcher.click()
  await chat.getByRole('button', { name: '关闭对话' }).click()
  await page.getByRole('button', { name: '展开小栈' }).click()
  await page.getByText('星空设置', { exact: true }).click()
  await expect(launcher).toBeHidden()
  await page.getByRole('button', { name: '暂停星空动效' }).click()
  await page.keyboard.press('Escape')
  await expect(launcher).toBeVisible()
  await expect(launcher.locator('.float')).toHaveCSS('animation-name', 'none')
  expect(unexpected).toEqual([])
})

test('会员可重试，后台返回的知识库文字只在本次会话展示', async ({ page }) => {
  const { launcher, chat, question, log, unexpected } = await prepare(page, 1)
  const sent: unknown[] = []
  let finish!: () => void
  const waiting = new Promise<void>(resolve => { finish = resolve })
  await page.route('**/api/auth/csrf', route => route.fulfill({ json: { code: 200, data: { csrfToken: 'guide-fixture' } } }))
  await page.route('**/api/ai/runs', async route => {
    const request = route.request()
    expect(request.method()).toBe('POST')
    expect(request.headers()['x-csrf-token']).toBe('guide-fixture')
    sent.push(request.postDataJSON())
    if (sent.length === 1) return route.fulfill({ status: 503, json: { code: 503 } })
    await waiting
    return route.fulfill({ json: { code: 200, data: { answer: '学习 <b>Git</b> 的步骤' } } })
  })
  await page.goto('./')
  await expect(page.locator('.header-actions').getByRole('button', { name: '退出' })).toBeVisible()
  await launcher.click()
  await expect(chat.getByRole('link', { name: /打开完整 Agent/ })).toBeVisible()
  await question.fill('  资源库里有什么  ')
  await question.press('Enter')
  await expect(log).toContainText('暂时没连上知识库')
  await expect(log.getByRole('link', { name: '打开资源库' })).toBeVisible()
  await log.getByRole('button', { name: '重新提问' }).click()
  await expect(log).toHaveAttribute('aria-busy', 'true')
  await question.fill('新草稿')
  await question.press('Enter')
  await expect(chat.getByRole('button', { name: '发送问题' })).toBeDisabled()
  await question.press('Escape')
  finish()
  await expect(launcher).toHaveAccessibleName('问问小栈，有新回复')
  await launcher.click()
  await expect(launcher).toHaveAttribute('aria-label', '问问小栈')
  await expect(log).toHaveAttribute('aria-busy', 'false')
  await expect(log.getByRole('article').last()).toContainText('学习 <b>Git</b> 的步骤')
  await expect(log.getByRole('article').last().locator('b, a')).toHaveCount(0)
  await expect(question).toHaveValue('新草稿')
  expect(sent).toEqual([{ question: '资源库里有什么' }, { question: '资源库里有什么' }])
  await page.reload()
  await expect(page.locator('.header-actions').getByRole('button', { name: '退出' })).toBeVisible()
  await launcher.click()
  await expect(log.getByRole('article')).toHaveCount(0)
  await expect(question).toHaveValue('')
  expect(unexpected).toEqual([])
})

test('退出登录后丢弃迟到的会员回答', async ({ page }) => {
  const { launcher, question, log, unexpected } = await prepare(page, 1)
  let finish!: () => void
  const waiting = new Promise<void>(resolve => { finish = resolve })
  await page.route('**/api/auth/csrf', route => route.fulfill({ json: { code: 200, data: { csrfToken: 'guide-fixture' } } }))
  await page.route('**/api/auth/logout', route => route.fulfill({ json: { code: 200 } }))
  await page.route('**/api/ai/runs', async route => {
    await waiting
    return route.fulfill({ json: { code: 200, data: { answer: '旧会话回答' } } })
  })
  await page.goto('./')
  const logout = page.locator('.header-actions').getByRole('button', { name: '退出' })
  await expect(logout).toBeVisible()
  await launcher.click()
  await question.fill('旧会话问题')
  const sent = page.waitForRequest('**/api/ai/runs')
  await question.press('Enter')
  await sent
  await logout.click()
  await expect(page).toHaveURL(/\/login$/)
  const done = page.waitForResponse('**/api/ai/runs')
  finish()
  await (await done).finished()
  await launcher.click()
  await expect(log).toContainText('嗨，来计协逛逛？')
  await expect(log.getByRole('article')).toHaveCount(0)
  await expect(question).toHaveValue('')
  expect(unexpected).toEqual([])
})

test.describe('手机小栈', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

  test('滚动后让出正文、下拉框及链接，紧凑入口仍可点开', async ({ page }) => {
    const { launcher, chat, unexpected } = await prepare(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const [width, height] of [[390, 844], [320, 640]]) {
      await page.setViewportSize({ width, height })
      for (const [path, offset, selector] of [
        ['./', 500, '.home-news h2'],
        ['./about', 0, '.story-body .prose p'],
        ['./resources', 150, '.shelf-guide'],
        ['./register', 500, 'form select'],
      ] as const) {
        await page.goto(path)
        await expect(page.locator(selector).first()).toBeVisible()
        await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), offset)
        await expect.poll(() => page.evaluate(() => {
          const pet = document.querySelector('.stack-pet')!.getBoundingClientRect()
          const center = document.elementFromPoint(pet.left + pet.width / 2, pet.top + pet.height / 2)
          if (!center?.closest('.stack-tap')) return false
          const touches = (box: DOMRect) => box.width && box.height && box.top < pet.bottom &&
            box.bottom > pet.top && box.left < pet.right && box.right > pet.left
          const range = document.createRange()
          for (const element of document.querySelectorAll('#main :is(button, a, select, input, summary, h1, h2, h3, p, li, label)')) {
            if (!element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || element.closest('[inert]')) continue
            if (element.matches('button, a, select, input, summary') && touches(element.getBoundingClientRect())) return false
            for (const node of element.childNodes) {
              if (node.nodeType !== Node.TEXT_NODE || !node.nodeValue?.trim()) continue
              range.selectNodeContents(node)
              if (Array.from(range.getClientRects()).some(touches)) return false
            }
          }
          return true
        }), { message: path + ' · ' + width }).toBe(true)
        await launcher.tap()
        await expect(chat).toBeVisible()
      }
    }
    expect(unexpected).toEqual([])
  })

  test('触摸移动后可单击展开，窄屏与横屏输入框留在视口内', async ({ page }) => {
    const { launcher, chat, question, unexpected } = await prepare(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./')
    await expect(launcher).toBeVisible()
    await expect(launcher.locator('.float')).toHaveCSS('animation-name', 'none')
    const from = (await launcher.boundingBox())!
    const client = await page.context().newCDPSession(page)
    for (let i = 0; i <= 8; i++) {
      await client.send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart',
        touchPoints: [{ x: from.x + from.width / 2 - 25 * i, y: from.y + from.height / 2 + i * 12 }],
      })
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await client.detach()
    await expect.poll(async () => (await launcher.boundingBox())!.x).toBeLessThan(125)
    await expect(chat).toBeHidden()
    expect(await page.evaluate(() => scrollY)).toBe(0)
    await launcher.tap()
    await expect(chat.getByRole('button', { name: '关闭对话' })).toBeFocused()
    for (const size of [{ width: 320, height: 640 }, { width: 690, height: 270 }]) {
      await page.setViewportSize(size)
      await expect(chat).toBeInViewport({ ratio: 1 })
      await expect(question).toBeInViewport({ ratio: 1 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width)
    }
    await chat.getByRole('button', { name: '关闭对话' }).tap()
    await page.getByRole('button', { name: '收起小栈' }).tap()
    await expect(page.getByRole('button', { name: '展开小栈' })).toBeVisible()
    expect(unexpected).toEqual([])
  })

  test('已登录的 0 级账号仍走公开导览，工作台复用同一对话并恢复入口焦点', async ({ page }) => {
    const { launcher, chat, log, unexpected } = await prepare(page, 0)
    await page.goto('./dashboard')
    const opener = page.getByRole('button', { name: '打开小栈对话' })
    await expect(opener).toHaveAttribute('aria-controls', 'stack-chat')
    await expect(launcher).toBeHidden()
    await opener.tap()
    await expect(opener).toHaveAttribute('aria-expanded', 'true')
    await expect(chat).toContainText('公开导览')
    await expect(chat.getByRole('link', { name: /Agent/ })).toHaveCount(0)
    const bounds = (await chat.boundingBox())!
    expect(bounds.y + bounds.height).toBeLessThan((await page.locator('.desk-dock').boundingBox())!.y)
    await log.getByRole('button', { name: '加入协会' }).tap()
    await expect(log.getByRole('link', { name: '了解协会' })).toBeVisible()
    await chat.getByRole('button', { name: '关闭对话' }).tap()
    await expect(opener).toBeFocused()
    await page.locator('.desk-brand').tap()
    await launcher.tap()
    await expect(log.getByRole('article')).toHaveCount(1)
    expect(unexpected).toEqual([])
  })
})
