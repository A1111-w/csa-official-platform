import { expect, test } from '@playwright/test'

for (const width of [390, 1440]) {
  test('holding a key moves only that switch and releases it on blur at '+width, async ({page}) => {
    await page.setViewportSize({width,height:width===390?844:900})
    await page.route('**/api/**',route=>{
      const profile=route.request().url().endsWith('/sys/user/info')
      return route.fulfill({status:profile?401:200,json:{code:profile?401:200,data:{records:[],total:0}}})
    })
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.goto('./members/shen-jiahe')
    const art=page.locator('canvas.backdrop')
    await expect(art).toHaveAttribute('data-drawn','shen-jiahe')
    await page.locator('.scene-opener').click()
    const blue=page.locator('.melody-key[data-key="3"] .key-ink')
    const read=()=>blue.evaluate(el=>(el as SVGGElement).transform.baseVal.consolidate()?.matrix.f ?? 0)
    const otherKey=()=>art.evaluate(el=>{
      const c=el as HTMLCanvasElement
      const x=c.width/1680
      return Array.from(c.getContext('2d')!.getImageData(Math.floor(712*x),Math.floor(617*x),36,18).data)
    })
    const before=await otherKey()
    const key=page.locator('.keyboard button').nth(2)
    await key.focus()
    await page.keyboard.down('3')
    await expect.poll(read).toBeGreaterThan(15)
    await expect(key).toHaveClass(/lit/)
    await expect(page.locator('.melody-panel [role=status]')).toHaveText('3')
    expect(await otherKey()).toEqual(before)
    await page.keyboard.up('3')
    await expect.poll(read).toBe(0)
    await page.keyboard.down('3')
    await expect.poll(read).toBeGreaterThan(15)
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
    await expect.poll(read).toBe(0)
    await page.keyboard.up('3')
    await expect(page.locator('.melody-panel [role=status]')).toHaveText('3 · 3')
    await page.keyboard.press('Escape')
    await expect(page.locator('.melody-panel')).not.toBeVisible()
  })
}
