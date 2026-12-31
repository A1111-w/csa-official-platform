import { crossesAbove, drawEscort, follow, skyFrame } from './escort'
import { trace } from './wake'
import { HEIGHT, WIDTH, type Pen, type Realm, type World } from './world'
import { traveller } from './traveller'
import { configure, type Walk } from './motion'
import { footprints } from './footprints'

type Group = 'mountains' | 'atelier' | 'foundry'
const chunks: Record<Group, () => Promise<Partial<Record<Realm, World>>>> = {
  mountains: async () => (await import('./mountains')).mountains,
  atelier: async () => (await import('./atelier')).atelier,
  foundry: async () => (await import('./foundry')).foundry,
}
function groupOf(realm: Realm): Group {
  switch (realm) {
    case 'wang-yuwei': case 'lin-zhiyuan': case 'zhou-baichuan': case 'gu-mingche': return 'mountains'
    case 'chen-yingxue': case 'shen-jiahe': case 'he-yishan': case 'jiang-shuning': return 'atelier'
    default: return 'foundry'
  }
}

// Browsers can cache the rejection for a module URL. A retry must address the
// same built chunk under a fresh module key, without reloading an unsaved CV.
// Accept only Vite's hashed sibling in this script's trusted directory. No page
// content, external URL, router parameter or profile field can choose a module.
const recovery = new Map<Group, URL>()
function remember(group: Group, error: unknown) {
  const folder = new URL('.', import.meta.url)
  if (import.meta.env.DEV) {
    recovery.set(group, new URL(group + '/index.ts', folder))
    return
  }
  const message = error instanceof Error ? error.message : ''
  const urls = performance.getEntriesByType('resource').map(resource => resource.name)
  const names = message.match(/(?:mountains|atelier|foundry)-[A-Za-z0-9_-]{8}\.js\b/g) || []
  for (const filename of names) {
    if (message.includes(folder.href + filename)) urls.push(folder.href + filename)
  }
  for (let i = urls.length - 1; i >= 0; i--) {
    const file = urls[i].slice(folder.href.length)
    if (urls[i].startsWith(folder.href + group + '-') && /^(?:mountains|atelier|foundry)-[A-Za-z0-9_-]{8}\.js$/.test(file)) {
      recovery.set(group, new URL(file, folder))
      return
    }
  }
}

let attempt = 0
export async function loadWorld(realm: Realm, retry = false): Promise<World> {
  const group = groupOf(realm)
  const url = retry && recovery.get(group)
  if (url) {
    url.searchParams.set('retry', String(++attempt))
    const module = await import(/* @vite-ignore */ url.href)
    const loaded = module[group]
    if (!loaded?.[realm]) throw new Error('Missing landscape')
    recovery.delete(group)
    chunks[group] = async () => loaded
  }
  try {
    const art = await chunks[group]()
    const landscape = art[realm]
    if (!landscape) throw new Error('Missing landscape')
    return landscape
  } catch (error) {
    remember(group, error)
    throw error
  }
}

function glint(g: Pen, x: number, y: number, r: number, color: string) {
  g.save()
  g.translate(x, y)
  g.scale(r * 0.69, r)
  g.fillStyle = color
  g.beginPath()
  g.moveTo(0, -1)
  g.quadraticCurveTo(.08, -.16, 1, 0)
  g.quadraticCurveTo(.08, .16, 0, 1)
  g.quadraticCurveTo(-.08, .16, -1, 0)
  g.quadraticCurveTo(-.08, -.16, 0, -1)
  g.fill()
  g.restore()
}

// A small glint on each discoverable part doubles as a precise hit cue.
function signals(g: Pen, f: Walk, color: string) {
  f.targets.forEach((target, i) => {
    if (target.x + target.rx < f.camera || target.x - target.rx > f.camera + f.width) return
    const state = f.sights[i]
    const wave = f.reduced ? 0 : Math.sin(f.t * 2.3 + .85 * i)
    const dx = target.x + target.rx * .55, dy = target.y - target.ry * .55
    const radius = (state.hover ? 17 : state.near || !state.hits ? 10 : 5) + wave * 1.8
    g.save()
    g.translate(dx, dy)
    g.globalAlpha = state.hits && !state.hover ? .67 : .98
    g.beginPath()
    g.fillStyle = '#0a1227c9'
    g.ellipse(0,0, radius * .9, radius * .9, 0, 0, Math.PI * 2)
    g.fill()
    g.lineWidth = 1.35
    g.strokeStyle = color
    g.stroke()
    glint(g, 0, 0, radius * .83, '#fff6cf')
    if (state.hover || !state.hits) {
      glint(g, -radius, -radius + wave * 2, 3, '#fffbda')
      glint(g, radius * .68, -radius * 1.4, 3.5 + wave, color)
    }
    g.restore()
  })
}

