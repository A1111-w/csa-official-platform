import { expect, test, type Locator, type Page } from '@playwright/test'

const roster = [
  ['wang-yuwei', '王煜炜'], ['lin-zhiyuan','林知远'], ['chen-yingxue','陈映雪'],
  ['zhou-baichuan','周柏川'], ['xu-peining','许沛宁'], ['he-yishan','何祎珊'],
  ['luo-yuhang','罗昱航'], ['gu-mingche','顾明澈'], ['shen-jiahe','沈嘉禾'],
  ['tang-yuqing','唐予晴'], ['jiang-shuning','蒋书宁'], ['cheng-siyuan','程思源'],
] as const

async function anonymous(page: Page) {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await page.route('**/api/**', route => {
    const path = new URL(route.request().url()).pathname.split('/api/')[1]
    if (route.request().method()!=='GET' || path.includes('resume') || path.startsWith('member-page')) errors.push(path)
    const code = path==='sys/user/info'?401:200
    return route.fulfill({ status:code, json:{code,data:path==='public/member-pages'?{total:0,records:[]}:null} })
  })
  return () => expect(errors).toEqual([])
}

async function open(page: Page, index: number) {
  await page.goto('members/'+roster[index][0])
  const hero = page.locator('.profile .portrait')
  await expect(hero.locator('h1')).toHaveText(roster[index][1])
  await hero.locator('.play-tag').click()
  await expect(hero.locator('#play-space')).toBeFocused()
  const control = hero.locator('.instruments')
  await expect(control).toBeVisible()
  return control
}

const button = (el: Locator, name: string) => el.getByRole('button',{name,exact:true})

for (const width of [320, 846, 1366]) {
  test('all portraits keep their own illustration, three answers and keyboard return at '+width, async ({page}) => {
    test.setTimeout(110000)
    const check = await anonymous(page)
    await page.setViewportSize({width,height:840})
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.goto('members/wang-yuwei')
    const answers = new Set<string>()
    const labels = new Set<string>()
    for (const [i,[slug,name]] of roster.entries()) {
      await expect(page).toHaveURL(new RegExp('members/'+slug+'$'))
      await expect(page.locator('.folio h1')).toHaveText(name)
      await expect(page.getByRole('button',{name:'开启动效'})).toBeVisible()
      if (i) {
        const trigger = page.locator('.scene-opener')
        labels.add((await trigger.innerText()).trim())
        await trigger.focus()
        await page.keyboard.press('Enter')
        const area = page.locator('.instruments')
        await expect(area).toBeVisible()
        const rects = await page.locator('.portrait').evaluate(el => {
          const art = el.querySelector('.scene-art')!.getBoundingClientRect()
          const img = el.querySelector('.backdrop')!.getBoundingClientRect()
          const box = el.querySelector('.instruments')!.getBoundingClientRect()
          return { aligned:['x','y','width','height'].every(key =>
            Math.abs(art[key as keyof DOMRectReadOnly] as number - (img[key as keyof DOMRectReadOnly] as number)) < 1),
            inFrame:box.left>=0 && box.right<=window.innerWidth && el.scrollWidth<=el.clientWidth+1 }
        })
        expect(rects,slug).toEqual({aligned:true,inFrame:true})
        await page.keyboard.press('Escape')
        await expect(trigger).toBeFocused()
        await expect(area).toHaveCount(0)
      }
      const topics = page.locator('.topics button')
      await expect(topics).toHaveCount(3)
      for (const question of await topics.all()) {
        expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44)
        await question.click()
        await expect(question).toHaveAttribute('aria-expanded','true')
        answers.add((await page.locator('#aside-answer p').innerText()).trim())
      }
      await topics.last().click()
      await expect(page.locator('#aside-answer')).toBeEmpty()
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),slug).toBe(true)
      await page.getByRole('link',{name:/下一位 ·/}).click()
    }
    await expect(page.locator('.forge h1')).toHaveText('王煜炜')
    expect(labels.size).toBe(11)
    expect(answers.size).toBe(36)
    check()
  })
}

