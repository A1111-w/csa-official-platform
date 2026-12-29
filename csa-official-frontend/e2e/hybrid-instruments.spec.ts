import { expect, test, type Locator, type Page } from '@playwright/test'

const epoch=Date.UTC(2026,11,29,5)
test.use({viewport:{width:1366,height:768}})

test.beforeEach(async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.route('**/api/**',route=>{
    const api=new URL(route.request().url()).pathname.split('/api/')[1]
    const code=api==='sys/user/info'?401:200
    return route.fulfill({status:code,json:{code,data:api==='public/member-pages'?{total:0,records:[]}:null}})
  })
})
test.afterEach(async({page})=>{
  expect((await page.pageErrors()).map(e=>e.message)).toEqual([])
})

async function open(page:Page,name:string,mode:'animated'|'quiet'|'budget'='animated'){
  await page.addInitScript(small=>{
    Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>small?2:8})
    Object.defineProperty(navigator,'deviceMemory',{get:()=>small?2:8})
  },mode==='budget')
  if(mode==='quiet')await page.emulateMedia({reducedMotion:'reduce'})
  if(mode==='animated')await page.clock.install({time:new Date(epoch)})
  await page.goto('members/'+name)
  await expect(page.locator('.folio .backdrop')).toHaveAttribute('data-drawn',name)
  await page.locator('.scene-opener').click()
  const panel=page.locator('#play-space')
  await expect(panel.locator('.instruments')).toBeVisible()
  if(mode==='animated')await page.clock.pauseAt(new Date(epoch+3_600_000))
  return panel
}

async function point(item:Locator,x=.5,y=.5){
  const rect=(await item.boundingBox())!
  return {x:rect.x+rect.width*x,y:rect.y+rect.height*y}
}
async function alpha(layer:Locator) {
  return layer.evaluate((el:HTMLCanvasElement)=>{
    const pixels=el.getContext('2d')!.getImageData(0,0,el.width,el.height).data
    let count=0
    for(let k=3;k<pixels.length;k+=4)if(pixels[k]>64)count++
    return count
  })
}
async function offsets(area:Locator) {
  return area.locator('.bm-roller').evaluateAll(nodes=>nodes.map(el=>
    (el as SVGGElement).transform.baseVal.numberOfItems>0
      ? (el as SVGGElement).transform.baseVal.getItem(0).matrix.e : 0))
}

test('the bead transfers motion on its own rail, rebounds and returns to its slot',async({page})=>{
  const panel=await open(page,'cheng-siyuan')
  const beads=panel.locator('.bm-remote')
  const a=await point(beads.nth(1)), b=await point(beads.nth(2))
  await page.mouse.move(a.x,a.y)
  await page.mouse.down()
  await page.mouse.move(a.x+(b.x-a.x)*.40,a.y,{steps:3})
  await page.clock.runFor(110)
  const shift=await offsets(panel)
  expect(shift[1]).toBeGreaterThan(13)
  expect(shift[2]).toBeGreaterThan(2)
  expect(55+shift[2]-shift[1]).toBeGreaterThanOrEqual(41.98)
  expect(shift.slice(5)).toEqual([0,0,0,0,0])
  await expect(panel.locator('.bm-total')).toHaveText('14')
  await page.mouse.up()
  await page.clock.runFor(144)
  expect((await offsets(panel))[1]).toBeLessThan(0)
  await page.clock.runFor(620)
  expect(await offsets(panel)).toEqual(Array(10).fill(0))
  await page.keyboard.press('ArrowRight')
  await page.clock.runFor(54)
  expect((await offsets(panel))[2]).toBeGreaterThan(1)
  await expect(panel.locator('.bm-total')).toHaveText('17')
  await page.clock.runFor(640)
  const crank=await point(panel.locator('.crank'))
  await page.mouse.click(crank.x,crank.y)
  await page.clock.runFor(65)
  expect(await alpha(panel.locator('.bm-grip'))).toBeGreaterThan(3500)
  await expect(panel.locator('.bm-target strong')).toHaveText('15')
  await page.clock.runFor(900)
  expect(await alpha(panel.locator('.bm-grip'))).toBe(0)
})

