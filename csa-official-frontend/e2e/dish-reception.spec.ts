import { expect, test, type Locator, type Page } from '@playwright/test'
import { fixtures } from './route-fixtures'

test.beforeEach(async ({ page }) => {
  await fixtures(page)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
})

async function open(page: Page) {
  await page.goto('about')
  const stage = page.locator('.dish-scene')
  await expect(stage).toHaveAttribute('data-ready', 'true')
  return stage
}

async function seek(stage: Locator, ms: number) {
  return stage.evaluate((el, time) => {
    for (const a of el.getAnimations({ subtree:true })) {
      a.pause()
      a.currentTime = time
    }
    const intensity = (sel: string) => Number(getComputedStyle(el.querySelector(sel)!).opacity)
    return {
      incoming: intensity('.dish-wave'),
      mesh: intensity('.dish-return'),
      focus: intensity('.dish-focus'),
      relay: intensity('.dish-relay'),
      middle: intensity('.dish-middle'),
      far: intensity('.dish-far'),
    }
  }, ms)
}

test('signals cross the sky, converge at the front feed and reach the other two dishes', async ({ page }) => {
  const stage = await open(page)
  const arrival = await seek(stage, 950)
  expect(arrival.incoming).toBeGreaterThan(.55)
  expect(arrival.focus).toBeLessThan(.3)
  expect((await seek(stage, 2025)).mesh).toBeGreaterThan(.5)
  const peak = await seek(stage, 2810)
  expect(peak.focus).toBeGreaterThan(.85)
  expect(peak.incoming).toBe(0)
  expect(peak.far).toBe(0)
  expect((await seek(stage, 3500)).relay).toBeGreaterThan(.5)
  expect((await seek(stage, 4350)).middle).toBeGreaterThan(.7)
  expect((await seek(stage, 5550)).far).toBeGreaterThan(.7)
})

for (const width of [320, 390, 621, 960, 1440, 2560]) {
  test('the entire rim and three foundations fit in the sky at '+width+'px', async ({ page }) => {
    await page.setViewportSize({ width, height:900 })
    const stage = await open(page)
    for (const time of [0, 13600]) {
      await seek(stage, time)
      const { inside, floor, height } = await stage.evaluate(el => {
        const frame = el.closest('.public-sky-heading')!.getBoundingClientRect()
        const scene = el as SVGSVGElement
        const m = scene.getScreenCTM()!
        const dish = el.querySelector<SVGGraphicsElement>('.reflector')!.getScreenCTM()!
        const points = [
          ...[[6,226],[369,5],[121,5],[383,42]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(dish)),
          ...[[1120,459],[1371,462],[1850,467],[1230,105]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(m)),
        ]
        return {
          inside: points.every(p=>p.x>frame.left && p.x<frame.right && p.y>frame.top && p.y<frame.bottom),
          floor: frame.bottom - new DOMPoint(1778,463).matrixTransform(m).y,
          height: frame.height,
        }
      })
      expect(inside).toBe(true)
      expect(floor).toBeGreaterThan(height*.13)
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
  })
}

test('replay by keyboard restarts only the signal and the offscreen frame stays still', async ({ page }) => {
  await page.setViewportSize({width:1180,height:550})
  const stage = await open(page)
  const cue = page.locator('[data-sky-cue]')
  const times = () => stage.evaluate(el=>['.dish-wave','.dish-sweep','.dish-relay'].map(s=>Number(el.querySelector(s)!.getAnimations()[0].currentTime)))
  await stage.evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>{ a.currentTime=4000 }))
  await cue.focus()
  await page.keyboard.press('Enter')
  const [wave,bearing,relay] = await times()
  expect(wave).toBeLessThan(750)
  expect(Math.abs(wave-relay)).toBeLessThan(80)
  expect(bearing).toBeGreaterThan(3500)
  await page.evaluate(()=>scrollTo(0, document.body.scrollHeight))
  await expect.poll(()=>stage.evaluate(el=>el.getAnimations({subtree:true}).every(a=>a.playState==='paused'))).toBe(true)
  // A CSS pause can report paused while the compositor is committing its final frame.
  await stage.evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.ready)).then(()=>undefined))
  const held = await times()
  await page.waitForTimeout(150)
  expect(await times()).toEqual(held)
  await page.evaluate(()=>scrollTo(0,0))
  await expect.poll(async ()=>(await times())[0]).toBeGreaterThan(held[0])
})

test('reduced motion leaves the full sky and feed still in either theme', async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'reduce' })
  const stage = await open(page)
  for (let i=0;i<2;i++) {
    expect(await stage.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
    await expect(stage.locator('.dish-wave')).toHaveCSS('opacity','0')
    await expect(stage.locator('.dish-landscape canvas')).toBeVisible()
    await expect(stage.locator('.reflector canvas')).toBeVisible()
    await page.getByRole('button',{name:/^切换(?:到)?.*模式$/}).click()
  }
})

