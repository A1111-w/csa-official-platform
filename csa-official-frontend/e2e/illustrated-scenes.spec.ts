import { expect, test, type Locator, type Page } from '@playwright/test'
import { fixtures } from './route-fixtures'

const scenes = [
  { route: 'contributors', stage: '.mirror-scene', actor: '.mirror-flight' },
  { route: 'about', stage: '.dish-scene', actor: '.dish-sweep' },
]

test.beforeEach(async ({ page }) => {
  await fixtures(page)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
})

async function decodeArtwork(layer: Locator, pseudo: string | null = null) {
  const width = await layer.evaluate(async (el, pseudo) => {
    if (el instanceof HTMLImageElement) {
      await el.decode()
      return el.naturalWidth
    }
    const source = el instanceof SVGImageElement
      ? el.href.baseVal
      : getComputedStyle(el, pseudo).backgroundImage.match(/url\("([^"]+)"\)/)?.[1]
    if (!source) throw new Error('The illustrated layer has no image source')
    const img = new Image()
    img.src = source
    await img.decode()
    return img.naturalWidth
  }, pseudo)
  expect(width).toBeGreaterThan(1)
}

// Sample every layer at a shared time so staggered reflections keep their
// real offsets without relying on wall-clock sleeps.
async function seekStage(stage: Locator, actor: string, fraction: number) {
  await stage.evaluate((el, { actor, fraction }) => {
    const timing = el.querySelector(actor)?.getAnimations()[0]?.effect?.getTiming()
    if (!timing || typeof timing.duration !== 'number') throw new Error('Missing scene animation')
    const time = (timing.delay ?? 0) + timing.duration * (1 + fraction)
    for (const animation of el.getAnimations({ subtree: true })) {
      animation.pause()
      animation.currentTime = time
    }
  }, { actor, fraction })
}

