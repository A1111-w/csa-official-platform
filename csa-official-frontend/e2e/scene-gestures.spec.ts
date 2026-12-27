import { expect, test, type Locator, type Page } from '@playwright/test'

type Point = { x:number, y:number }

const cast = [
  'wang-yuwei','lin-zhiyuan','chen-yingxue','zhou-baichuan','xu-peining','he-yishan',
  'luo-yuhang','gu-mingche','shen-jiahe','tang-yuqing','jiang-shuning','cheng-siyuan',
]

test.use({ viewport:{width:1366,height:768} })

test.beforeEach(async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.route('**/api/**', route=>{
    const path=new URL(route.request().url()).pathname.split('/api/')[1]
    const code=path==='sys/user/info'?401:200
    return route.fulfill({status:code,json:{code,data:path==='public/member-pages'?{total:0,records:[]}:null}})
  })
})

test.afterEach(async({page})=>{
  expect((await page.pageErrors()).map(error=>error.message)).toEqual([])
})

async function open(page:Page,slug:string) {
  await page.goto('members/'+slug)
  await expect(page.locator('.folio .backdrop')).toHaveAttribute('data-drawn',slug)
  if(slug!=='wang-yuwei') {
    await page.locator('.scene-opener').click()
    await expect(page.locator('#play-space .instruments')).toBeVisible()
  }
  await page.evaluate(()=>document.fonts.ready)
  return page.locator('#play-space')
}

async function point(target:Locator,x=.5,y=.5):Promise<Point> {
  const r=(await target.boundingBox())!
  return {x:r.x+r.width*x,y:r.y+r.height*y}
}

async function drag(page:Page,...path:Point[]) {
  await page.mouse.move(path[0].x,path[0].y)
  await page.mouse.down()
  for(const {x,y} of path.slice(1))await page.mouse.move(x,y,{steps:7})
  await page.mouse.up()
}

// A genuine browser touch stream exercises touch-action, implicit capture and
// pointercancel. Synthetic DOM pointer events cannot scroll the page.
async function swipe(page:Page,from:Point,to:Point) {
  const session=await page.context().newCDPSession(page)
  try {
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]})
    for(let i=1;i<=8;i++) {
      const x=from.x+(to.x-from.x)*i/8,y=from.y+(to.y-from.y)*i/8
      await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y}]})
    }
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  } finally { await session.detach() }
}

test('a stroke across the blade registers once and the attack button is still available',async({page})=>{
  await open(page,'wang-yuwei')
  const art=page.locator('.painting')
  await drag(page,await point(art,.52,.6),await point(art,.75,.44))
  await expect(page.locator('.damage')).toHaveText('BUG −1')
  await page.locator('.attack').press('Enter')
  await expect(page.locator('.damage')).toContainText('2 连斩')
  await page.locator('.smith-open').click()
  await expect(page.getByRole('dialog',{name:'铸剑炉'})).toBeVisible()
})

test('the lantern sets a guess, the pavilion submits it and the winter gear toggles',async({page})=>{
  const trail=await open(page,'lin-zhiyuan')
  const lamp=trail.locator('.trail-range')
  await drag(page,await point(lamp,.5,.65),await point(lamp,.91,.65))
  await expect(trail.locator('input')).toHaveValue('31')
  await trail.locator('.cabin').click()
  await expect(trail.getByRole('status')).toContainText(/31 大了|就是 31！/)
  const mountain=await open(page,'zhou-baichuan')
  const gear=mountain.locator('.backpack-item')
  for(const index of [0,2,3])await gear.nth(index).click()
  await expect(mountain.getByRole('status')).toContainText('登顶')
  await gear.first().click()
  await expect(mountain.locator('.pack button').first()).toHaveAttribute('aria-pressed','false')
})

test('stickers can be dropped, moved, recoloured and discarded outside the phone',async({page})=>{
  const art=await open(page,'chen-yingxue')
  const frame=art.locator('.scene-art')
  const bin=art.locator('.sticker-bin')
  await drag(page,await point(bin.last()),await point(frame,.93,.84))
  await expect(art.locator('.print')).toHaveCount(0)
  await drag(page,await point(bin.first()),await point(frame,500/720,150/360))
  const sticker=art.locator('.stuck')
  await expect(sticker).toHaveCount(1)
  const dest=await point(frame,533/720,199/360)
  await drag(page,await point(sticker),dest)
  const final=await point(sticker)
  expect(Math.hypot(final.x-dest.x,final.y-dest.y)).toBeLessThan(3)
  const ink=await sticker.locator('.print').getAttribute('fill')
  await sticker.click()
  await expect(sticker.locator('.print')).not.toHaveAttribute('fill',ink!)
  await bin.nth(1).click()
  await expect(art.locator('.print')).toHaveCount(2)
})

