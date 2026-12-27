import { expect, test } from '@playwright/test'
import { fixtures } from './route-fixtures'

test('a keepsake requested through a late-loaded activity is collected and survives the return to the book',async({page})=>{
  await fixtures(page)
  await page.setViewportSize({width:390,height:844})
  await page.route(/\/BambooOracle(?:\.vue|-[\w-]+\.js)(?:\?.*)?$/,async r=>{
    await new Promise(resolve=>setTimeout(resolve,520))
    await r.fallback()
  })
  await page.goto('/members#stamps')
  await expect(page.locator('#stamps')).toHaveJSProperty('open',true)
  await page.locator('#stamps a[href*="lin-zhiyuan"]').first().click()
  const activity=page.locator('#after-hours')
  const draw=activity.getByRole('button',{name:/抽第二支签/})
  await expect(draw).toBeVisible()
  await expect(activity).toBeFocused()
  await expect(draw).toBeInViewport()
  await draw.click()
  await expect(activity.locator('.imprint')).toContainText('已收下')
  await activity.getByRole('link',{name:/翻开纪念册/}).click()
  await expect(page.locator('#stamps summary')).toBeInViewport()
  await expect(page.locator('#stamps summary')).toContainText('1 / 12')
  await expect(page.locator('#stamps .collected')).toContainText('松风签筒')
  await page.reload()
  await expect(page.locator('#stamps summary')).toContainText('1 / 12')
  await expect(page.locator('#stamps .progress')).toContainText('接着逛')
})

test('background music hands over to the keys, then the next portrait tries its own track',async({page})=>{
  await fixtures(page)
  await page.goto('/members/shen-jiahe')
  const player=page.locator('.sound-toggle')
  await expect(player).toHaveAttribute('data-state',/playing|loading|blocked/)
  if(await player.getAttribute('data-state')==='blocked')await page.mouse.click(15,80)
  await expect(player).toHaveAttribute('data-state','playing')
  await expect(player).toHaveAccessibleName(/耳机分你一半/)
  await page.locator('.play-tag').first().click()
  await page.locator('.melody-key[data-key="2"]').click()
  await expect(page.locator('.melody-panel [role=status]')).toHaveText('2')
  await expect(player).toHaveAttribute('data-state','off')
  await page.keyboard.press('Escape')
  await page.getByRole('link',{name:/下一位 · 唐予晴/}).click()
  await expect(player).toHaveAccessibleName(/散场后两分钟/)
  await expect(player).toHaveAttribute('data-state','playing')
})

test('visible sky objects receive taps and respect reduced motion',async({page})=>{
  await fixtures(page)
  await page.emulateMedia({reducedMotion:'no-preference'})
  for(const width of [1366,390,320]){
    await page.setViewportSize({width,height:width>1000?768:740})
    for(const [view,mark] of [['competitions','.comet-circuit g:last-child'],['contributors','.mirror-photo g:last-child'],['about','.reflector']]){
      await page.goto('/'+view)
      const cue=page.locator('.sky-cue')
      await expect(cue).toBeVisible()
      await expect.poll(()=>page.locator(mark).last().evaluate(el=>{
        const box=el.getBoundingClientRect()
        const at=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)
        return Boolean(at?.closest('.sky-cue'))
      })).toBe(true)
      await cue.press('Enter')
    }
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(page.locator('.sky-cue')).toBeHidden()
})
