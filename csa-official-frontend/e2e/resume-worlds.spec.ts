import { expect, test, type Page } from '@playwright/test'
import { fixtures } from './route-fixtures'

const slugs = ['wang-yuwei','lin-zhiyuan','chen-yingxue','zhou-baichuan','xu-peining','he-yishan',
  'luo-yuhang','gu-mingche','shen-jiahe','tang-yuqing','jiang-shuning','cheng-siyuan']
const book = (p: Page) => p.locator('.journey')
const scene = (p: Page) => book(p).locator('.j-area')
const stop = (p: Page, n: number) => book(p).locator('.j-stop').nth(n)
// Anchors are not evenly spaced: verify each actual rendered landmark and
// its approach on the same terrain, in world coordinates even when zoomed.
const positions = async (p: Page) => {
  const stops = (await scene(p).getAttribute('data-stops'))!.split(',').map(Number)
  expect(stops).toHaveLength(4)
  for (let i = 1; i < stops.length; i++) expect(stops[i] - stops[i-1]).toBeGreaterThan(330)
  return stops
}
const arrived = async (p: Page, at: number) => {
  const mode = await book(p).getAttribute('data-riding')
  const offset = mode === 'true' ? 153 : 115
  await expect(scene(p)).toHaveAttribute('data-offset',String(offset))
  const x = (await positions(p))[at] - offset
  await expect(scene(p)).toHaveAttribute('data-x',String(x))
  await expect.poll(()=>scene(p).evaluate((el: HTMLElement) => el.dataset.y === el.dataset.floor)).toBe(true)
}
const loaded = async (p: Page) => {
  await scene(p).scrollIntoViewIfNeeded()
  await expect(scene(p)).toHaveClass(/drawn/)
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy()
}