test('fold or keyboard input during a sweep releases the captured pointer',async({page})=>{
  const panel=await open(page,'cheng-siyuan')
  const a=await point(panel.locator('.bm-remote').first())
  const b=await point(panel.locator('.bm-remote').nth(4))
  await page.mouse.move(a.x,a.y)
  await page.mouse.down()
  await page.mouse.move(b.x,b.y,{steps:5})
  await expect(panel.locator('.bm-total')).toHaveText('20')
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await page.clock.runFor(220)
  await page.keyboard.press('Enter')
  await expect(panel.locator('.bm-total')).toHaveText('12')
  expect(await offsets(panel)).toEqual(Array(10).fill(0))
  await page.mouse.move(a.x,a.y)
  await page.mouse.down()
  await page.mouse.move(b.x,b.y,{steps:5})
  await page.keyboard.press('ArrowLeft')
  await page.mouse.move(a.x,a.y)
  await page.mouse.up()
  await expect(panel.locator('.bm-total')).toHaveText('19')
})

test('the dial, cursor and waveform agree after a turn, a preset and a native range key',async({page})=>{
  const panel=await open(page,'xu-peining')
  const dial=panel.locator('.dial'), range=panel.locator('input')
  const start=await point(dial,.5,.25),end=await point(dial,.77,.5)
  await page.mouse.move(start.x,start.y)
  await page.mouse.down()
  await page.mouse.move(end.x,end.y,{steps:8})
  const value=Number(await range.inputValue())
  expect(value).toBeGreaterThan(998)
  const angle=()=>panel.locator('.knob-mark').evaluate((el:SVGGraphicsElement)=>el.transform.baseVal.getItem(0).angle)
  expect(await angle()).toBeCloseTo((value-980)*1.35,3)
  expect(await alpha(panel.locator('.knob-brass'))).toBeGreaterThan(4000)
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await page.mouse.up()
  await expect(range).toHaveValue('943')
  expect(await alpha(panel.locator('.knob-brass'))).toBe(0)
  const preset=await point(panel.locator('.preset').first())
  await page.mouse.click(preset.x,preset.y)
  await page.clock.runFor(60)
  expect(await angle()).toBeGreaterThan(-128.25)
  expect(await angle()).toBeLessThan(-49.95)
  await page.clock.runFor(640)
  await expect(range).toHaveValue('885')
  expect(await angle()).toBeCloseTo(-128.25,3)
  const signal=()=>panel.locator('.wave').evaluate((el:SVGPolylineElement)=>
    [...el.points].every(pt=>Math.abs(pt.y)===10))
  expect(await signal()).toBe(true)
  await range.focus()
  await page.keyboard.press('ArrowRight')
  await page.clock.runFor(600)
  await expect(range).toHaveValue('886')
  expect(await signal()).toBe(false)
  const x=await panel.locator('.station-line').evaluate((el:SVGGraphicsElement)=>el.transform.baseVal.getItem(0).matrix.e)
  expect(x).toBeCloseTo(410+6*.715,3)
})

