import { test,expect,type Page } from '@playwright/test'
import { stationFixture } from './orbit-fixture'

async function start(page: Page, width=1440, height=900,quiet=true) {
  await page.setViewportSize({width,height})
  await page.emulateMedia({reducedMotion:quiet?'reduce':'no-preference'})
  await page.goto('https://orbit.invalid/')
  await expect(page.locator('#island')).toHaveAttribute('data-resolved','1536x1024')
}
async function inspect(page: Page, kind='model') {
  await page.getByRole('button',{name:'近看观测站'}).click()
  const dialog=page.getByRole('dialog',{name:'悬浮观测站'})
  await expect(dialog).toHaveAttribute('data-render',kind,{timeout:15000})
  await expect(dialog.locator('[data-instrument]')).toHaveCount(6)
  return dialog
}
function instrument(page: Page, id:string) {
  return page.locator('#instruments [data-instrument="'+id+'"]')
}
async function screenPoint(page:Page,dx:number,dy:number){
  const box=(await page.locator('#turntable').boundingBox())!
  const k=Math.min(box.width,box.height)
  return {x:box.x+box.width/2+k*dx,y:box.y+box.height/2+k*dy}
}

test('the real station rotates on keyboard input, accepts direct equipment hits and shares its state',async ({page})=>{
  const unexpected=await stationFixture(page)
  await start(page)
  const dialog=await inspect(page)
  const panel=page.locator('#turntable')
  const readout=page.locator('#instrument-status')
  await expect(page.locator('#leave-orbit')).toBeFocused()
  const initial=await panel.screenshot()
  await panel.press('ArrowRight')
  await panel.press('ArrowRight')
  await panel.press('+')
  await expect.poll(async()=>initial.equals(await panel.screenshot())).toBe(false)
  await panel.press('Home')
  await page.locator('#home-pose').focus()
  await expect.poll(async()=>initial.equals(await panel.screenshot())).toBe(true)
  // Deliberate points in actual projected triangles. No transparent overlay.
  for(const [id,x,y] of [
    ['door',.096,.028],['console',-.129,-.006],['tower',-.032,-.332],['dome',.157,-.196],['power',-.017,.414],
  ] as const){
    const at=await screenPoint(page,x,y)
    await page.mouse.move(at.x,at.y)
    await expect(instrument(page,id)).toHaveAttribute('data-highlight','')
    await page.mouse.click(at.x,at.y)
    await expect(instrument(page,id)).toHaveAttribute('data-chosen','')
  }
  await expect(instrument(page,'power')).toHaveAttribute('aria-pressed','false')
  await instrument(page,'tower').click()
  await expect(readout).toHaveText(/恢复供电/)
  await expect(page.locator('#bearing')).toHaveText(/待机/)
  await instrument(page,'door').click()
  await instrument(page,'door').click()
  await expect(readout).toHaveText(/走廊灯已关闭/)
  await instrument(page,'power').click()
  await expect(page.locator('#bearing')).toHaveText(/100%/)
  await instrument(page,'tower').click()
  await expect(readout).toHaveText(/已接收.*100%/)
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(page.locator('#inspect')).toBeFocused()
  await expect(page.locator('.station-pad[data-part=door]')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.station-pad[data-part=dome]')).toHaveAttribute('aria-pressed','false')
  await page.locator('.station-pad[data-part=door]').click()
  await inspect(page)
  await expect(instrument(page,'door')).toHaveAttribute('aria-pressed','false')
  await expect(instrument(page,'dome')).toHaveAttribute('aria-pressed','false')
  await page.locator('#leave-orbit').click()
  await expect(page.locator('#inspect')).toBeFocused()
  expect(unexpected).toEqual([])
  expect(await page.pageErrors()).toEqual([])
})

test('dragging the receiver and using the trim control adjust the same relay',async({page})=>{
  await stationFixture(page)
  await start(page,1440,900,false)
  await inspect(page)
  const at=await screenPoint(page,-.178,-.176)
  await page.mouse.move(at.x,at.y)
  await expect(instrument(page,'dish')).toHaveAttribute('data-highlight','')
  await page.mouse.down()
  await page.mouse.move(at.x+120,at.y,{steps:4})
  await page.mouse.up()
  await expect(page.locator('#elevation')).toHaveValue('3')
  await instrument(page,'tower').click()
  await expect(page.locator('#instrument-status')).toHaveText(/未锁定卫星/)
  await page.locator('#elevation').press('End')
  await expect(page.locator('#elevation')).toHaveValue('63')
  await page.locator('#lock-signal').click()
  await instrument(page,'tower').click()
  await expect(page.locator('#instrument-status')).toHaveText(/卫星已接收.*100%/)
  await page.locator('#leave-orbit').click()
  await expect(page.locator('[data-part=dish]')).toHaveAttribute('aria-description',/100%/)
  await page.locator('[data-part=dish]').press('ArrowRight')
  await expect(page.locator('.station-pads')).toHaveAttribute('data-renderer','webgl')
  await page.locator('[data-part=dish]').press('Home')
  await expect(page.locator('[data-part=dish]')).toHaveAttribute('aria-description',/100%/)
  expect(await page.pageErrors()).toEqual([])
})

test('the close-up handles touch, pinch, cancellation and a landscape resize',async({browser})=>{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2})
  await stationFixture(page)
  await start(page,390,844)
  await inspect(page)
  const cdp=await page.context().newCDPSession(page)
  const panel=page.locator('#turntable')
  const before=await panel.screenshot()
  const touch=(dy:number)=>[1,2].map(id=>({x:id===1?154-dy:232+dy,y:328,id}))
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:touch(0)})
  for(let i=1;i<5;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:touch(8*i)})
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await expect.poll(async()=>before.equals(await panel.screenshot())).toBe(false)
  await expect(page.locator('[data-chosen]')).toHaveCount(0)
  await page.locator('#home-pose').tap()
  await expect.poll(async()=>before.equals(await panel.screenshot())).toBe(true)
  const at=await screenPoint(page,-.178,-.176)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...at,id:1}]})
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...at,x:at.x+61,id:1}]})
  await expect(page.locator('#elevation')).not.toHaveValue('37')
  await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
  await expect(page.locator('#elevation')).toHaveValue('37')
  await page.setViewportSize({width:844,height:390})
  for(const device of ['tower','door','power','dome','console','dish']){
    await instrument(page,device).tap()
    await expect(instrument(page,device)).toHaveAttribute('data-chosen','')
  }
  await page.locator('#leave-orbit').tap()
  await expect(page.locator('#inspect')).toBeVisible()
  expect(await page.pageErrors()).toEqual([])
  await page.close()
})

