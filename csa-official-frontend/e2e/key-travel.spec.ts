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

test('held switches have independent stops, scale with the illustration and settle without leaving a mark', async ({page})=>{
  await page.setViewportSize({width:390,height:844})
  const assets:string[]=[]
  page.on('request',r=>{
    if(r.url().includes('/assets/plates/shen-jiahe-'))assets.push(r.url())
  })
  await page.route('**/api/**',r=>{
    const code=r.request().url().includes('/sys/user/info')?401:200
    return r.fulfill({status:code,json:{code,data:{total:0,records:[]}}})
  })
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('./members/shen-jiahe')
  const art=page.locator('canvas.backdrop')
  await expect(art).toHaveAttribute('data-drawn','shen-jiahe')
  const stamp=()=>art.evaluate(node=>{
    const c=node as HTMLCanvasElement
    const pixels=c.getContext('2d')!.getImageData(0,0,c.width,c.height).data
    let x=0
    for(let i=0;i<pixels.length;i++)x=(Math.imul(x,33)+pixels[i])>>>0
    return x
  })
  const position=(key:number)=>page.locator('.melody-key[data-key="'+key+'"] .key-ink').evaluate(
    el=>(el as SVGGElement).transform.baseVal.consolidate()?.matrix.f??0)
  const normal=await stamp()
  await page.locator('.scene-opener').click()
  const board=page.locator('.keyboard')
  await board.locator('button').nth(1).focus()
  await page.keyboard.down('2')
  await expect.poll(()=>position(2)).toBeGreaterThan(13)
  await page.keyboard.down('3')
  await expect.poll(()=>position(3)).toBeGreaterThan(15)
  await expect.poll(()=>position(2)).toBeGreaterThan(13)
  await page.keyboard.up('3')
  await expect.poll(()=>position(3)).toBe(0)
  await expect.poll(()=>position(2)).toBeGreaterThan(13)
  expect(await stamp()).not.toEqual(normal)
  await page.keyboard.up('2')
  await expect.poll(()=>position(2)).toBe(0)
  await expect.poll(stamp).toBe(normal)
  for(const [a,b] of [[2,3],[4,5],[1,2],[3,4]]){
    await page.keyboard.down(String(a))
    await page.keyboard.down(String(b))
    await expect.poll(()=>position(a)).toBeGreaterThan(8)
    await expect.poll(()=>position(b)).toBeGreaterThan(8)
    await page.keyboard.up(String(a))
    await expect.poll(()=>position(a)).toBe(0)
    await page.keyboard.up(String(b))
    await expect.poll(()=>position(b)).toBe(0)
    await expect.poll(stamp).toBe(normal)
  }
  expect(assets.filter(v=>v.includes('-1680-'))).toHaveLength(0)
  // Hold the wide edition in flight. A width change clears the old
  // canvas immediately, so it must no longer claim to be ready.
  let releaseWide!:()=>void
  const pending=new Promise<void>(resolve=>{releaseWide=resolve})
  await page.route('**/assets/plates/shen-jiahe-1680-*.webp',async route=>{
    await pending
    await route.continue()
  })
  try {
    await page.setViewportSize({width:1366,height:800})
    await expect(art).toHaveAttribute('data-surface','portraits/shen-jiahe-1680')
    await expect(art).not.toHaveAttribute('data-drawn','shen-jiahe')
  } finally { releaseWide() }
  await expect(art).toHaveAttribute('data-drawn','shen-jiahe')
  const wide=await stamp()
  await board.locator('button').first().focus()
  await page.keyboard.down('1')
  await expect.poll(()=>position(1)).toBeGreaterThan(15)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(()=>position(1)).toBe(0)
  await page.keyboard.up('1')
  await expect.poll(stamp).toBe(wide)
  await page.keyboard.press('3')
  await expect(page.locator('.melody-panel [role=status]')).toContainText('3 · 4 · 1 · 3')
  expect(await position(3)).toBe(0)
  expect(await stamp()).toBe(wide)
})