test('rain strikes the touched water and stops rendering on pause',async({page})=>{
  const panel=await open(page,'gu-mingche')
  const weather=panel.locator('.garden-weather')
  await page.clock.runFor(80)
  await expect(weather).toHaveAttribute('data-density','73')
  const touch=await point(panel.locator('.pond'),.68,.75)
  await page.mouse.click(touch.x,touch.y)
  await page.clock.runFor(140)
  await expect(weather).toHaveAttribute('data-density','139')
  const bright=await weather.evaluate((el:HTMLCanvasElement,p)=>{
    const rect=el.getBoundingClientRect()
    const scale=el.width/rect.width
    const x=(p.x-rect.left)*scale,y=(p.y-rect.top)*scale
    const data=el.getContext('2d')!.getImageData(x-54*scale,y-22*scale,108*scale,44*scale).data
    let n=0
    for(let i=3;i<data.length;i+=4)if(data[i]>165)n++
    return n
  },touch)
  expect(bright).toBeGreaterThan(12)
  const light=await point(panel.getByRole('button',{name:'毛毛雨'}))
  await page.mouse.click(light.x,light.y)
  await page.clock.runFor(70)
  await expect(weather).toHaveAttribute('data-density','29')
  const pause=await point(page.locator('.rail .motion'))
  await page.mouse.click(pause.x,pause.y)
  await page.clock.runFor(90)
  expect(await weather.evaluate((el:HTMLCanvasElement)=>el.width)).toBe(1)
  await expect(panel.locator('.rain').first()).toHaveCSS('animation-name','none')
  await page.mouse.click(pause.x,pause.y)
  await page.clock.runFor(90)
  await expect(weather).toHaveAttribute('data-density','29')
  await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}))
  await expect(weather).not.toBeInViewport()
  await expect(weather).toHaveAttribute('width','1')
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
  await expect(weather).toBeInViewport()
  await expect(weather).not.toHaveAttribute('width','1')
  await page.clock.runFor(90)
  await expect(weather).toHaveAttribute('data-density','29')
})

test.describe('phone input',()=>{
  test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
  test('cancelling touch rolls both instruments back before the next tap',async({page})=>{
    const panel=await open(page,'cheng-siyuan')
    const beads=panel.locator('.bm-remote')
    const a=await point(beads.first()), b=await point(beads.nth(4))
    const cdp=await page.context().newCDPSession(page)
    try{
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a]})
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[b]})
      await page.clock.runFor(70)
      await expect(panel.locator('.bm-total')).toHaveText('20')
      await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
      await expect(panel.locator('.bm-total')).toHaveText('12')
      expect(await offsets(panel)).toEqual(Array(10).fill(0))
      await page.touchscreen.tap(b.x,b.y)
      await expect(panel.locator('.bm-total')).toHaveText('20')
      await page.goto('members/xu-peining')
      await page.locator('.scene-opener').tap()
      const knob=panel.locator('.dial')
      await expect(knob).toBeVisible()
      const rim=await point(knob,.88,.5)
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[rim]})
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:rim.x,y:rim.y-48}]})
      await expect(panel.locator('input')).not.toHaveValue('943')
      await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
      await expect(panel.locator('input')).toHaveValue('943')
      await expect(page.locator('.portrait')).toHaveClass(/playing/)
    }finally{await cdp.detach()}
  })

  test('quiet mode preserves native selection without shifting the painted beads',async({page})=>{
    const panel=await open(page,'cheng-siyuan','quiet')
    await panel.locator('.bm-remote').nth(4).tap()
    await expect(panel.locator('.bm-total')).toHaveText('20')
    expect(await offsets(panel)).toEqual(Array(10).fill(0))
    await panel.locator('.crank').tap()
    await expect(panel.locator('.bm-target strong')).toHaveText('15')
    expect(await alpha(panel.locator('.bm-grip'))).toBe(0)
  })

  test('the low power fallback keeps water, radio presets and buttons usable',async({page})=>{
    const panel=await open(page,'gu-mingche','budget')
    await panel.locator('.west-bank').tap({position:{x:34,y:90}})
    await expect(panel.getByRole('button',{name:'大阵雨'})).toHaveAttribute('aria-pressed','true')
    expect(await panel.locator('.garden-weather').evaluate((el:HTMLCanvasElement)=>el.width)).toBe(1)
    await page.goto('members/xu-peining')
    await page.locator('.scene-opener').tap()
    await panel.locator('.preset').nth(2).tap()
    await expect(panel.locator('input')).toHaveValue('1035')
    await expect(panel.locator('.readout')).toContainText('深夜空列表')
    expect(await alpha(panel.locator('.knob-brass'))).toBe(0)
  })
})
