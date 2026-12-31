import { HEIGHT, STOPS, WIDTH, type Pen, type Realm, type World } from './world'
import { traveller } from './traveller'
import type { Walk } from './motion'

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

function wake(g: Pen, f: Walk, color: string) {
  if (f.reduced) return
  if (f.landed < .45) {
    const q = f.landed / .45
    g.globalAlpha = (1 - q) * .85
    g.beginPath()
    g.strokeStyle = color
    g.lineWidth = 2.2
    g.ellipse(f.x, f.y, 12 + q * 41, 4 + q * 5, 0, 0, Math.PI * 2)
    g.stroke()
  }
  if (f.run > .12) {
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
      glint(g, STOPS[f.hit] + Math.cos(a) * r, 327 + Math.sin(a) * r * .71 - 64 * q, Math.sin(q * Math.PI) * (i % 2 ? 9 : 15), i % 3 === 1 ? color : '#fff5cd')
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
  function layer(image: HTMLCanvasElement, camera: number) {
    g!.drawImage(image, -camera, 0, WIDTH, HEIGHT)
  }
  function dynamic(fn: World['air'], frame: Walk) {
    if (!fn) return
    g!.save()
    g!.translate(-frame.camera, 0)
    g!.beginPath()
    fn(g!, frame)
    g!.restore()
  }
  function actor(ctx: Pen, f: Walk) {
    traveller(ctx, f, realm)
    wake(ctx, f, world.accent)
  }
  return {
    paint(f: Walk) {
      const mid = (WIDTH - f.width) / 2
      g.setTransform(canvas.width / f.width, 0, 0, canvas.height / HEIGHT, 0, 0)
      layer(sky, f.camera * .32 + mid * .68)
      layer(scenery, f.camera * .63 + mid * .37)
      dynamic(world.air, f)
      layer(deck, f.camera)
      dynamic(world.animate, f)
      g.save()
      g.translate(-f.camera, 0)
      actor(g, f)
      g.restore()
      dynamic(world.foreground, f)
    },
    release() {
      for (const layer of [sky, scenery, deck, canvas]) layer.width = layer.height = 0
    },
  }
}
