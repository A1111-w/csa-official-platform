import { test, expect } from '@playwright/test'
import { fixtures } from './route-fixtures'

test('public section titles retain the deployed local serif subset', async ({ page }) => {
  await fixtures(page)
  for (const [path, text] of Object.entries({
    about:'关于 CSA', competitions:'比赛与活动', members:'成员主页',
    contributors:'成员与贡献者', resources:'资源库', privacy:'隐私说明',
  })) {
    await page.goto(path)
    const heading = page.locator('.public-sky-heading .heading-copy > h1,.gallery > .intro h1')
    await expect(heading).toHaveText(text)
    await expect(heading).toHaveCSS('font-family', /CSA Column Serif/)
    const count = await heading.evaluate(async node =>
      (await document.fonts.load('700 42px "CSA Column Serif"', node.textContent || '')).length)
    expect(count).toBeGreaterThan(0)
  }
})