test('a single flyby advances through the glass with dark space between panes', async ({ page }) => {
  await page.goto('contributors')
  const stage = page.locator('.mirror-scene')
  await decodeArtwork(stage.locator('.mirror-photo'))
  const flight = stage.locator('.mirror-flight')
  await expect(stage.locator('.mirror-glass')).toHaveCount(9)
  await expect(flight).toHaveCount(1)
  await expect.poll(() => stage.evaluate(el => el.getAnimations({subtree:true}).length)).toBe(1)
  // Isolate the glass on a uniform plate for exact occlusion/loop readback. The
  // theme tests below separately measure these same glints on the real photograph.
  await page.addStyleTag({content: `
    .heading-copy, .atlas-backdrop, .mirror-photo { visibility: hidden !important }
    .mirror-plate, .public-sky-heading { background: #181a25 !important }
    .heading-panorama::after { display: none }
  `})
  const glass = await stage.evaluate(el => {
    const rect = el.getBoundingClientRect()
    const matrix = el.querySelector('svg')!.getScreenCTM()!
    return [...el.querySelectorAll<SVGPolygonElement>('.mirror-glass')].map(p => Array.from(p.points).map(point => {
      const q = point.matrixTransform(matrix)
      return [q.x - rect.left, q.y - rect.top]
    }))
  })
  await flight.evaluate(el => { el.style.visibility = 'hidden' })
  const frames = [(await stage.screenshot({scale:'css'})).toString('base64')]
  await flight.evaluate(el => { el.style.visibility = 'visible' })
  const period = await flight.evaluate(el => Number(el.getAnimations()[0].effect!.getTiming().duration))
  for (const fraction of [0, .583, .604, .628, .656, .676, .695, .99999]) {
    await flight.evaluate((el, t) => {
      const a = el.getAnimations()[0]; a.pause(); a.currentTime = t
    }, period*fraction)
    frames.push((await stage.screenshot({scale:'css'})).toString('base64'))
  }
  const [start, ...samples] = await page.evaluate(async ({frames, glass}) => {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', {willReadFrequently:true})!
    const polygons = glass.map(points => {
      const path = new Path2D()
      points.forEach(([x,y],i) => i ? path.lineTo(x,y) : path.moveTo(x,y))
      path.closePath(); return path
    })
    const samples: ImageData['data'][] = []
    for (const data of frames) {
      const img = new Image(); img.src = 'data:image/png;base64,'+data; await img.decode()
      canvas.width=img.width; canvas.height=img.height; ctx.drawImage(img,0,0)
      samples.push(ctx.getImageData(0,0,img.width,img.height).data)
    }
    return samples.slice(1).map(pixels => {
      let total=0, xsum=0, lit=0, spill=0
      const facets = polygons.map(() => 0)
      for (let y=0;y<canvas.height;y+=3) for (let x=0;x<canvas.width;x+=3) {
        const k=4*(y*canvas.width+x)
        // Compare the rendered glass with the bare plate, including the frame between panes.
        const change=Math.max(...[0,1,2].map(channel=>Math.abs(pixels[k+channel]-samples[0][k+channel])))
        if (change<7) continue
        const face=polygons.findIndex(p=>ctx.isPointInPath(p,x+.5,y+.5))
        if(face<0)spill++; else facets[face]+=change
        total+=change; xsum+=x*change; lit++
      }
      return {center:xsum/total,lit,spill,onGlass:lit-spill,facets:facets.filter(value=>value>250).length}
    })
  },{frames,glass})
  const stats = samples.slice(0,-1)
  expect(start.onGlass).toBeLessThan(4)
  expect(samples.at(-1)!.onGlass).toBeLessThan(4)
  for (const row of stats) {
    expect(row.lit).toBeGreaterThan(60)
    expect(row.spill).toBeLessThan(row.lit*.035+1)
  }
  expect(stats.some(row => row.facets >= 2)).toBe(true)
  for(let i=1;i<stats.length;i++) {
    expect(stats[i].center-stats[i-1].center).toBeGreaterThan(-3)
    expect(stats[i].center-stats[i-1].center).toBeLessThan(140)
  }
  expect(stats.at(-1)!.center-stats[0].center).toBeGreaterThan(55)
})

test('one sky from the home star map is visible behind the heading and member directory', async ({page}) => {
  const sky = () => page.locator('.public-space .galactic-ribbon').evaluate(el => getComputedStyle(el).backgroundImage)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [theme,width] of [['dark',1436],['light',390]] as const) {
    await page.setViewportSize({width,height:861})
    await page.goto('./')
    if (await page.locator('html').getAttribute('data-theme') !== theme)
      await page.getByRole('button',{name:/^切换(?:到)?.*模式$/}).click()
    const chartSky = await sky()
    expect(chartSky).toContain(theme === 'dark' ? 'csa-observatory-sky' : 'day-alpine-observatory')
    await page.locator('.node-contributors a').click()
    const heading = page.locator('.public-sky-heading'), backdrop = page.locator('.atlas-backdrop')
    await expect(heading).toHaveAttribute('data-motif','network')
    await expect(backdrop).toHaveCount(1)
    expect(await sky()).toBe(chartSky)
    const header = (await heading.boundingBox())!, skyBox = (await backdrop.boundingBox())!
    expect(skyBox.y).toBeCloseTo(header.y,0)
    expect(skyBox.height).toBeGreaterThan(header.height + 50)
    await expect(heading).toHaveCSS('background-color','rgba(0, 0, 0, 0)')
    await expect(heading).toHaveCSS('background-image','none')
  }
})

