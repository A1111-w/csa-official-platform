import { expect, test, type Page } from '@playwright/test'

const profiles = [
  ['lin-zhiyuan','提灯白狐','引路灯'], ['chen-yingxue','贴纸猫','猫爪印'],
  ['zhou-baichuan','登山熊','指北针'], ['xu-peining','电子管小台长','空磁带'],
  ['he-yishan','云间纸鹤','纸鹤'], ['luo-yuhang','观星鸮','目镜'],
  ['gu-mingche','撑伞小蛙','折叠伞'], ['shen-jiahe','蓝羽乐手','音符'],
  ['tang-yuqing','怀表兔','怀表'], ['jiang-shuning','小熊猫店长','手作杯'],
  ['cheng-siyuan','霓虹锦鲤','算珠'],
] as const

// Each prop and chapter belongs to the composition even when art cannot load.
const layout = {
  'lin-zhiyuan':['.fox-walk','.chapter-ribbon','.scroll-notes'],
  'chen-yingxue':['.snap-frame','.sticker-row','.checks'],
  'zhou-baichuan':['.climber','.hike-route','.camp'],
  'xu-peining':['.speaker','.presets','.terminal'],
  'he-yishan':['.delivery','.postage','.enclosure'],
  'luo-yuhang':['.astrolabe','.atlas','.sky-desk'],
  'gu-mingche':['.lotus','.rain-side','.walk-map'],
  'shen-jiahe':['.album-cover','.tracks','.side-b'],
  'tang-yuqing':['.dial','.tear','.bill-time'],
  'jiang-shuning':['.shopkeeper','.counter','.order-sheet'],
  'cheng-siyuan':['.fish','.console','.code-lab'],
} as const

async function visitor(page: Page) {
  const issues: string[] = []
  page.on('pageerror', e => issues.push(e.message))
  await page.route('**/api/**', route => {
    const request = route.request()
    if (request.method() !== 'GET' || /resume|\/api\/member-page/.test(request.url())) issues.push(request.url())
    const code = request.url().endsWith('sys/user/info') ? 401 : 200
    return route.fulfill({status:code,json:{code,data:null}})
  })
  return () => expect(issues).toEqual([])
}

