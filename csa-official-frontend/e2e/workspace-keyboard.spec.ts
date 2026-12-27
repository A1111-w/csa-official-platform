import { expect, test, type Locator, type Page } from '@playwright/test'
import { fixtures } from './route-fixtures'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

test.beforeEach(async ({ page }) => {
  await fixtures(page, {
    '/api/sys/resource/list': {
      records: [{ id: 12, title: '开源协作', category: '开发工具', summary: '入门指南', fileUrl: '/test.pdf' }],
      total: 1, current: 1, pages: 1, size: 10,
    },
  })
})

async function visibleEditor(field: Locator) {
  await expect(field).toBeFocused()
  await expect.poll(() => field.evaluate(el => {
    const box = el.getBoundingClientRect()
    const viewport = window.visualViewport
    const top = Math.max(document.querySelector('.desk-bar')!.getBoundingClientRect().bottom, viewport?.offsetTop ?? 0)
    const bottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? innerHeight)
    const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
    return box.top >= top && box.bottom <= bottom && hit === el
  })).toBe(true)
}

// iOS keeps the original layout viewport when opening its on-screen keyboard.
async function visualViewport(page: Page, height: number, scale = 1) {
  await page.evaluate(({ height, scale }) => {
    const view = window.visualViewport!
    Object.defineProperty(view, 'height', { configurable: true, value: height })
    Object.defineProperty(view, 'scale', { configurable: true, value: scale })
    view.dispatchEvent(new Event('resize'))
  }, { height, scale })
}

test('a layout resize keeps the resource editor above the keyboard and restores the dock', async ({ page }) => {
  await page.goto('/dashboard/resources')
  await page.getByRole('button', { name: '编辑', exact: true }).tap()
  const field = page.locator('main form textarea').first()
  await field.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await field.tap()
  await field.fill('资源简介')
  await page.setViewportSize({ width: 390, height: 415 })
  const dock = page.locator('.desk-dock')
  await expect(dock).toBeHidden()
  await visibleEditor(field)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(dock).toBeVisible()
  await expect(field).toHaveValue('资源简介')
  await dock.getByText('全部功能').tap()
  await expect(page.locator('.apps-heading')).toBeVisible()
})

test('the visual keyboard reveals an input without treating pinch zoom as typing', async ({ page }) => {
  await page.goto('/dashboard/ai')
  await page.locator('#tab-knowledge').tap()
  const field = page.locator('#doc-title')
  const dock = page.locator('.desk-dock')
  await field.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await field.tap()
  const position = await page.evaluate(() => scrollY)
  await visualViewport(page, 410, 2)
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  await expect(dock).toBeVisible()
  expect(await page.evaluate(() => scrollY)).toBe(position)
  await visualViewport(page, 410)
  await expect(dock).toBeHidden()
  await visibleEditor(field)
  await field.blur()
  await expect(dock).toBeVisible()
  await expect(page.locator('.workspace-shell')).not.toHaveAttribute('style', /desk-keyboard-inset/)
})

test('long drafts scroll inside the visible editor and deliberate scrolling is preserved', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 710 })
  await page.goto('/dashboard/resume')
  const field = page.locator('main textarea').first()
  await field.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await field.tap()
  await field.fill('我的协会项目经历\n'.repeat(40))
  await field.press('Control+End')
  await page.setViewportSize({ width: 320, height: 338 })
  await expect(page.locator('.desk-dock')).toBeHidden()
  await visibleEditor(field)
  const caretVisible = () => field.evaluate(el => {
    const area = el as HTMLTextAreaElement
    return area.scrollHeight > area.clientHeight && area.scrollHeight - area.scrollTop - area.clientHeight < 45
  })
  await expect.poll(caretVisible).toBe(true)
  await page.keyboard.insertText('新的一行')
  await expect.poll(caretVisible).toBe(true)
  const scroll = await page.evaluate(() => {
    document.dispatchEvent(new WheelEvent('wheel', { deltaY: 180 }))
    document.querySelector('main textarea')!.scrollTop = 180
    window.scrollBy({ top: 180, behavior: 'instant' })
    return scrollY
  })
  await page.setViewportSize({ width: 320, height: 326 })
  // Allow the delayed keyboard correction to run, if it was incorrectly scheduled.
  await page.waitForTimeout(230)
  expect(Math.abs(await page.evaluate(() => scrollY) - scroll)).toBeLessThan(20)
  expect(await field.evaluate(el => el.scrollTop)).toBe(180)
  await field.blur()
  await expect(page.locator('.desk-dock')).toBeVisible()
})

test('a keyboard appearing during a quarter turn leaves the active search visible', async ({ page }) => {
  await page.goto('/dashboard/apps')
  const field = page.locator('.directory-search input')
  await field.tap()
  await page.setViewportSize({ width: 844, height: 276 })
  await expect(page.locator('.desk-dock')).toBeHidden()
  await visibleEditor(field)
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.locator('.desk-dock')).toBeVisible()
})

test('rotation keeps navigation available while search retains a single focus ring', async ({ page }) => {
  await page.goto('/dashboard/apps')
  const field = page.locator('.directory-search input')
  const dock = page.locator('.desk-dock')
  await field.tap()
  await expect(field).toHaveCSS('appearance', 'none')
  await expect(field).toHaveCSS('outline-style', 'none')
  await expect(page.locator('.directory-search')).toHaveCSS('outline-style', 'solid')
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(dock).toBeVisible()
  await page.setViewportSize({ width: 844, height: 276 })
  await expect(dock).toBeHidden()
  await visibleEditor(field)
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(dock).toBeVisible()
  await dock.getByText('资源库').tap()
  await expect(page).toHaveURL(/dashboard\/resources$/)
})