function wake(g: Pen, f: Walk, color: string) {
  if (f.reduced) return
  if (f.landed < .45) {
    const q = f.landed / .45
    g.globalAlpha = (1 - q) * .85
    g.beginPath()
    g.strokeStyle = color
    g.lineWidth = 2.2
    g.ellipse(f.x, f.ground, 12 + q * 41, 4 + q * 5, Math.atan(f.incline), 0, Math.PI * 2)
    g.stroke()
  }
  if (!f.riding && f.run > .12) {
    for (let i = 0; i < 7; i++) {
      const q = (i / 7 + f.t * 1.73) % 1
      g.globalAlpha = f.run * (1 - q)
      glint(g, f.x - f.facing * (16 + q * 58), f.y - 6 - (13 + (i % 4) * 8) * q, 1.5 + (i % 3) * 1.6, i % 2 ? '#fffbe1' : color)
    }
  }
  if (f.hit >= 0 && f.age < 1.16) {
    for (let i = 0; i < 13; i++) {
      const q = (f.age - (i % 4) * .06) / .95
      if (q < 0 || q > 1) continue
      const a = i * 2.4
      const r = 54 + 85 * Math.sin(q * 1.92)
      g.globalAlpha = 1 - q
      glint(g, f.trail.stops[f.hit] + Math.cos(a) * r, f.trail.y(f.trail.stops[f.hit]) - 115 + Math.sin(a) * r * .71 - 64 * q, Math.sin(q * Math.PI) * (i % 2 ? 9 : 15), i % 3 === 1 ? color : '#fff5cd')
    }
  }
  if (f.finish < 2.8) {
    for (let i = 0; i < 43; i++) {
      const q = (f.finish - (i * 0.13) % 1) / 1.8
      if (q < 0 || q > 1) continue
      g.globalAlpha = Math.sin(q * Math.PI)
      const x = f.camera + f.width * (i * 0.618 % 1) + Math.sin(q * 4 + i) * 52
      glint(g, x, (i % 4) * 32 + 406 * q * q, 5 + i % 9, i % 3 ? '#fff4b3' : color)
    }
  }
}

function cached(draw: (g: Pen) => void, ratio: number) {
  const layer = document.createElement('canvas')
  layer.width = Math.round(WIDTH * ratio)
  layer.height = Math.round(HEIGHT * ratio)
  const g = layer.getContext('2d')
  if (!g) throw new Error('Missing layer')
  g.scale(layer.width / WIDTH, layer.height / HEIGHT)
  draw(g)
  return layer
}

// Keep one set of static layers per visible résumé. The backing store is bounded
// even for panoramic monitors, and resizing the camera never repaints a landscape.
export function renderer(canvas: HTMLCanvasElement, realm: Realm, world: World) {
  const g = canvas.getContext('2d', { alpha: false })
  if (!g) throw new Error('Missing 2D canvas')
  const ratio = Math.min(1.55, Math.max(1, window.devicePixelRatio * 0.78))
  const sky = cached(world.sky, ratio)
  const scenery = cached(world.scenery, ratio)
  const deck = cached(world.deck, ratio)
  function composite(ctx: Pen, f: Walk, mode: 'live' | 'portrait' | 'scenery') {
    function layer(image: HTMLCanvasElement, camera: number) {
      ctx.drawImage(image, -camera, 0, WIDTH, HEIGHT)
    }
    function dynamic(fn: World['air']) {
      if (!fn) return
      ctx.save()
      ctx.translate(-f.camera, 0)
      ctx.beginPath()
      fn(ctx, f)
      ctx.restore()
    }
    const animal=world.companion
    if (animal && !f.guide.ready) follow(f,animal,0)
    const skyView=animal && f.guide.blend>0 ? skyFrame(f) : undefined
    const mid = (WIDTH - f.width) / 2
    const sy = ctx.canvas.height / f.height
    ctx.setTransform(ctx.canvas.width / f.width, 0, 0, sy, 0, -f.cameraY * sy)
    layer(sky, f.camera * .32 + mid * .68)
    layer(scenery, f.camera * .63 + mid * .37)
    if (skyView && animal) dynamic(pen=>animal.skyLight(pen,skyView))
    dynamic(world.air)
    layer(deck, f.camera)
    dynamic(world.animate)
    if (skyView && animal) dynamic(pen=>animal.radiance(pen,skyView))
    ctx.save()
    ctx.translate(-f.camera, 0)
    if (mode === 'live') {
      footprints(ctx, f, world.accent)
      trace(ctx, f, realm)
      signals(ctx, f, world.accent)
    }
    if (mode !== 'scenery') {
      const overhead=animal && crossesAbove(f)
      if (animal && !overhead) drawEscort(ctx, f, animal, world.accent)
      traveller(ctx, f, realm)
      if (overhead) drawEscort(ctx, f, animal, world.accent)
    }
    if (mode === 'live') wake(ctx, f, world.accent)
    ctx.restore()
    dynamic(world.foreground)
  }
  return {
    paint(f: Walk) {
      if (world.trail && f.trail !== world.trail) configure(f,world.trail,world.sights,world.ride)
      composite(g, f, 'live')
    },
    // Reuse the resident layers. The viewfinder owns one separate, fixed-size
    // output buffer; its timeline never seeks or replaces the user's walk.
    capture(target: Pen, frame: Walk, withVisitor: boolean) {
      composite(target, frame, withVisitor ? 'portrait' : 'scenery')
    },
    release() {
      for (const layer of [sky, scenery, deck, canvas]) layer.width = layer.height = 0
    },
  }
}