for (const width of [320, 1342]) {
  test('each illustrated page has its own live figure and three readable, reusable items at '+width, async ({page}) => {
    test.setTimeout(150000)
    const check = await visitor(page)
    await page.setViewportSize({width,height:813})
    await page.emulateMedia({reducedMotion:'reduce',colorScheme:width===320?'dark':'light'})
    const stories = new Set<string>()
    const drawings = new Set<string>()
    for (const [slug,companion,first] of profiles) {
      await page.goto('members/'+slug)
      const stage = page.locator('.portrait')
      await expect(stage).toBeVisible()
      await expect(page.locator('.site-header')).toBeHidden()
      await expect(page.locator('.site-footer')).toBeHidden()
      const actor = stage.locator('.actor-hit')
      await expect(actor).toHaveAccessibleName(new RegExp(companion))
      await expect(actor.locator('svg [data-cue]')).toHaveCount(1)
      const [figure,props,chapter] = layout[slug]
      await expect(stage.locator(figure+' .actor-hit')).toBeVisible()
      await expect(stage.locator(props+' .belt')).toBeVisible()
      await expect(page.locator('.journal '+chapter)).toBeVisible()
      await expect(stage.locator('.rail a')).toHaveAttribute('href',/\/members$/)
      const appearance = await stage.evaluate(async el => {
        await document.fonts.ready
        const rect = el.getBoundingClientRect()
        const heading = el.querySelector('h1')!
        const font = getComputedStyle(heading).fontFamily.split(',')[0].trim().replace(/["']/g,'')
        return {
          full:rect.x===0 && rect.y===0 && Math.abs(rect.width-document.documentElement.clientWidth)<1,
          font:Array.from(document.fonts).some(f=>f.family.replace(/["']/g,'')===font && f.status==='loaded'),
          graphic:el.querySelector('.companion')!.innerHTML,
          unique:document.querySelectorAll('[id]').length===new Set(Array.from(document.querySelectorAll('[id]'),node=>node.id)).size,
        }
      })
      expect(appearance.full,slug).toBe(true)
      expect(appearance.font,slug).toBe(true)
      expect(appearance.unique,slug).toBe(true)
      drawings.add(appearance.graphic)
      const belt = stage.locator('.belt button')
      await expect(belt).toHaveCount(3)
      await expect(belt.first()).toHaveText(first)
      const card = stage.locator('.keepsake')
      await expect(card).toBeVisible()
      await card.locator('.turn').click()
      await expect(card.locator('strong')).toContainText(first)
      for (const i of [0,1,2]) {
        await expect(belt.nth(i)).toHaveAttribute('aria-pressed','true')
        const anecdote = await card.locator('p').innerText()
        expect(anecdote.length).toBeGreaterThan(20)
        stories.add(anecdote)
        expect(await card.evaluate(el=>{
          const r=el.getBoundingClientRect()
          return r.x>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight+2
        }),slug+' / '+i).toBe(true)
        await card.locator('.turn').click()
      }
      await expect(belt.first()).toHaveAttribute('aria-pressed','true')
      await card.locator('.pack').click()
      await expect(belt.first()).toBeFocused()
      await expect(card).toBeHidden()
      await stage.locator('.shelf .turn').click()
      await expect(card.locator('.turn')).toBeFocused()
      await expect(card.locator('strong')).toContainText(first)
      await page.keyboard.press('Escape')
      await expect(belt.first()).toBeFocused()
      await page.keyboard.press('ArrowLeft')
      await expect(belt.last()).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(card).toBeVisible()
      await expect(belt.last()).toHaveAttribute('aria-pressed','true')
      await actor.click()
      await expect(stage.locator('.instruments')).toBeVisible()
      await expect(card).toBeHidden()
      await expect(stage.locator('#play-space')).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(actor).toBeFocused()
      await expect(belt.last()).toHaveAttribute('aria-pressed','true')
      await expect(stage.locator('.keepsake p')).toHaveCount(1)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),slug).toBe(true)
    }
    expect(drawings.size).toBe(11)
    expect(stories.size).toBe(33)
    check()
  })
}

test('changing the viewport keeps the page and its props in the same layout',async({page})=>{
  test.setTimeout(120000)
  const check = await visitor(page)
  await page.emulateMedia({reducedMotion:'reduce'})
  for (const [slug] of profiles) {
    await page.goto('members/'+slug)
    await page.locator('.companion [data-cue]').waitFor()
    await page.evaluate(()=>document.fonts.ready)
    await page.locator('.belt button').first().click()
    for (const width of [864,865,900,1100,1232,1233,1440]) {
      await page.setViewportSize({width,height:width===900?390:813})
      const blocked = await page.locator('.portrait').evaluate(header=>{
        const stage = header.getBoundingClientRect()
        const story = header.querySelector('.keepsake.unpacked')!.getBoundingClientRect()
        const issues = []
        for (const el of header.querySelectorAll('.cover h1,.cover button,.cover .lead')) {
          const box = el.getBoundingClientRect()
          const centerX = box.left+box.width/2, centerY = box.top+box.height/2
          if (box.left<stage.left-1 || box.right>stage.right+1 || box.width===0 ||
            (centerX>story.left && centerX<story.right && centerY>story.top && centerY<story.bottom)) {
            issues.push(el.getAttribute('class')||el.tagName)
          }
        }
        if (header.scrollWidth>header.clientWidth+1 || document.documentElement.scrollWidth>innerWidth+1) issues.push('overflow')
        return issues
      })
      expect(blocked,slug+' at '+width).toEqual([])
    }
  }
  check()
})

test('movement and item reactions stop on pause, and keyboard sharing works without a clipboard',async({page})=>{
  const check = await visitor(page)
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true}))
  await page.setViewportSize({width:1342,height:813})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('members/chen-yingxue')
  const actor = page.locator('.actor-hit')
  const cue = actor.locator('[data-cue]')
  await expect(cue).toBeVisible()
  await page.mouse.move(400,320)
  const x = () => actor.evaluate(el=>el.style.getPropertyValue('--look-x'))
  await expect.poll(x).not.toBe('')
  const before = await x()
  await page.mouse.move(1100,450)
  await expect.poll(x).not.toBe(before)
  await page.locator('.belt button').nth(1).click()
  await expect.poll(()=>cue.evaluate(el=>el.getAnimations().some(a=>a.playState==='running' && !('animationName' in a)))).toBeTruthy()
  await page.getByRole('button',{name:'暂停动效'}).click()
  const animated = () => page.locator('.portrait').evaluate(el => el.getAnimations({subtree:true}).filter(a=>a.playState==='running').length)
  await expect.poll(animated).toBe(0)
  await page.locator('.belt button').last().click()
  await expect.poll(animated).toBe(0)
  await page.getByRole('button',{name:'分享主页'}).click()
  const dialog = page.getByRole('dialog',{name:'分享主页'})
  await expect(dialog.locator('input')).toHaveValue(page.url())
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await page.getByRole('button',{name:'开启动效'}).click()
  await expect.poll(animated).toBeGreaterThan(0)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(animated).toBe(0)
  check()
})