for (const width of [1436, 390]) {
  test(`the gold head and its tapered exposure read on both mirrors at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 861 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('contributors')
    const stage = page.locator('.mirror-scene'), optics = stage.locator('.mirror-optics')
    await decodeArtwork(stage.locator('.mirror-photo'))
    const heading = page.locator('.public-sky-heading')
    await expect(heading.getByText(/太阳观测原图|NASA\s*\/\s*SDO/)).toHaveCount(0)
    await expect(heading.locator('a[href*="sdo.gsfc.nasa.gov"]')).toHaveCount(0)
    expect(await stage.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0)
    const area = (await stage.boundingBox())!
    const positions = await optics.evaluate(el => {
      return ['near','upper'].flatMap(bank => {
        const pose = el.querySelector<SVGGraphicsElement>(`[data-bank="${bank}"] .meteor-pose`)!
        const matrix = pose.getScreenCTM()!
        return [[0, 0], [-53, 0], [-64, 25], [66, 0]].map(([x, y]) => {
          const p = new DOMPoint(x, y).matrixTransform(matrix)
          return [p.x, p.y]
        })
      })
    })
    for (const theme of ['dark', 'light']) {
      if (await page.locator('html').getAttribute('data-theme') !== theme)
        await page.getByRole('button', { name: /^切换(?:到)?.*模式$/ }).click()
      await optics.evaluate(el => { el.style.visibility = 'visible' })
      const lit = (await stage.screenshot({scale:'css'})).toString('base64')
      await optics.evaluate(el => { el.style.visibility = 'hidden' })
      const bare = (await stage.screenshot({scale:'css'})).toString('base64')
      const deltas = await page.evaluate(async ({lit,bare,positions,area}) => {
        async function getPixels(data: string) {
          const img = new Image()
          img.src = 'data:image/png;base64,' + data
          await img.decode()
          const c = document.createElement('canvas')
          c.width = img.width; c.height = img.height
          const ctx = c.getContext('2d')!
          ctx.drawImage(img,0,0)
          return positions.map(([x,y]) => {
            const rgba = ctx.getImageData(Math.round(x-area.x)-1, Math.round(y-area.y)-1, 3, 3).data
            return (rgba[1]+rgba[5]+rgba[9]+rgba[13]+rgba[17]+rgba[21]+rgba[25]+rgba[29]+rgba[33])/9
          })
        }
        const a = await getPixels(lit), b = await getPixels(bare)
        return a.map((v,i) => v-b[i])
      }, {lit,bare,positions,area})
      for (const offset of [0, 4]) {
        expect(deltas[offset], theme + ' illuminated head').toBeGreaterThan(15)
        expect(deltas[offset+1], theme + ' filament behind head').toBeGreaterThan(5)
        expect(deltas[offset+1]).toBeGreaterThan(deltas[offset+2]+4)
        expect(Math.abs(deltas[offset+3]), theme + ' sky ahead').toBeLessThan(5)
      }
    }
  })
}

test('both mirror banks share a clock and their images continue forward after crossing a frame', async ({page}) => {
  await page.goto('contributors')
  const stage = page.locator('.mirror-scene')
  const sample = () => stage.evaluate(el => Array.from(el.querySelectorAll<SVGGraphicsElement>('.meteor-pose')).map(node => {
    const m = node.getCTM()!
    return { x: m.e, y: m.f, scale: Math.hypot(m.a,m.b) }
  }))
  await seekStage(stage, '.mirror-flight', .43)
  const before = await sample()
  await seekStage(stage, '.mirror-flight', .62)
  const after = await sample()
  expect(before).toHaveLength(3)
  for (let i = 0; i < before.length; i++) {
    expect(after[i].x - before[i].x).toBeGreaterThan(30)
    expect(after[i].y).toBeGreaterThan(before[i].y)
    expect(after[i].scale).toBeGreaterThan(before[i].scale)
  }
})

test('the archive window tells the impact and repair story while the public learning guide works', async ({page}) => {
  await page.route('**/api/sys/user/info', route => route.fulfill({json:{code:401,message:'请登录'}}))
  await page.goto('resources')
  const scene=page.locator('.archive-scene'), canvas=scene.locator('canvas')
  await expect(scene).toHaveAttribute('data-playback','running')
  await expect(page.getByRole('heading',{name:'资源库',exact:true})).toBeVisible()
  await decodeArtwork(scene.locator('img'))
  const sample=async (seconds:number,phase:string) => {
    await canvas.evaluate(async (node,t) => {
      const clock=node.getAnimations()[0]
      clock.pause(); clock.currentTime=t*1000
      await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
    },seconds)
    await expect(scene).toHaveAttribute('data-phase',phase)
    return canvas.evaluate(el=>{
      const c=el as HTMLCanvasElement, g=c.getContext('2d')!
      const pixels=g.getImageData(0,0,c.width,c.height).data
      const region=(left:number,top:number,right:number,bottom:number)=>{
        let warm=0,blue=0,lum=0,n=0
        for(let y=top;y<bottom;y+=2) for(let x=left;x<right;x+=2){
          const k=4*(Math.floor((y-68)/550*c.height)*c.width+Math.floor((x-1190)/730*c.width))
          const a=pixels[k+3]/255
          warm+=Math.max(0,pixels[k]-pixels[k+2])*a
          blue+=Math.max(0,pixels[k+2]-pixels[k])*a
          lum+=(pixels[k]*.21+pixels[k+1]*.72+pixels[k+2]*.07)*a;n++
        }
        return {warm:warm/n,blue:blue/n,lum:lum/n}
      }
      return {
        planet:region(1737,206,1774,225), cracks:region(1700,217,1806,303),
        plume:region(1702,263,1738,287), impactCore:region(1742,244,1758,259),
        rock:region(1787,215,1796,226), core:region(1759,241,1770,252),
        band:region(1673,265,1876,318), leftArc:region(1659,192,1703,273),
        upperArc:region(1744,140,1860,186), cloak:region(1767,344,1838,420),
      }
    })
  }
  const quiet=await sample(.2,'quiet')
  await sample(1.28,'approach')
  const cracked=await sample(1.82,'impact'), flash=await sample(2.04,'impact')
  const chunks=await sample(2.70,'impact')
  const dust=await sample(3.59,'fragments'), arrival=await sample(4.22,'arrival')
  const vortex=await sample(6.02,'repair'), rim=await sample(8.60,'restored')
  const repaired=await sample(9.95,'restored'), next=await sample(12.36,'restored')
  expect(cracked.cracks.warm).toBeGreaterThan(quiet.cracks.warm+25)
  // The original oblique plume reaches below the contact point while the core glows white-gold.
  expect(flash.plume.warm).toBeGreaterThan(100)
  expect(flash.impactCore.lum).toBeGreaterThan(185)
  // At reference pose 6 an opaque boulder silhouettes against the hot core immediately beside it.
  expect(chunks.core.lum).toBeGreaterThan(chunks.rock.lum+55)
  expect(dust.band.warm).toBeGreaterThan(arrival.band.warm+20)
  expect(arrival.cloak.blue).toBeGreaterThan(quiet.cloak.blue+5)
  // The same repair stroke extends above the old limb and wraps around its far left.
  expect(vortex.upperArc.blue).toBeGreaterThan(arrival.upperArc.blue+28)
  expect(vortex.leftArc.blue).toBeGreaterThan(arrival.leftArc.blue+35)
  expect(rim.planet.blue).toBeGreaterThan(dust.planet.blue+24)
  expect(repaired.upperArc.blue).toBeLessThan(vortex.upperArc.blue-24)
  expect(next.planet.lum).toBeCloseTo(quiet.planet.lum,1)
  const topic=page.getByRole('group',{name:'资料方向'}).getByRole('button',{name:'比赛题解'})
  await topic.click()
  await expect(topic).toHaveAttribute('aria-pressed','true')
  await expect(page.getByRole('heading',{name:'用三组输入复盘奇偶判断'})).toBeVisible()
  await expect(page.getByRole('link',{name:/登录后查看比赛题解/})).toBeVisible()
})

test('the restored Earth retains its original limb through the entire camera handoff and loop', async ({page}) => {
  await page.goto('resources')
  const scene=page.locator('.archive-scene'), canvas=scene.locator('canvas')
  await expect(scene).toHaveAttribute('data-playback','running')
  const frames=await canvas.evaluate(async node=>{
    const c=node as HTMLCanvasElement, g=c.getContext('2d')!
    const clock=c.getAnimations()[0]
    clock.pause()
    const samples=[]
    for(const t of [.2,7.6,7.92,8.12,8.35,8.6,8.89,9.13,9.34,9.54,9.73,9.95,10.85,11.88,12.39,.01]){
      clock.currentTime=t*1000
      await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
      const sx=c.width/730, sy=c.height/550
      const data=g.getImageData(0,0,c.width,c.height).data
      // Follow the opaque disc, ignoring the translucent light outside its limb.
      const radius=(dx:number,dy:number)=>{
        for(let r=84;r>=0;r--){
          const x=Math.floor((1748-1190+r*dx)*sx), y=Math.floor((258-68+r*dy)*sy)
          if(data[(y*c.width+x)*4+3]>=235)return r
        }
        return 0
      }
      samples.push({t, left:radius(-1,0),right:radius(1,0),top:radius(0,-1)})
    }
    return samples
  })
  for (const f of frames) {
    for(const edge of ['left','right','top'] as const){
      expect(Math.abs(f[edge]-frames[0][edge]),`${edge} at ${f.t}s`).toBeLessThanOrEqual(2)
    }
  }
})

test('the archive frames both subjects on mobile and holds the repaired view for reduced motion', async ({page}) => {
  await page.setViewportSize({width:390,height:844})
  await page.goto('resources')
  const scene=page.locator('.archive-scene'), title=page.getByRole('heading',{name:'资源库',exact:true})
  for(const theme of ['light','dark']){
    if(await page.locator('html').getAttribute('data-theme')!==theme)
      await page.getByRole('button',{name:/^切换(?:到)?.*模式$/}).click()
    await page.emulateMedia({reducedMotion:'reduce'})
    await expect(scene).toHaveAttribute('data-playback','still')
    await expect(scene).toHaveAttribute('data-phase','restored')
    const geometry=await scene.evaluate(el=>{
      const view=el.getBoundingClientRect(),plate=el.querySelector('img')!.getBoundingClientRect()
      return {left:plate.x+1660/1920*plate.width,right:plate.x+1914/1920*plate.width,
        top:plate.y+145/685*plate.height,foot:plate.y+461/685*plate.height,handX:plate.x+1708/1920*plate.width,viewTop:view.y,viewBottom:view.bottom,
        clocks:el.getAnimations({subtree:true}).length}
    })
    expect(geometry.clocks).toBe(0)
    expect(geometry.left).toBeGreaterThan(0);expect(geometry.right).toBeLessThanOrEqual(390)
    expect(geometry.top).toBeGreaterThan(geometry.viewTop)
    expect(geometry.foot).toBeLessThan(geometry.viewBottom)
    const titleRight=await title.evaluate(el=>{
      const range=document.createRange();range.selectNodeContents(el);return range.getBoundingClientRect().right
    })
    expect(geometry.handX).toBeGreaterThan(titleRight+8)
    await page.emulateMedia({reducedMotion:'no-preference'})
    await expect(scene).toHaveAttribute('data-playback','running')
  }
  await page.addStyleTag({content:'.atlas-body {min-height:180vh}'})
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight))
  await expect(scene).toHaveAttribute('data-playback','paused')
  await page.evaluate(()=>window.scrollTo(0,0))
  await expect(scene).toHaveAttribute('data-playback','running')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390)
})

async function openComet(page: Page) {
  const date = new Date('2026-11-22T14:00:00Z')
  await page.clock.install({ time: date })
  await page.clock.pauseAt(new Date(date.getTime() + 10000))
  await page.goto('competitions')
  const scene = page.locator('.comet-scene')
  await Promise.all(['.comet-circuit', '.comet-ring-front', '.comet-rock'].map(layer => decodeArtwork(scene.locator(layer).first())))
  return scene
}

async function trailLight(scene: Locator) {
  return scene.locator('canvas.comet-trail').evaluate(node => {
    const canvas = node as HTMLCanvasElement
    const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data
    let total = 0
    for (let i = 3; i < pixels.length; i += 4) total += pixels[i]
    return total
  })
}

for (const width of [1436, 390, 2120]) {
  test(`the 1–1–3 shower has five bright screen-edge exits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height:844 })
    const scene = await openComet(page), rocks = scene.locator('.comet-rock')
    await expect(rocks).toHaveCount(5)
    const rect = (await scene.boundingBox())!, edge = rect.x + rect.width
    const ring = scene.locator('.comet-ring-front'), stationaryRim = await ring.boundingBox()
    const crossed: (number | null)[] = Array(5).fill(null)
    const cleared = new Set<number>()
    const waveCounts = new Map([[900,1],[2410,0],[3500,1],[5000,0],[6560,3],[7776,0],[8270,0],[11000,1]])
    const times = new Set(waveCounts.keys())
    for (const [from,to] of [[1000,1880],[3600,4550],[6260,7776]]) {
      for (let t=from; t<=to; t+=24) times.add(t)
    }
    let previous = 0
    for (const t of [...times].sort((a,b) => a-b)) {
      await page.clock.runFor(t - previous)
      previous = t
      const heads = await rocks.evaluateAll(elements => elements.map(el => {
        const b = el.getBoundingClientRect()
        return { left:b.left, right:b.right, y:b.y+b.height/2, alpha:Number(getComputedStyle(el).opacity) }
      }))
      for (const [i, head] of heads.entries()) {
        if (head.alpha < .98) continue
        if (head.left<=edge && head.right>=edge) crossed[i] ??= head.y
        if (head.left>edge) cleared.add(i)
      }
      if (waveCounts.has(t)) {
        const onScreen = heads.filter(h => h.alpha > .5 && h.left < edge && h.right > rect.x && h.y > rect.y && h.y < rect.y+rect.height)
        expect(onScreen, `at ${t}ms`).toHaveLength(waveCounts.get(t)!)
        if (t===6560) {
          const [front, middle, rear] = onScreen
          expect(front.left).toBeGreaterThan(middle.right+2)
          expect(middle.left).toBeGreaterThan(rear.right+2)
        }
        if (t===7776) expect(await trailLight(scene)).toBeGreaterThan(0)
        if (t===8270) expect(await trailLight(scene)).toBe(0)
      }
    }
    expect(crossed.every(y => y!==null)).toBe(true)
    expect(cleared.size).toBe(5)
    const [high, middle, low] = crossed.slice(2) as number[]
    expect(middle-high).toBeGreaterThan(rect.height*.075)
    expect(low-middle).toBeGreaterThan(rect.height*.075)
    expect(await ring.boundingBox()).toEqual(stationaryRim)
  })
}