for (const slug of slugs) {
  test(slug + ' has an independent four-stop résumé with real profile content', async ({ page }) => {
    await page.emulateMedia({ reducedMotion:'reduce' })
    const requests = await fixtures(page)
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    const calls: string[] = []
    page.on('request', req => {
      if (/\/api\/(member-page|resume)/.test(req.url())) calls.push(req.url())
    })
    await page.goto('members/' + slug)
    await page.getByRole('button', { name:'进入 2D 简历' }).click()
    await loaded(page)
    await expect(book(page)).toHaveAttribute('data-realm', slug)
    await expect(book(page)).toHaveAttribute('data-motion', 'false')
    await arrived(page,0)
    await expect(page.getByRole('link',{name:/下一位 ·/})).toHaveCount(1)
    await expect(page.getByRole('link',{name:/下一份简历 ·/})).toHaveCount(1)
    const who = (await page.locator('h1').first().innerText()).trim()
    await expect(book(page).locator('h2')).toHaveText(who)
    await expect(book(page).locator('.j-body')).not.toBeEmpty()
    const before = await scene(page).locator('canvas').evaluate(el => (el as HTMLCanvasElement).toDataURL())
    await page.mouse.move(249, 264)
    await page.waitForTimeout(90)
    expect(await scene(page).locator('canvas').evaluate(el => (el as HTMLCanvasElement).toDataURL()) === before).toBeTruthy()
    await scene(page).focus()
    for (const n of [1, 2, 3]) {
      await page.keyboard.press(String(n + 1))
      await expect(book(page)).toHaveAttribute('data-selected', String(n))
      await arrived(page,n)
      await expect(stop(page, n)).toHaveAttribute('aria-pressed','true')
      if (n === 1) await expect(book(page).locator('.j-tags')).not.toBeEmpty()
      if (n === 2) await expect(book(page).locator('.j-out')).toHaveAttribute('href',/^\//)
    }
    await expect(book(page).locator('.j-score')).toContainText('全部点亮')
    const first = await book(page).locator('.j-copy').innerText()
    await book(page).locator('.j-switch button').last().click()
    await expect(book(page).locator('.j-copy')).not.toHaveText(first)
    await book(page).getByRole('button',{name:'全景'}).click()
    await expect(scene(page)).toHaveClass(/panorama/)
    for (const n of [2, 3, 1, 0]) {
      const pin = book(page).locator('.j-pin').nth(n)
      await expect(pin).toBeInViewport()
      await pin.click()
      await expect(book(page)).toHaveAttribute('data-selected', String(n))
    }
    expect([...requests, ...errors, ...calls]).toEqual([])
  })
}

test('gallery switches from covers to painted previews and preserves searches on return', async ({ page }) => {
  const calls = await fixtures(page)
  await page.goto('members')
  await page.getByRole('button',{name:'2D 简历',exact:true}).click()
  await expect(page.locator('.j-poster')).toHaveCount(12)
  await page.getByRole('searchbox').fill('映雪')
  const card = page.locator('.postcard')
  await expect(card).toHaveCount(1)
  await expect(card).toHaveAttribute('href',/chen-yingxue\?view=journey$/)
  await card.click()
  await expect(scene(page)).toBeInViewport()
  await book(page).getByRole('button',{ name:'回到主页',exact:false }).click()
  await expect(page.locator('.j-open')).toBeInViewport()
  await page.locator('.j-open').click()
  await page.locator('.j-nav a').first().click()
  await expect(page.getByRole('searchbox')).toHaveValue('映雪')
  await expect(page.locator('.j-poster')).toHaveCount(1)
  expect(calls).toEqual([])
})

test('walking, jumping, object interaction, pause and resuming work in place', async ({ page }) => {
  await fixtures(page)
  await page.setViewportSize({width:900,height:845})
  await page.goto('members/shen-jiahe?view=journey')
  await loaded(page)
  const area = scene(page)
  await area.focus()
  const anchors = await positions(page)
  await page.keyboard.down('ArrowRight')
  // A ride can cross a whole station between two default one-second polls.
  await expect.poll(async () => Number(await area.getAttribute('data-x')), {intervals:[40]}).toBeGreaterThan(anchors[1]-160)
  await page.keyboard.up('ArrowRight')
  await page.keyboard.press('e')
  await expect(book(page)).toHaveAttribute('data-selected','1')
  await arrived(page,1)
  const floor = Number(await area.getAttribute('data-floor'))
  await page.keyboard.press('Space')
  await expect.poll(async () => Number(await area.getAttribute('data-y'))).toBeLessThan(floor-12)
  await expect(area).toHaveAttribute('data-y',String(floor))
  await book(page).getByRole('button',{name:'暂停场景动画'}).click()
  await expect(book(page)).toHaveAttribute('data-motion','false')
  await stop(page,3).click()
  await arrived(page,3)
  await book(page).getByRole('button',{name:'全景'}).click()
  const rect = (await area.boundingBox())!
  await page.mouse.click(rect.x + anchors[0] / 2100 * rect.width,rect.y + 310 / 560 * rect.height)
  await expect(book(page)).toHaveAttribute('data-selected','0')
  await book(page).getByRole('button',{name:'继续场景动画'}).click()
  await expect(book(page)).toHaveAttribute('data-motion','true')
  await book(page).getByRole('button',{name:'向右走'}).click()
  await expect.poll(async () => Number(await area.getAttribute('data-x'))).toBeGreaterThan(anchors[0]-35)
})

test('malformed scene loads preserve a readable document and chapter controls', async ({ page }) => {
  await fixtures(page)
  await page.route(/\/(?:assets\/foundry-[^/]+\.js|src\/views\/members\/journey\/foundry\/index\.ts)(?:\?.*)?$/,r=>r.abort())
  await page.goto('members/luo-yuhang?view=journey')
  await expect(scene(page)).toHaveClass(/unavailable/)
  await stop(page, 2).click()
  await expect(book(page).locator('.j-out')).toBeVisible()
  await stop(page, 3).click()
  await expect(book(page).locator('.j-switch button')).toHaveCount(3)
})

test.describe('touch and narrow layouts', () => {
  test.use({ viewport: {width:375,height:816}, hasTouch:true, isMobile:true, deviceScaleFactor:2 })
  test('dragging, tapping a prop, walking with touch buttons and fitting the whole picture', async ({ page }) => {
    await fixtures(page)
    await page.goto('members/chen-yingxue?view=journey')
    await loaded(page)
    const first = scene(page)
    await first.getByRole('button',{name:'探索简介'}).tap()
    const anchors = await positions(page)
    const r = (await first.boundingBox())!
    const cdp = await page.context().newCDPSession(page)
    const y = Math.floor(r.y + r.height * .5)
    const x = Math.floor(r.x + r.width * .8)
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{ x,y }]})
    for (let i=1; i<=8; i++) await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-23*i,y}]})
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await expect.poll(async()=>Number(await first.getAttribute('data-x'))).toBeGreaterThan(anchors[0]+75)
    await stop(page, 2).evaluate(button => {
      button.addEventListener('click', () => { button.dataset.taps = String(Number(button.dataset.taps || 0) + 1) })
    })
    await stop(page, 2).tap()
    await arrived(page,2)
    await expect(stop(page, 2)).toHaveAttribute('data-taps', '1')
    await book(page).getByRole('button',{name:'向右走'}).tap()
    await expect.poll(async()=>Number(await first.getAttribute('data-x'))).toBeGreaterThan(anchors[2]-40)
    await book(page).getByRole('button',{name:'全景'}).tap()
    await expect(first).toHaveClass(/panorama/)
    const all = (await first.boundingBox())!
    expect(all.width / all.height).toBeCloseTo(3.75,1)
    await first.locator('.j-pin').last().tap()
    await expect(book(page)).toHaveAttribute('data-selected','3')
    await page.setViewportSize({ width:820,height:390 })
    await expect(first).toHaveClass(/panorama/)
    await first.locator('.j-pin').first().tap()
    await expect(book(page)).toHaveAttribute('data-selected','0')
  })
})