test('a missing character chunk still offers the member’s interactive scene', async({page})=>{
  const check = await visitor(page)
  await page.route(/\/LampFox(?:\.vue|-[\w-]+\.js)(?:\?.*)?$/,route=>route.abort())
  await page.goto('members/lin-zhiyuan')
  await expect(page.locator('.actor-hit .stand-in')).toBeVisible()
  await page.locator('.actor-hit').click()
  await expect(page.locator('.instruments')).toContainText('五次机会')
  await page.locator('.fold').click()
  await expect(page.locator('.actor-hit')).toBeFocused()
  check()
})


test('each title stays clear of its character and the complete game fits ultra-wide screens',async({page})=>{
  const check = await visitor(page)
  await page.emulateMedia({reducedMotion:'reduce'})
  for (const slug of ['lin-zhiyuan','gu-mingche','he-yishan','shen-jiahe']) {
    await page.goto('members/'+slug)
    await page.locator('.companion [data-cue]').waitFor()
    await page.evaluate(()=>document.fonts.ready)
    for(const [width,height] of [[812,375],[1920,1200],[2560,1080]]){
      await page.setViewportSize({width,height})
      const title = (await page.locator('.cover h1').boundingBox())!
      expect(title.x,slug).toBeGreaterThanOrEqual(0)
      expect(title.x+title.width,slug).toBeLessThanOrEqual(width)
      const actor = (await page.locator('.actor-hit').boundingBox())!
      expect(title.x+title.width<=actor.x || actor.x+actor.width<=title.x ||
        title.y+title.height<=actor.y || actor.y+actor.height<=title.y,slug+' at '+width).toBe(true)
      const stamp = await page.locator('.seal').boundingBox()
      if (stamp) {
        expect(stamp.x,slug).toBeGreaterThanOrEqual(0)
        expect(stamp.x+stamp.width,slug).toBeLessThanOrEqual(width)
      }
      await page.locator('.scene-opener').click()
      await expect(page.locator('.instruments')).toBeVisible()
      const drawing = await page.locator('.scene-art').boundingBox()
      const stage = await page.locator('.portrait').boundingBox()
      expect(drawing!.height).toBeLessThanOrEqual(stage!.height*1.14)
      expect(drawing!.width/drawing!.height).toBeCloseTo(2,2)
      await page.locator('.fold').click()
    }
  }
  check()
})