test('the aerial, screen, presets, dial and fine tuning buttons share one frequency',async({page})=>{
  const radio=await open(page,'xu-peining')
  const level=radio.locator('input')
  const tip=await point(radio.locator('.antenna circle').nth(1))
  await drag(page,tip,{x:tip.x-22,y:tip.y-8})
  expect(Number(await level.inputValue())).toBeGreaterThan(943)
  await radio.locator('.antenna').click()
  await expect(radio.locator('.readout')).not.toContainText('正在寻台')
  const receiver=radio.locator('.receiver')
  await drag(page,await point(receiver,.28),await point(receiver,.72))
  const value=Number(await level.inputValue())
  expect(value).toBeGreaterThan(1000)
  const knob=radio.locator('.dial')
  await drag(page,await point(knob,.50,.25),await point(knob,.69,.32),await point(knob,.75,.5))
  expect(Number(await level.inputValue())).toBeGreaterThan(value)
  await knob.click()
  await expect(radio.locator('.readout')).not.toContainText('正在寻台')
  const station=radio.locator('.preset')
  await station.first().click()
  await expect(level).toHaveValue('885')
  await station.nth(4).click()
  await expect(level).toHaveValue('886')
  await station.nth(3).click()
  await expect(level).toHaveValue('885')
})

test('the crane takes a note, a thrown envelope takes another, and folding cancels a drag',async({page})=>{
  const desk=await open(page,'he-yishan')
  const input=desk.getByRole('textbox')
  await input.fill('今天也见到了你')
  await desk.locator('.crane').click()
  await expect(desk.getByRole('status')).toContainText('今天也见到了你')
  await input.fill('下一次')
  const launch=await point(desk.locator('.mail'))
  await drag(page,launch,{x:launch.x+20,y:launch.y-65})
  await expect(desk.getByRole('status')).toContainText('第 2 只，带走了「下一次」')
  await input.fill('保留在这里')
  await page.mouse.move(launch.x,launch.y)
  await page.mouse.down()
  await page.mouse.move(launch.x,launch.y-80)
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await page.locator('.scene-opener').click()
  await expect(input).toHaveValue('保留在这里')
})

test('turning and tapping the telescope brings three charts into focus',async({page})=>{
  const sky=await open(page,'luo-yuhang')
  const rim=sky.locator('.focus-rim')
  const lens=sky.locator('.focus-ring')
  await drag(page,await point(rim,.5,.07),await point(rim,.81,.19),await point(rim,.93,.5))
  expect(Number(await sky.locator('input').inputValue())).toBeGreaterThan(30)
  for(const name of ['北斗七星','仙后座','猎户座']) {
    await lens.click()
    await expect(sky.getByRole('status')).toContainText(name)
    await lens.click()
    await expect(sky.getByRole('status')).not.toContainText(name)
  }
})

test('the pond and clock tower respond separately and the hourglass starts and stops',async({page})=>{
  const garden=await open(page,'gu-mingche')
  const pond=garden.locator('.pond')
  await pond.click()
  await expect(garden.getByRole('button',{name:'大阵雨'})).toHaveAttribute('aria-pressed','true')
  await drag(page,await point(pond,.75),await point(pond,.18))
  await expect(garden.getByRole('button',{name:'毛毛雨'})).toHaveAttribute('aria-pressed','true')
  await garden.locator('.bell').click()
  if(await page.evaluate(()=>typeof AudioContext==='function')) {
    await expect(garden.getByRole('button',{name:'关掉雨声'})).toBeVisible()
    await garden.locator('.bell').click()
  } else await expect(garden.getByRole('status')).toContainText('没有打开声音')
  const timer=await open(page,'tang-yuqing')
  const glass=timer.locator('.glass-trigger')
  await glass.click()
  await expect(timer.locator('.stopwatch')).toHaveText('停！')
  await glass.click()
  await expect(timer.getByRole('status')).toContainText('用了')
})

test('the café accepts ingredients only in the cup and serves the chosen recipe',async({page})=>{
  const shop=await open(page,'jiang-shuning')
  const milk=shop.locator('.ingredient').nth(1)
  await drag(page,await point(milk),await point(shop.locator('.scene-art'),.72,.25))
  await expect(shop.getByRole('status')).toContainText('乌龙')
  await drag(page,await point(milk),await point(shop.locator('.counter')))
  await shop.locator('.ingredient').last().click()
  await expect(shop.getByRole('status')).toContainText('柠檬 + 牛奶')
  await shop.locator('.counter').click()
  await expect(shop.getByRole('status')).toContainText('柠檬奶酪云')
  await shop.locator('.finished-cup').click()
  await expect(shop.locator('.ingredient')).toHaveCount(6)
})