test('the live canvas pauses off screen, resumes on return and holds a still under reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 620 })
  const scene = await openComet(page)
  const rock = scene.locator('.comet-rock').first()
  const heading = page.locator('.public-sky-heading')
  const pose = () => rock.evaluate(el => getComputedStyle(el).transform)
  await page.addStyleTag({ content: '.atlas-body { min-height: 180vh; }' })
  await page.clock.runFor(230)
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(heading).toHaveAttribute('data-visible', 'false')
  const stopped = await pose()
  const light = await trailLight(scene)
  await page.clock.runFor(200)
  expect(await pose()).toBe(stopped)
  expect(await trailLight(scene)).toBe(light)
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(heading).toHaveAttribute('data-visible', 'true')
  await page.clock.runFor(130)
  const resumed = await pose()
  expect(resumed).not.toBe(stopped)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(pose).not.toBe(resumed)
  const still = await pose(), stillLight = await trailLight(scene)
  await page.clock.runFor(300)
  expect(await pose()).toBe(still)
  expect(await trailLight(scene)).toBe(stillLight)
  expect(stillLight).toBeGreaterThan(0)
})

test('the foreground dish tilts about its bearing while the observatory stays fixed', async ({ page }) => {
  await page.goto('about')
  const stage = page.locator('.dish-scene')
  const ground = stage.locator('.dish-landscape')
  const dish = stage.locator('.dish-sweep')
  await Promise.all([decodeArtwork(ground), decodeArtwork(dish.locator('image'))])
  const fixed = await ground.boundingBox()
  async function pose(phase: number) {
    await seekStage(stage, '.dish-sweep', phase)
    return dish.evaluate(node => {
      const el = node as SVGGraphicsElement
      const matrix = el.getScreenCTM()!
      const axle = new DOMPoint(0, 0).matrixTransform(matrix)
      const rim = new DOMPoint(el.getBBox().x, 0).matrixTransform(matrix)
      return { axle: [axle.x, axle.y], rim: [rim.x, rim.y] }
    })
  }
  const start = await pose(.08)
  const finish = await pose(.9)
  expect(finish.axle[0]).toBeCloseTo(start.axle[0], 2)
  expect(finish.axle[1]).toBeCloseTo(start.axle[1], 2)
  expect(Math.hypot(finish.rim[0] - start.rim[0], finish.rim[1] - start.rim[1])).toBeGreaterThan(9)
  expect(await ground.boundingBox()).toEqual(fixed)
})