for (const layer of ['landscape','reflector']) {
  test('an unavailable '+layer+' uses the complete still until the original layers recover', async ({ page }) => {
    const broken = new RegExp('/assets/plates/radar-'+layer+'-[^/]+[.]webp')
    await page.route(broken, route=>route.abort())
    const stage = await open(page)
    await expect(stage).toHaveAttribute('data-fallback','true')
    await expect(stage.locator('.dish-still canvas')).toHaveAttribute('data-drawn','csa-signal-array')
    await expect(stage.locator('.dish-sweep')).toHaveCSS('animation-name','none')
    await expect(stage.locator('.reflector')).toHaveCSS('visibility','hidden')
    await page.unroute(broken)
    await page.evaluate(()=>window.dispatchEvent(new Event('online')))
    await expect(stage).toHaveAttribute('data-fallback','false')
    await expect(stage.locator('.reflector')).toBeVisible()
    await expect(stage.locator('.dish-still')).toHaveCount(0)
    await expect.poll(()=>stage.locator('.dish-sweep').evaluate(el=>el.getAnimations()[0]?.playState)).toBe('running')
  })
}

test.describe('touchscreen', () => {
  test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
  test('a tap on the scene restarts the visible signal without moving the page', async ({ page }) => {
    const stage = await open(page)
    await stage.evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>{a.currentTime=5300}))
    await page.locator('[data-sky-cue]').tap()
    const elapsed = await stage.locator('.dish-wave').evaluate(el=>Number(el.getAnimations()[0].currentTime))
    expect(elapsed).toBeLessThan(950)
    expect(await page.evaluate(()=>window.scrollY)).toBe(0)
    await page.setViewportSize({width:844,height:390})
    const sky = await stage.boundingBox()
    const rim = await stage.locator('.reflector').boundingBox()
    expect(rim!.y).toBeGreaterThan(sky!.y)
    expect(rim!.x+rim!.width).toBeLessThan(sky!.x+sky!.width)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(844)
  })
})

test('all four relay layers stay attached to the moving feed and the stationary receiving dishes', async ({ page }) => {
  const stage = await open(page)
  for (const width of [390, 1920, 2560]) {
    await page.setViewportSize({width,height:900})
    const samples = await stage.evaluate(async el => {
      const animations = el.getAnimations({subtree:true})
      for (const a of animations) a.pause()
      await Promise.all(animations.map(a=>a.ready))
      const points = (selector:string) => el.querySelector<SVGGraphicsElement>(selector)!
      const project = (node:SVGGraphicsElement, x:number, y:number) =>
        new DOMPoint(x,y).matrixTransform(node.getScreenCTM()!)
      const centre = (selector:string) => {
        const node = points(selector)
        return project(node, Number(node.getAttribute('cx')), Number(node.getAttribute('cy')))
      }
      const distance = (a:DOMPoint,b:DOMPoint) => Math.hypot(a.x-b.x,a.y-b.y)
      const relayGaps = (selector:string, start:DOMPoint, end:DOMPoint) =>
        [...el.querySelectorAll<SVGPathElement>(selector+' path')].map(path=>{
          const point = (t:number) => path.getPointAtLength(t).matrixTransform(path.getScreenCTM()!)
          return Math.max(distance(point(0),start),distance(point(path.getTotalLength()),end))
        })
      const results = []
      // The alternating 15s sweep starts with a 3s lead. 27s reaches its exact low stop.
      for (const time of [27000,0,4500,8250,11950]) {
        for (const a of animations) {
          const target = (a.effect as KeyframeEffect).target!
          a.currentTime = target.classList.contains('dish-sweep') ? time : 3190
        }
        const feed = centre('.dish-focus circle')
        const relay = centre('.dish-middle ellipse')
        results.push({
          feedX:feed.x,
          targetX:relay.x,
          gaps:[
            ...relayGaps('.dish-relay',feed,relay),
            ...relayGaps('.dish-hop',centre('.dish-middle circle'),centre('.dish-far ellipse')),
            ...relayGaps('.dish-echo',centre('.dish-far circle'),project(points('.dish-source'),0,0)),
          ],
        })
      }
      return results
    })
    expect(Math.abs(samples[0].feedX-samples.at(-1)!.feedX)).toBeGreaterThan(4)
    for (const sample of samples) {
      expect(sample.targetX).toBeCloseTo(samples[0].targetX,2)
      expect(sample.gaps).toHaveLength(12)
      expect(Math.max(...sample.gaps)).toBeLessThan(.1)
    }
  }
})