test('a slow or failed scene keeps the introduction usable and offers a fresh load', async ({page}) => {
  const check = await anonymous(page)
  let release!: () => void
  const blocked = new Promise<void>(done => { release = done })
  await page.route(/\/LanternTrail(?:\.vue|-[\w-]+\.js)(?:\?.*)?$/, async route => {
    await blocked
    await route.abort()
  }, {times:1})
  await page.goto('members/lin-zhiyuan')
  await page.locator('.play-tag').click()
  try {
    await expect(page.locator('.scene-pending')).toHaveText('正在打开互动…')
  } finally { release() }
  const retry = page.getByRole('button',{name:'刷新重试'})
  await expect(retry).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(retry).not.toBeVisible()
  await expect(page.locator('.lead')).toBeVisible()
  await page.locator('.play-tag').click()
  await Promise.all([page.waitForEvent('framenavigated', frame => frame===page.mainFrame()),retry.click()])
  await page.locator('.play-tag').click()
  await expect(page.locator('.instruments')).toBeVisible()
  check()
})

test('system reduced motion starts quiet, manual motion is scoped and the effect is reversible',async({page})=>{
  const check=await anonymous(page)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('members')
  await page.getByRole('searchbox').fill('听雨')
  await page.getByRole('link',{name:'查看顾明澈的个人主页'}).click()
  const first = page.locator('.rain').first()
  await expect(first).toHaveCSS('animation-name','none')
  await page.getByRole('button',{name:'开启动效'}).click()
  await expect.poll(()=>first.evaluate(el=>el.getAnimations().some(a=>a.playState==='running'))).toBe(true)
  await page.getByRole('button',{name:'暂停动效'}).click()
  await expect(first).toHaveCSS('animation-name','none')
  await page.locator('.rail a').first().click()
  await expect(page.getByRole('searchbox')).toHaveValue('听雨')
  await expect(page.locator('.postcard')).toHaveCount(1)
  check()
})

test('a blade combines a material and an edge and persists across strikes only on this visit',async({page})=>{
  const check = await anonymous(page)
  // Make the two-second combo boundary independent of the browser driver's speed.
  const clockStart = new Date('2026-12-21T07:00:00Z')
  await page.clock.install({ time: clockStart })
  await page.goto('members/wang-yuwei')
  const opener = page.getByRole('button',{name:'打开铸剑炉'})
  await opener.click()
  const smith=page.getByRole('dialog',{name:'铸剑炉'})
  expect(await smith.locator('button').evaluateAll(els=>els.every(el=>el.getBoundingClientRect().height>=44))).toBe(true)
  await button(smith,'寒魄').click()
  await button(smith,'双锋 · 交叉斩').click()
  await expect(smith.getByRole('status')).toContainText('寒魄双锋')
  await page.clock.pauseAt(new Date(clockStart.getTime()+3600000))
  await button(smith,'铸好，试一刀').click()
  await expect(smith).toBeHidden()
  await expect(opener).toContainText('寒魄双锋')
  await expect(page.locator('.damage')).toContainText('寒魄双锋')
  await page.clock.fastForward(420)
  await page.getByRole('button',{name:'一刀斩 BUG'}).click()
  await expect(page.locator('.damage')).toContainText('2 连斩')
  await page.clock.fastForward(2000)
  await expect(page.locator('.damage')).toHaveCount(0)
  await page.clock.resume()
  await opener.click()
  await button(smith,'流萤').click()
  await page.keyboard.press('Escape')
  await expect(smith).toBeHidden()
  await expect(opener).toContainText('寒魄双锋')
  await expect(page.locator('.chest')).toBeVisible()
  await page.reload()
  await expect(opener).toContainText('铸剑炉')
  check()
})