test('a numeric profile shows only its published template, with safe links', async ({ page }) => {
  const member = { id:44, name:'测试发布者', department:'开发部', roleLevel:2, positionType:0, theme:'dawn' }
  const api = await fixtures(page, { '/api/public/member-pages/44': { member, content: {
    name:'公开笔名', theme:'tide', mode:'template', about:'公开文字', headline:'个人一句话', skills:['园艺','设计'],
    projects:[{ title:'公开项目',description:'无脚本',url:'javascript:alert(1)' },
      { title:'另一项目',description:'可点击的 HTTPS 工程',url:'https://example.invalid/demo' }],
  } } })
  await page.goto('members/44?view=journey')
  await loaded(page)
  await expect(book(page)).toHaveAttribute('data-realm','gu-mingche')
  await expect(book(page)).toContainText('公开笔名')
  await expect(book(page)).toContainText('公开文字')
  await stop(page,1).click()
  await expect(book(page).locator('.j-tags span')).toHaveText(['园艺','设计'])
  await stop(page,2).click()
  await expect(book(page).locator('a')).toHaveCount(0)
  await book(page).getByRole('button',{name:'另一项目'}).click()
  await expect(book(page).locator('.j-out')).toHaveAttribute('rel','noopener noreferrer nofollow ugc')
  await expect(book(page).locator('.j-out')).toHaveAttribute('href','https://example.invalid/demo')
  expect(api).toEqual([])
})

test('custom and blog résumés keep scripts and suppressed template fields outside the scene', async ({ page }) => {
  const member = {id:89, name:'装订者',department:null,roleLevel:1,positionType:0}
  const hidden = { about:'隐藏段落',skills:['隐藏标签'],projects:[{title:'隐藏项目',url:'https://example.invalid',description:''}] }
  const calls = await fixtures(page, {
    '/api/public/member-pages/89':{member,content:{mode:'custom',headline:'隐藏的名录文字',html:'<h1>隔离正文</h1>',...hidden}},
    '/api/public/member-pages/90':{member:{...member,id:90},content:{mode:'blog',blogUrl:'https://example.invalid/blog',...hidden}},
  })
  await page.goto('members/89')
  await expect(page.locator('.personal-frame')).toBeVisible()
  await expect(book(page)).toBeHidden()
  await page.locator('.page-dock summary').click()
  await page.locator('.page-dock').getByRole('button',{name:'2D 简历'}).click()
  await loaded(page)
  for (const i of [0,1,2,3]) {
    await stop(page,i).click()
    await expect(book(page)).not.toContainText(/隐藏|隔离正文/)
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('.page-dock summary')).toBeFocused()
  await page.goto('members/90?view=journey')
  await loaded(page)
  await stop(page,2).click()
  await expect(book(page).locator('a')).toHaveAttribute('href','https://example.invalid/blog')
  await expect(book(page)).not.toContainText('隐藏')
  expect(calls).toEqual([])
})

test('all eight sample reviewers have separate interactive read-only projects and contributions', async ({ page }) => {
  test.setTimeout(70000)
  const calls = await fixtures(page)
  await page.goto('dashboard/resume-reviews')
  await page.locator('.stage-pills button').first().click()
  const rows = page.locator('.portfolio-options button')
  await expect(rows).toHaveCount(8)
  const worlds = new Set<string>()
  for (let i = 0; i < 8; i++) {
    await rows.nth(i).click()
    await loaded(page)
    const sceneBook = book(page)
    await expect(sceneBook).toHaveAttribute('data-reader','sample')
    await expect(sceneBook).toHaveAttribute('data-selected','0')
    worlds.add((await sceneBook.getAttribute('data-realm'))!)
    await expect(sceneBook.locator('h2')).toHaveText((await page.locator('#sample-name').innerText()).trim())
    await stop(page,2).click()
    const tasks = await page.locator('.sample-project li').allTextContents()
    await expect(sceneBook).toContainText(tasks[0])
    await sceneBook.locator('.j-switch button').last().click()
    await expect(sceneBook).toContainText(tasks.at(-1)!)
    await stop(page,3).click()
    await expect(sceneBook).toContainText(await page.locator('.sample-role p').innerText())
  }
  expect(worlds.size).toBe(8)
  expect(calls).toEqual([])
})