test('incoming wavefronts reach the tilting mesh before the receiver glows', async ({ page }) => {
  await page.goto('about')
  const stage = page.locator('.dish-scene')
  const sample = (t: number) => stage.evaluate((el, time) => {
    for (const animation of el.getAnimations({ subtree: true })) {
      animation.pause()
      animation.currentTime = time
    }
    const wave = getComputedStyle(el.querySelector('.dish-wave')!)
    const ray = getComputedStyle(el.querySelector('.dish-return')!)
    return { x: new DOMMatrix(wave.transform).e, wave: Number(wave.opacity), ray: Number(ray.opacity),
      feed: Number(getComputedStyle(el.querySelector('.dish-focus')!).opacity) }
  }, t)
  const incoming = await sample(400), nearer = await sample(950), focus = await sample(2025), received = await sample(2810)
  expect(nearer.x).toBeGreaterThan(incoming.x)
  expect(nearer.wave).toBeGreaterThan(.5)
  expect(focus.ray).toBeGreaterThan(.5)
  expect(received.feed).toBeGreaterThan(.85)
  expect(incoming.feed).toBeLessThan(.3)
  expect(received.wave).toBe(0)
})

test('each illustration pauses when scrolled away and its timeline resumes on return', async ({ page }) => {
  await page.setViewportSize({ width: 1080, height: 540 })
  for (const { route, stage, actor } of scenes) {
    await test.step(route, async () => {
      await page.goto(route)
      // Empty fixture collections can otherwise fit entirely in the viewport.
      await page.addStyleTag({ content: '.atlas-body { min-height: 180vh; }' })
      const heading = page.locator('.public-sky-heading')
      const subject = page.locator(stage).locator(actor).first()
      await expect.poll(() => subject.evaluate(el => el.getAnimations()[0]?.playState)).toBe('running')
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
      await expect(heading).toHaveAttribute('data-visible', 'false')
      await expect.poll(() => subject.evaluate(el => el.getAnimations()[0]?.playState)).toBe('paused')
      const playStates = await page.locator(stage).evaluate(el => el.getAnimations({ subtree: true }).map(a => a.playState))
      expect(playStates.length).toBeGreaterThan(0)
      expect(playStates.every(state => state === 'paused')).toBe(true)
      const pausedAt = await subject.evaluate(async el => {
        const animation = el.getAnimations()[0]
        await animation.ready
        return Number(animation.currentTime)
      })
      await page.evaluate(() => window.scrollTo(0, 0))
      await expect(heading).toHaveAttribute('data-visible', 'true')
      await expect.poll(() => subject.evaluate(el => el.getAnimations()[0]?.playState)).toBe('running')
      await expect.poll(() => subject.evaluate(el => Number(el.getAnimations()[0].currentTime))).toBeGreaterThan(pausedAt)
    })
  }
})