test('choosing the middle always lights the path, stickers can be changed and the snow pack has a solution',async({page})=>{
  const check = await anonymous(page)
  const find = await open(page,1)
  for (let i=0;i<5;i++) {
    const guess = find.getByRole('button',{name:/^猜 /})
    if (!await guess.count()) break
    await guess.click()
  }
  await expect(find).toContainText('山顶的灯')
  await button(find,'再藏一个数').click()
  await expect(find).toContainText('还剩 5 次')
  const art = await open(page,2)
  for (const id of ['猫爪','闪电','樱花']) await button(art,id).click()
  await expect(page.locator('.print')).toHaveCount(3)
  const fill = await page.locator('.print').first().getAttribute('fill')
  await button(art,'换个色').click()
  await expect(page.locator('.print').first()).not.toHaveAttribute('fill',fill!)
  await button(art,'撤掉一张').click()
  await expect(page.locator('.print')).toHaveCount(2)
  const pack = await open(page,3)
  for (const id of ['羽绒服','热可可','暖贴','绒帽']) await pack.getByRole('button',{name:new RegExp(id)}).click()
  await expect(pack).toContainText('多了 2 格')
  await pack.getByRole('button',{name:/热可可/}).click()
  await expect(pack).toContainText('登顶')
  check()
})

test('radio wraps, the crane treats text as plain text and focusing resolves each star chart',async({page})=>{
  const check = await anonymous(page)
  const dial = await open(page,4)
  for (const id of ['超时茶水间','深夜空列表','早八救场']) {
    await button(dial,'搜下一个台').click()
    await expect(dial).toContainText(id)
  }
  await button(dial,'调高频率').click()
  await expect(dial).toContainText('88.6')
  const wish = await open(page,5)
  const field = wish.getByRole('textbox')
  await field.fill('   ')
  await expect(button(wish,'放飞')).toBeDisabled()
  await field.fill('给 <b>明天</b> 的我')
  await field.press('Enter')
  await expect(wish.getByRole('status')).toContainText('给 <b>明天</b> 的我')
  await expect(wish.locator('b')).toHaveCount(0)
  await button(wish,'清空便签').click()
  await expect(wish).not.toContainText('明天</b>')
  const lens = await open(page,6)
  for (const id of ['北斗七星','仙后座','猎户座']) {
    await button(lens,'自动对焦').click()
    await expect(lens).toContainText(id)
    await lens.getByRole('button',{name:/换张星图/}).click()
    await expect(lens).not.toContainText(id)
  }
  check()
})

test('instrument audio is opt-in even with background music disabled, and closes on scroll, fold and navigation',async({page})=>{
  const check = await anonymous(page)
  // Allow the entire illustration to scroll away, even on a tall desktop.
  await page.setViewportSize({width:1250,height:660})
  await page.addInitScript(()=>{
    // Isolate the foreground synthesizers from the independent music player.
    localStorage.setItem('csa.desk.music.v1', JSON.stringify({enabled:false,volume:24}))
    if (typeof AudioContext !== 'function') return
    const registry: AudioContext[]=[]
    Object.assign(window,{__list:registry,AudioContext:class extends AudioContext {
      constructor() { super(); registry.push(this) }
    }})
  })
  const states = () => page.evaluate(()=>(window as unknown as {__list:AudioContext[]}).__list.map(c=>c.state))
  const rain=await open(page,7)
  await button(rain,'毛毛雨').click()
  if (!await page.evaluate(() => typeof AudioContext === 'function')) {
    await button(rain,'打开雨声').click()
    await expect(rain).toContainText('浏览器没有打开声音')
    await button(rain,'大阵雨').click()
    await expect(button(rain,'大阵雨')).toHaveAttribute('aria-pressed','true')
    const silentKeys=await open(page,8)
    await button(silentKeys,'Do 1').click()
    await expect(silentKeys).toContainText('声音不可用')
    await button(silentKeys,'Do 1').focus()
    await page.keyboard.press('3')
    await expect(silentKeys.getByRole('status')).toHaveText('1 · 3')
    await button(silentKeys,'回放旋律').click()
    await expect(button(silentKeys,'停止回放')).toBeVisible()
    check()
    return
  }
  expect(await states()).toEqual([])
  await button(rain,'打开雨声').click()
  await expect.poll(states).toEqual(['running'])
  await button(rain,'大阵雨').click()
  await expect(rain).toContainText('荷叶')
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight))
  await expect.poll(states).toEqual(['closed'])
  await page.locator('.portrait').scrollIntoViewIfNeeded()
  await button(rain,'打开雨声').click()
  await expect.poll(states).toEqual(['closed','running'])
  await page.getByRole('button',{name:'收起互动'}).click()
  await expect.poll(states).toEqual(['closed','closed'])
  const keys=await open(page,8)
  await button(keys,'Do 1').click()
  await button(keys,'Do 1').focus()
  for (const key of '2312354321') await page.keyboard.press(key)
  await expect(keys.getByRole('status')).toHaveText('1 · 2 · 3 · 5 · 4 · 3 · 2 · 1')
  await button(keys,'回放旋律').click()
  await expect(button(keys,'停止回放')).toBeVisible()
  await page.getByRole('link',{name:/下一位 · 唐予晴/}).click()
  await expect(page.locator('h1')).toHaveText('唐予晴')
  await expect.poll(states).toEqual(['closed'])
  check()
})