test('a single sweep plays every painted key once, then the crane and keyboard continue the phrase',async({page})=>{
  const song=await open(page,'shen-jiahe')
  const art=song.locator('.melody-art')
  const path=await Promise.all([[800,611],[991,485],[1250,377],[1447,187],[1594,69]]
    .map(([x,y])=>point(art,x/1680,y/840)))
  await drag(page,...path)
  await expect(song.getByRole('status')).toHaveText('1 · 2 · 3 · 4 · 5')
  await expect(song.locator('.keyboard button').last()).toBeFocused()
  await song.locator('.key-crane .key-hit').click()
  await expect(song.locator('.keyboard button').nth(2)).toBeFocused()
  await page.keyboard.press('1')
  await expect(song.getByRole('status')).toHaveText('1 · 2 · 3 · 4 · 5 · 3 · 1')
})

test('both abacus rails can be swept and the crank advances the board',async({page})=>{
  const cabinet=await open(page,'cheng-siyuan')
  const bead=cabinet.locator('.bm-remote')
  await drag(page,await point(bead.first()),await point(bead.nth(4)))
  await expect(cabinet.locator('.bm-total')).toHaveText('20')
  await expect(cabinet.locator('.beads button').nth(4)).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(cabinet.locator('.bm-total')).toHaveText('19')
  await drag(page,await point(bead.nth(4)),await point(bead.nth(1)))
  await drag(page,await point(bead.last()),await point(bead.nth(8)))
  await expect(cabinet.getByRole('status')).toContainText('对上了')
  await cabinet.locator('.crank').click()
  await expect(cabinet.locator('.bm-target strong')).toHaveText('15')
})