test('private draft preview stays local, follows the editor and never implicitly saves', async ({ page }) => {
  const calls = await fixtures(page)
  const draft = '## 个人简介\n我的简介\n## 项目经历\n- 演示工程\n## 比赛与协作\n动态团队'
  await page.goto('dashboard/resume')
  await page.locator('#resume-content').fill(draft)
  await page.getByRole('button',{name:'2D 简历'}).click()
  await loaded(page)
  await expect(book(page)).toHaveAttribute('data-reader','internal')
  await expect(book(page)).toContainText('我的简介')
  await stop(page,1).click()
  await expect(book(page)).toContainText('演示工程')
  await expect(book(page)).not.toContainText('动态团队')
  await page.getByLabel('选择简历场景').selectOption('shen-jiahe')
  await loaded(page)
  await stop(page,2).click()
  await expect(book(page)).toContainText('动态团队')
  await page.getByRole('button',{name:'编辑',exact:true}).click()
  await expect(page.locator('#resume-content')).toHaveValue(draft)
  await page.locator('#resume-content').fill('')
  await page.getByRole('button',{name:'2D 简历'}).click()
  await page.getByRole('button',{name:'保存草稿'}).click()
  await expect(page.locator('#resume-content')).toBeFocused()
  expect(calls).toEqual([])
})

test('member review renders authorized chapters only, without contacts, mutation or sample leakage', async ({ page }) => {
  const member = {id:74, applicantId:7, status:1, realName:'测试队员', username:'test7', departmentName:'算法组'}
  const data = { ...member, content:'## 个人简介\n私有材料\n## 项目经历\n记录本',email:'fixture@example.invalid',studentId:'IDCHECK',
    gitRepoUrl:'https://example.invalid/repo',gitSyncStatus:'NOT_SYNCED' }
  const calls = await fixtures(page, {
    '/api/resume/reviews': { records:[member],total:1,pages:1,current:1 },
    '/api/resume/reviews/74': data,
  })
  await page.goto('dashboard/resume-reviews')
  await page.getByRole('button',{name:'查看详情'}).click()
  await loaded(page)
  await expect(book(page)).toContainText('私有材料')
  for (const n of [0,1,2,3]) {
    await stop(page,n).click()
    await expect(book(page)).not.toContainText(/IDCHECK|fixture@|林知夏/)
  }
  await page.getByRole('button',{name:'关闭详情'}).click()
  await expect(book(page)).toHaveCount(0)
  expect(calls).toEqual([])
})

test('retry recovers the same landscape module without a new document or a lost draft', async ({page}) => {
  const calls = await fixtures(page)
  const pattern = /\/(?:assets\/mountains-[^/]+\.js|src\/views\/members\/journey\/mountains\/index\.ts)(?:\?.*)?$/
  let attempts = 0
  await page.route(pattern,r => ++attempts === 1 ? r.abort() : r.continue())
  await page.goto('dashboard/resume')
  const value = '尚未保存的正文\n## 项目经历\n一次重试'
  await page.locator('#resume-content').fill(value)
  await page.getByRole('button',{name:'2D 简历'}).click()
  await scene(page).scrollIntoViewIfNeeded()
  await expect(scene(page)).toHaveClass(/unavailable/)
  await stop(page,1).click()
  await book(page).getByRole('button',{name:'重新加载'}).click()
  await loaded(page)
  await expect(book(page)).toHaveAttribute('data-selected','1')
  await expect(book(page)).toContainText('一次重试')
  await expect(page.locator('#resume-content')).toHaveValue(value)
  expect(attempts).toBe(2)
  expect(calls).toEqual([])
})

test('a second visit from Q&A brings an already open mini-game back to the viewport', async ({ page }) => {
  await fixtures(page)
  await page.goto('members/xu-peining')
  await page.locator('.scene-opener').click()
  await expect(page.locator('#play-space')).toBeInViewport()
  await page.locator('.j-open').click()
  await loaded(page)
  await stop(page, 3).click()
  await book(page).locator('button.j-out').click()
  await expect(page.locator('#play-space')).toBeInViewport()
  await expect(page.locator('#play-space')).toBeFocused()
})