test('time trial, nine recipes and three solvable bead boards', async({page})=>{
  const check=await anonymous(page)
  const timer=await open(page,9)
  await button(timer,'开始计时').click()
  await button(timer,'停！').click()
  await expect(timer).toContainText('本页最佳误差')
  await button(timer,'再来一次').click()
  await page.keyboard.press('Escape')
  await page.locator('.play-tag').click()
  await expect(button(timer,'再来一次')).toBeVisible()
  const desk=await open(page,10)
  const recipes = new Set<string>()
  for (const base of ['乌龙','牛奶','美式']) {
    for (const extra of ['桂花','薄荷','柠檬']) {
      await button(desk,base).click()
      await button(desk,extra).click()
      await button(desk,'出杯').click()
      recipes.add(await desk.getByRole('status').innerText())
    }
  }
  expect(recipes.size).toBe(9)
  const beads=await open(page,11)
  for (const [up,down] of [['3','7'],['7','8'],['5','13']]) {
    await button(beads.getByRole('group',{name:'上排'}),up).click()
    await button(beads.getByRole('group',{name:'下排'}),down).click()
    await expect(beads).toContainText('对上了')
    await beads.getByRole('button',{name:/换一盘/}).click()
  }
  check()
})

test('every member has nonblocking, theme-specific feedback on the actual controls', async ({page}) => {
  test.setTimeout(85000)
  const check = await anonymous(page)
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.addInitScript(() => {
    document.addEventListener('animationstart',event => {
      if (!(event.target instanceof Element)) return
      const trace=event.target.closest<HTMLElement>('.studio-trace')
      if (trace && getComputedStyle(trace).pointerEvents==='none') document.body.dataset.lastEffect=trace.dataset.shape
    })
  })
  const cases = [
    ['.pick button','forge'],['.go','light'],['.choices button','flower'],['.pack button','snow'],
    ['.go','signal'],['div.choices button','paper'],['.choices button','star'],['.choices button','water'],
    ['.keyboard button','note'],['.stopwatch','sand'],['.choices button','heart'],['.beads button','pixel'],
  ]
  for (const [i,[selector,shape]] of cases.entries()) {
    let area:Locator
    if (!i) {
      await page.goto('members/'+roster[0][0])
      await page.locator('.smith-open').click()
      area=page.locator('dialog.smith[open]')
    } else {
      area=await open(page,i)
      if (shape!=='pixel') await expect(page.locator('.play-title .player-emblem')).toHaveCount(1)
    }
    await expect(page.locator('.studio-trace')).toHaveCount(0)
    await page.evaluate(() => delete document.body.dataset.lastEffect)
    const target = area.locator(selector).first()
    const box = await target.boundingBox()
    expect(box!.width,shape).toBeGreaterThanOrEqual(44)
    expect(box!.height,shape).toBeGreaterThanOrEqual(44)
    await target.click()
    await expect(page.locator('body')).toHaveAttribute('data-last-effect',shape)
    await page.keyboard.press('Escape')
    await expect(page.locator('.studio-trace,.player-emblem')).toHaveCount(0)
  }
  check()
})