test.describe('narrow touch screens',()=>{
  test.use({hasTouch:true,isMobile:true,viewport:{width:320,height:640}})
  test('the full set of objects opens in view and responds without scrolling into place',async({page})=>{
    test.setTimeout(90000)
    const examples=[
      ['.painting','.damage','BUG −1'],['.cabin','.feedback','16'],['.sticker-bin','.feedback','1 / 3'],
      ['.backpack-item','.feedback','3/5'],['.preset','.readout','早八救场'],['.crane','.feedback','第 1 只'],
      ['.focus-ring','.feedback','北斗七星'],['.pond','.feedback','荷叶'],['.key-crane .key-hit','.readout','3'],
      ['.glass-trigger','.stopwatch','停！'],['.counter','.feedback','做好了'],['.bm-remote','.bm-total','20'],
    ]
    for(const [i,slug] of cast.entries()) {
      const panel=await open(page,slug)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),slug).toBe(true)
      const [selector,result,text]=examples[i]
      const loc=(i?panel.locator(selector):page.locator(selector)).nth(i===11?4:0)
      await expect(loc).toBeInViewport({ratio:.95})
      const {x,y}=await point(loc,.5,i===0?.42:.5)
      await page.touchscreen.tap(x,y)
      await expect(i?panel.locator(result):page.locator(result),slug).toContainText(text)
      if(i)await expect(panel.getByRole('status'),slug).toBeInViewport({ratio:.95})
      if(i===8) {
        await expect(panel.getByRole('status')).toHaveText('3')
        await expect(page.locator('.keyboard button').nth(2)).toBeFocused()
        await expect(page.locator('.melody-key[data-key="5"]')).toBeInViewport({ratio:.98})
        await expect(page.locator('.melody-key[data-key="1"]')).toBeInViewport({ratio:.98})
        for(let key=1;key<=5;key++) {
          await panel.locator('.melody-key[data-key="'+key+'"]').tap()
          await expect(panel.locator('.keyboard button').nth(key-1)).toBeFocused()
        }
        await expect(panel.getByRole('status')).toHaveText('3 · 1 · 2 · 3 · 4 · 5')
      }
    }
  })

  test('vertical swipes scroll without selecting, playing or firing the underlying object',async({page})=>{
    test.setTimeout(90000)
    for(const [slug,selector] of [
      ['wang-yuwei','.painting'],['lin-zhiyuan','.trail-range'],['xu-peining','.receiver'],
      ['gu-mingche','.pond'],['shen-jiahe','.key-crane .key-hit'],['cheng-siyuan','.bm-remote:nth-of-type(4)'],
      ['luo-yuhang','.focus-ring'],['he-yishan','.crane'],['shen-jiahe','.keyboard button'],
    ]) {
      const panel=await open(page,slug)
      const target=(slug==='wang-yuwei'?page.locator(selector):panel.locator(selector)).first()
      await expect(target,slug).toBeInViewport()
      const read=()=>page.locator('.instruments,.damage').allTextContents()
      const before=await read()
      const from=await point(target,.64,.56)
      await swipe(page,from,{x:from.x+3,y:from.y-95})
      await expect.poll(()=>page.evaluate(()=>window.scrollY),{message:slug}).toBeGreaterThan(16)
      expect(await read(),slug).toEqual(before)
    }
  })

  test('a short landscape phone shows the keys, backpack and café tray immediately',async({page})=>{
    test.setTimeout(90000)
    for(const [width,height] of [[740,360],[667,375],[568,320]]) {
      await page.setViewportSize({width,height})
      for(const [slug,selector] of [
        ['shen-jiahe','.melody-key'],['zhou-baichuan','.backpack-item'],['jiang-shuning','.ingredient'],
      ]) {
        const panel=await open(page,slug)
        const targets=panel.locator(selector)
        const where=slug+' '+width+'×'+height
        expect(await targets.evaluateAll(all=>all.every(el=>{
          const r=el.getBoundingClientRect()
          return r.top>=0 && r.bottom<=innerHeight && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })),where).toBe(true)
        expect(await page.evaluate(()=>scrollY===0 && document.documentElement.scrollWidth<=innerWidth),where).toBe(true)
        await expect(panel.locator('.instruments'),where).toBeInViewport()
        if(slug==='shen-jiahe') {
          expect(await panel.locator('.keyboard button').evaluateAll(buttons=>buttons.every(button=>{
            const rect=button.getBoundingClientRect()
            return rect.width>=44 && rect.height>=44
          })),where).toBe(true)
          for(let i=4;i>=0;i--) {
            const {x,y}=await point(targets.nth(i))
            await page.touchscreen.tap(x,y)
          }
          await expect(panel.getByRole('status'),where).toHaveText('1 · 2 · 3 · 4 · 5')
        } else {
          const {x,y}=await point(targets.last())
          await page.touchscreen.tap(x,y)
          await expect(panel.getByRole('status'),where).toContainText(slug==='zhou-baichuan'?'1/5':'柠檬')
        }
      }
    }
  })

  test('sideways touch sweeps keep the keys and abacus buttons in sync with their drawings',async({page})=>{
    const song=await open(page,'shen-jiahe')
    const painted=song.locator('.melody-key')
    await swipe(page,await point(painted.last()),await point(painted.first()))
    await expect(song.getByRole('status')).toHaveText('1 · 2 · 3 · 4 · 5')
    await song.getByRole('button',{name:'清空'}).tap()
    await expect(song.getByRole('status')).toHaveText('先试试 1 · 2 · 3 · 5')
    const keys=song.locator('.keyboard button')
    await swipe(page,await point(keys.first()),await point(keys.last()))
    await expect(song.getByRole('status')).toHaveText('1 · 2 · 3 · 4 · 5')
    const cabinet=await open(page,'cheng-siyuan')
    const bead=cabinet.locator('.bm-remote')
    await swipe(page,await point(bead.first()),await point(bead.nth(4)))
    await expect(cabinet.locator('.bm-total')).toHaveText('20')
    await expect(cabinet.locator('.beads button').nth(4)).toHaveAttribute('aria-pressed','true')
    await expect(cabinet.locator('.beads button').nth(4)).toBeFocused()
  })

  test('a vertical start turns a rim or throws a letter only on the draggable part',async({page})=>{
    for(const [slug,selector,initial] of [['xu-peining','.dial','943'],['luo-yuhang','.focus-rim','12']]) {
      const panel=await open(page,slug)
      const rim=await point(panel.locator(selector),.91,.5)
      await swipe(page,rim,{x:rim.x-6,y:rim.y-65})
      await expect(panel.locator('input')).not.toHaveValue(initial)
      expect(await page.evaluate(()=>scrollY)).toBe(0)
    }
    const desk=await open(page,'he-yishan')
    const mail=await point(desk.locator('.mail'))
    await swipe(page,mail,{x:mail.x+8,y:mail.y-53})
    await expect(desk.getByRole('status')).toContainText('第 1 只')
    const shop=await open(page,'jiang-shuning')
    await swipe(page,await point(shop.locator('.ingredient').last()),await point(shop.locator('.counter')))
    await expect(shop.getByRole('status')).toContainText('柠檬 + 乌龙')
    const phone=await open(page,'chen-yingxue')
    await swipe(page,await point(phone.locator('.sticker-bin').first()),await point(phone.locator('.scene-art'),.7,.5))
    await expect(phone.locator('.print')).toHaveCount(1)
  })
})