test('mobile scenes stay visible and static in both themes with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const scene of [...scenes, { route: 'competitions', stage: '.comet-scene', actor: '.comet-trail' }]) {
    await test.step(scene.route, async () => {
      await page.goto(scene.route)
      const artwork = page.locator(scene.stage)
      const title = page.getByRole('heading', { level: 1 })
      const colors = new Set<string>()
      for (const theme of ['light', 'dark']) {
        if (await page.locator('html').getAttribute('data-theme') !== theme) {
          await page.getByRole('button', { name: /^切换(?:到)?.*模式$/ }).click()
        }
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        await expect(title).toBeInViewport()
        await expect(artwork).toBeInViewport()
        await expect(artwork).toHaveCSS('pointer-events', 'none')
        await expect(artwork.locator(scene.actor).first()).toHaveCSS('animation-name', 'none')
        expect(await artwork.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0)
        colors.add(await title.evaluate(el => getComputedStyle(el).color))
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
      }
      expect(colors.size).toBe(2)
    })
  }
})

for (const width of [1436,390]) {
  test(`daylight birds glide and beat their wings, respect pause and leave the night sky at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:844})
    const morning=new Date('2026-11-24T09:08:00+08:00')
    await page.clock.install({time:morning})
    await page.clock.pauseAt(new Date(+morning+5000))
    await page.goto('./')
    const hero=page.locator('.hero'), flock=hero.locator('.day-flock'), birds=flock.locator('.day-bird')
    if(await page.locator('html').getAttribute('data-theme')!=='light') await page.getByRole('button',{name:/^切换(?:到)?.*模式$/}).click({force:true})
    await expect(flock).toBeVisible()
    await expect(birds).toHaveCount(5)
    const pose=()=>birds.evaluateAll(els=>els.map(el=>[getComputedStyle(el).transform,el.querySelector('path')!.getAttribute('d')]))
    const start=await pose()
    await page.clock.runFor(560)
    const moved=await pose()
    expect(moved.filter((p,i)=>p[0]!==start[i][0] && p[1]!==start[i][1]).length).toBeGreaterThanOrEqual(3)
    await hero.locator('summary').click({force:true})
    await hero.getByRole('button',{name:'暂停星空动效'}).click({force:true})
    const paused=await pose(); await page.clock.runFor(600); expect(await pose()).toEqual(paused)
    await hero.getByRole('button',{name:'播放星空动效'}).click({force:true})
    await page.emulateMedia({reducedMotion:'reduce'})
    await expect(hero).toHaveAttribute('data-motion','reduced')
    const still=await pose(); await page.clock.runFor(500); expect(await pose()).toEqual(still)
    await hero.locator('summary').click({force:true})
    await page.getByRole('button',{name:/^切换(?:到)?.*模式$/}).click({force:true})
    await expect(flock).toBeHidden()
    await page.getByRole('button',{name:/^切换(?:到)?.*模式$/}).click({force:true})
    await expect(flock).toBeVisible()
    await hero.locator('summary').click({force:true})
    await hero.getByRole('slider').fill('45')
    await expect(hero).toHaveAttribute('data-daypart','night')
    await expect(hero.locator('.day-bird')).toHaveCount(0)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
  })
}