test('bead buttons, the illustrated abacus, arrow keys and motion preferences work together', async ({page}) => {
  const check = await anonymous(page)
  await page.setViewportSize({width:320,height:640})
  await page.emulateMedia({reducedMotion:'reduce'})
  const board=await open(page,11)
  const top=board.getByRole('group',{name:'上排'})
  const bottom=board.getByRole('group',{name:'下排'})
  await page.locator('.bm-remote').nth(4).click()
  await expect(button(top,'9')).toHaveAttribute('aria-pressed','true')
  await expect(board.locator('.bm-total')).toHaveText('20')
  await button(top,'9').focus()
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowRight')
  await expect(button(top,'3')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(button(bottom,'11')).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(button(bottom,'7')).toHaveAttribute('aria-pressed','true')
  await expect(board.getByRole('status')).toContainText('对上了')
  await expect(page.locator('.studio-trace')).toHaveCount(0)
  await board.getByRole('button',{name:'重置本盘'}).click()
  await expect(board.locator('.bm-total')).toHaveText('12')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.getByRole('button',{name:'暂停动效'}).click()
  await button(top,'6').click()
  await expect(page.locator('.studio-trace')).toHaveCount(0)
  await page.getByRole('button',{name:'开启动效'}).click()
  await page.evaluate(() => localStorage.setItem('csa-pointer-effects',JSON.stringify({burst:false})))
  await button(top,'3').click()
  await expect(page.locator('.studio-trace')).toHaveCount(0)
  await page.evaluate(() => localStorage.removeItem('csa-pointer-effects'))
  await button(bottom,'7').click()
  await expect(page.locator('.studio-trace.celebrate')).toHaveCount(1)
  await expect(page.locator('.studio-trace')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.locator('.scene-opener')).toBeFocused()
  check()
})

test('the five painted keys, their printed numbers and the paper crane play the same notes as the panel', async ({page}) => {
  const check=await anonymous(page)
  await page.emulateMedia({reducedMotion:'reduce'})
  const board=await open(page,8)
  const readout=board.getByRole('status')
  await page.keyboard.press('2')
  await expect(readout).toHaveText('2')
  await button(board,'清空').click()
  // Landmarks measured from the artwork itself, independent of the SVG geometry.
  const points=[
    [[800,611],[735,711],[901,703]],
    [[991,485],[960,566],[1104,542]],
    [[1250,377],[1182,470],[1347,427],[1201,299]],
    [[1447,187],[1420,265],[1524,245]],
    [[1594,69],[1562,132],[1652,121]],
  ]
  for(const [width,height] of [[1897,995],[1366,768],[812,375],[390,844],[320,640]]) {
    await page.setViewportSize({width,height})
    await page.evaluate(()=>window.scrollTo(0,0))
    const art=page.locator('.melody-art')
    const pic=page.locator('.portrait.playing .backdrop')
    await expect(pic).toHaveAttribute('data-drawn','shen-jiahe')
    const box=(await pic.boundingBox())!
    expect(await art.boundingBox()).toEqual(box)
    const stage=(await page.locator('.portrait').boundingBox())!
    const hits=await pic.evaluate((el,points)=>{
      const r=el.getBoundingClientRect()
      return points.map(group=>group.map(([x,y])=>{
        const px=r.left + r.width*x/1680
        const py=r.top + r.height*y/840
        return document.elementFromPoint(px,py)?.closest('.melody-key')?.getAttribute('data-key')
      }))
    },points)
    expect(hits,String(width)).toEqual(points.map((group,i)=>group.map(()=>String(i+1))))
    expect(stage.width).toBeLessThanOrEqual(width)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
    for(const [i,group] of points.entries()) {
      const [x,y]=group[0]
      await page.mouse.click(box.x+box.width*x/1680,box.y+box.height*y/840)
      await expect(board.locator('.keyboard button').nth(i)).toBeFocused()
      await expect(readout).toContainText(String(i+1))
    }
    await expect(readout).toHaveText('1 · 2 · 3 · 4 · 5')
    await button(board,'清空').click()
  }
  await page.locator('.melody-key[data-key="3"] .key-hit').last().click()
  await expect(readout).toHaveText('3')
  await page.keyboard.press('5')
  await expect(readout).toHaveText('3 · 5')
  await page.keyboard.press('Escape')
  await expect(page.locator('.scene-opener')).toBeFocused()
  await expect(page.locator('.melody-key')).toHaveCount(0)
  check()
})