test('direct deep links process the newest visibility record when scrolling coalesces', async ({page}) => {
  await fixtures(page)
  await page.addInitScript(() => {
    const NativeObserver = window.IntersectionObserver
    window.IntersectionObserver = class extends NativeObserver {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        super((entries, observer) => {
          const current = entries.at(-1)
          if (current?.isIntersecting && current.target.matches('.j-area,#journey,.j-poster')) {
            callback([{target:current.target,isIntersecting:false} as IntersectionObserverEntry, ...entries], observer)
          } else callback(entries, observer)
        }, options)
      }
    }
  })
  await page.goto('members/cheng-siyuan?view=journey')
  await expect(scene(page)).toHaveClass(/drawn/)
  await expect(scene(page)).toBeInViewport()
  await book(page).getByRole('button',{name:'全景'}).click()
  await expect(book(page).locator('.j-pin').first()).toBeInViewport()
})

test('the narrowest rails keep the gallery link on a single line and all controls reachable', async ({page}) => {
  await fixtures(page)
  await page.setViewportSize({width:320,height:725})
  for (const path of ['wang-yuwei','lin-zhiyuan']) {
    await page.goto('members/' + path)
    const button = page.locator('.j-open')
    await expect(button).toBeVisible()
    const geometry = await button.evaluate(el => {
      const rail = el.parentElement!
      const a = rail.querySelector('a')!
      const range = document.createRange()
      range.selectNodeContents(a.lastChild!)
      const interactive = [...rail.querySelectorAll('a,button')].filter(b => b.getBoundingClientRect().width > 0)
      return {
        lines: range.getClientRects().length,
        overflow: rail.scrollWidth - rail.clientWidth,
        hit: interactive.every(b => {
          const box = b.getBoundingClientRect()
          return b.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
        }),
      }
    })
    expect(geometry).toEqual({lines:1,overflow:0,hit:true})
  }
})

test('mobile editor and review keep the controls legible above bright artwork, even in panorama', async ({ page }) => {
  const calls = await fixtures(page)
  await page.setViewportSize({width:320,height:768})
  for (const path of ['dashboard/resume','dashboard/resume-reviews']) {
    await page.goto(path)
    if (path.endsWith('resume')) {
      await page.getByRole('button',{name:'2D 简历'}).click()
      await page.getByLabel('选择简历场景').selectOption('zhou-baichuan')
    }
    await loaded(page)
    const reader = book(page)
    const first = reader.locator('.j-pin').first()
    await expect(stop(page, 3)).toHaveCSS('min-height','44px')
    expect(await first.evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)')
    await reader.getByRole('button',{name:'全景'}).click()
    await expect(scene(page)).toHaveClass(/panorama/)
    await expect.poll(async () => scene(page).evaluate(el => {
      const rect=el.getBoundingClientRect()
      return [...el.querySelectorAll('.j-pin')].every(button=>{
        const r=button.getBoundingClientRect()
        return r.top>=rect.top && r.bottom<=rect.bottom && r.left>=rect.left && r.right<=rect.right
      })
    })).toBe(true)
    await reader.locator('.j-pin').nth(2).click()
    await expect(reader).toHaveAttribute('data-selected','2')
  }
  expect(calls).toEqual([])
})

test('resize uses the next drawing frame and keeps the selected marker above its prop', async ({ page }) => {
  await fixtures(page)
  await page.addInitScript(() => {
    const Observe = window.ResizeObserver
    window.ResizeObserver = class extends Observe {
      constructor(callback: ResizeObserverCallback) {
        super((entries, observer) => {
          const panel = entries.find(e=>e.target.matches('.j-area'))?.target
          const buffer = panel?.querySelector('canvas')
          const size = () => buffer && [buffer.width,buffer.height].join('x')
          const before = size()
          callback(entries, observer)
          if (buffer && size() !== before) document.body.dataset.resizeWrite = 'yes'
        })
      }
    }
  })
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('members/luo-yuhang?view=journey')
  await loaded(page)
  await stop(page,2).click()
  for (const [width,height] of [[390,844],[1366,900],[760,480]]) {
    await page.setViewportSize({width,height})
    await expect.poll(() => scene(page).evaluate(area => {
      const buffer=area.querySelector('canvas')!
      const station=area.querySelector('.j-pin[aria-pressed=true]')!.getBoundingClientRect()
      const rect=area.getBoundingClientRect()
      const sx = Math.min(devicePixelRatio,2.25,3000/area.clientWidth,1160/area.clientHeight)
      return Math.abs(buffer.width-area.clientWidth*sx)<1 && Math.abs(buffer.height-area.clientHeight*sx)<1 &&
        station.left>=rect.left && station.right<=rect.right
    })).toBeTruthy()
  }
  await expect(page.locator('body')).not.toHaveAttribute('data-resize-write','yes')
  await arrived(page,2)
})