for(const why of ['unsupported','unavailable','lost']){
  test('the fallback keeps all commands and zoom after WebGL becomes '+why,async({page})=>{
    await stationFixture(page)
    if(why==='unsupported')await page.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext
      Object.defineProperty(HTMLCanvasElement.prototype,'getContext',{value:function(...args: unknown[]){
        return args[0]==='webgl2'?null:Reflect.apply(original,this,args)
      }})
    })
    if(why==='unavailable')await page.route('**/optics/viewer.js',route=>route.abort())
    await start(page,360,730)
    const dialog=await inspect(page,why==='lost'?'model':'still')
    if(why==='lost'){
      await page.locator('#turntable').focus()
      await page.locator('#turntable').evaluate(el=>
        (el as HTMLCanvasElement).getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext())
      await expect(dialog).toHaveAttribute('data-render','still')
      await expect(page.locator('#turntable')).toBeFocused()
    }
    const art=page.locator('.station-preview')
    await expect(art).toBeVisible()
    const before=await art.screenshot()
    await instrument(page,'door').click()
    await expect(instrument(page,'door')).toHaveAttribute('aria-pressed','true')
    await expect.poll(async()=>before.equals(await art.screenshot())).toBe(false)
    const open=await art.screenshot()
    await page.locator('#orbit-zoom-in').click()
    await expect.poll(async()=>open.equals(await art.screenshot())).toBe(false)
    await page.keyboard.press('Escape')
    await expect(page.locator('#inspect')).toBeFocused()
    if(why==='lost')await inspect(page)
    if(why==='unsupported'){
      await page.emulateMedia({reducedMotion:'no-preference'})
      await page.locator('[data-part=dish]').press('ArrowRight')
      const files=await page.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name))
      expect(files.filter(n=>n.includes('/optics/')||n.includes('/vendor/'))).toEqual([])
    }
    expect(await page.pageErrors()).toEqual([])
  })
}

test('short landscapes keep the relay feedback visible without scrolling the tools',async({page})=>{
  await stationFixture(page)
  await start(page,568,320)
  await inspect(page)
  await instrument(page,'tower').click()
  const status=page.locator('#instrument-status')
  await expect(status).toHaveText(/卫星已接收/)
  await expect(status).toBeInViewport({ratio:1})
  const a=(await status.boundingBox())!,b=(await page.locator('#home-pose').boundingBox())!
  expect(a.x+a.width<=b.x||a.y>=b.y+b.height).toBe(true)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth)).toBe(true)
})
