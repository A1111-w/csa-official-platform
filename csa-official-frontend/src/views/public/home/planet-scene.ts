import type { Daypart } from './solar-theme'
import { markStars, traceCsa } from './csa-mark'
import { createRingDust } from './ring-dust'
import { meteorsAt } from './meteors'
import { inclination, polarRatio, projectPlanet, ringOpening } from './sky-projection'

type Color = number[]
type ColorKey = 'shadow' | 'sea' | 'bright' | 'ice' | 'rim' | 'ring' | 'ember'
type Palette = Record<ColorKey, Color> & { light: number[]; ambient: number; stars: number }
type Lighting = { key: string | number; palette: Palette }
type Star = { x: number; y: number; radius: number; phase: number }

export type PlanetFrame = {
  time: number
  daypart: Daypart
  minute: number
  formed: number
  daylight: number
}

export function createPlanetScene(canvas: HTMLCanvasElement, starMap: HTMLCanvasElement) {
  if (typeof CanvasRenderingContext2D === 'undefined') return null
  const drawingContext = canvas.getContext('2d')
  if (!drawingContext) return null
  const context: CanvasRenderingContext2D = drawingContext
  const tau = Math.PI * 2
  const clamp = (value: number, minimum: number, maximum: number) => Math.min(maximum, Math.max(minimum, value))
  const mix = (a: number, b: number, ratio: number) => a + (b - a) * ratio
  const color = (rgb: Color, alpha = 1) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`
  const palettes: Record<Daypart, Palette> = {
    dawn: { shadow: [13, 19, 39], sea: [177, 126, 112], bright: [255, 229, 193], ice: [173, 137, 154], rim: [203, 221, 250], ring: [255, 229, 197], ember: [255, 187, 157], light: [-.79, -.56, .245], ambient: .11, stars: .78 },
    day: { shadow: [20, 28, 47], sea: [170, 149, 136], bright: [255, 244, 210], ice: [148, 158, 179], rim: [187, 228, 248], ring: [250, 233, 204], ember: [255, 207, 143], light: [-.65, -.63, .425], ambient: .14, stars: .57 },
    dusk: { shadow: [24, 17, 40], sea: [190, 128, 111], bright: [255, 226, 189], ice: [162, 127, 148], rim: [240, 205, 226], ring: [255, 214, 175], ember: [255, 171, 124], light: [-.81, -.53, .249], ambient: .11, stars: .88 },
    night: { shadow: [12, 14, 32], sea: [170, 134, 132], bright: [255, 228, 196], ice: [150, 130, 161], rim: [194, 208, 245], ring: [244, 220, 192], ember: [255, 197, 136], light: [-.85, -.48, .216], ambient: .10, stars: 1 },
  }
  const colorKeys: ColorKey[] = ['shadow', 'sea', 'bright', 'ice', 'rim', 'ring', 'ember']
  const solarStops: [number, Daypart][] = [
    [0, 'night'], [265, 'night'], [425, 'dawn'], [675, 'day'],
    [875, 'day'], [1095, 'dusk'], [1320, 'night'], [1440, 'night'],
  ]
  let paletteCache: Lighting | undefined

  function paletteAt(minute: number, daypart: Daypart): Lighting {
    if (!Number.isFinite(minute)) {
      const key = Object.hasOwn(palettes, daypart) ? daypart : 'night'
      return { key, palette: palettes[key] }
    }
    const sample = (Math.round(clamp(minute, 0, 1439) / 3) * 3) % 1440
    if (paletteCache?.key === sample) return paletteCache
    const upper = solarStops.findIndex(([time]) => time > sample)
    const [start, before] = solarStops[upper - 1]
    const [end, after] = solarStops[upper]
    if (before === after) return { key: before, palette: palettes[before] }
    const time = (sample - start) / (end - start)
    const blend = time * time * (3 - 2 * time)
    const previous = palettes[before]
    const next = palettes[after]
    const colors = { ...previous }
    for (const name of colorKeys) {
      colors[name] = previous[name].map((channel, index) => Math.round(mix(channel, next[name][index], blend)))
    }
    const palette: Palette = {
      ...colors,
      light: previous.light.map((strength, index) => mix(strength, next.light[index], blend)),
      ambient: mix(previous.ambient, next.ambient, blend),
      stars: mix(previous.stars, next.stars, blend),
    }
    paletteCache = { key: sample, palette }
    return paletteCache
  }

  // Ring optical density is sampled along the equatorial plane. The transparent
  // Cassini division and dim C ring stay visible against both sky and planet.
  const ringInner = 1.20
  const ringOuter = 2.32
  const ringSamples = 1024
  const ringDensity = new Float32Array(ringSamples)
  const ringTone = new Float32Array(ringSamples)
  function smooth(min: number, max: number, value: number) {
    const t = clamp((value - min) / (max - min), 0, 1)
    return t * t * (3 - 2 * t)
  }
  for (let i = 0; i < ringSamples; i++) {
    const r = mix(ringInner, ringOuter, i / (ringSamples - 1))
    const cRing = .27 * smooth(1.20, 1.48, r) * (1 - smooth(1.51, 1.55, r))
    const bRing = .94 * smooth(1.51, 1.57, r) * (1 - smooth(1.921, 1.945, r))
    const aRing = .67 * smooth(1.984, 1.998, r) * (1 - smooth(2.22, 2.26, r))
    const fRing = .3 * Math.exp(-((r - 2.293) ** 2) / .000011)
    const lanes = .84 + .085 * Math.sin(r * 125 + Math.sin(r * 49)) + .065 * Math.sin(r * 376) + .035 * Math.sin(r * 853)
    ringDensity[i] = (cRing + bRing + aRing + fRing) * lanes
    ringTone[i] = clamp(.31 + .28 * Math.cos(r * 26) + .22 * lanes + .15 * Math.sin(r * 113), 0, 1)
  }

  const planetSprite = document.createElement('canvas')
  const sphereContext = planetSprite.getContext('2d')
  if (!sphereContext) return null
  const sphereDrawing: CanvasRenderingContext2D = sphereContext
  const ringDust = createRingDust()
  if (!ringDust) return null
  const dust = ringDust
  let spriteKey = ''
  let spritePixels: ImageData
  let ringVisibility: ImageData
  let spriteScale = 0
  let width = 0
  let height = 0
  let pixelRatio = 1
  let lastTrails: ReturnType<typeof meteorsAt> | undefined
  let siderealMinute = -1
  let offsetX = 0
  let offsetY = 0
  let glint: { angle: number; time: number } | undefined
  let stars: Star[] = []
  let beacons: Star[] = []
  const starContext = starMap.getContext('2d')
  if (!starContext) return null
  const starDrawing: CanvasRenderingContext2D = starContext
  const starColors = ['#f5ebcf', '#adcfff', '#f7d3b4', '#ebf4ff', '#d2c5ff']
  const starPadding = 12

  function makeStars() {
    const scale = Math.min(pixelRatio, 1.5)
    const sw = width + 2 * starPadding
    const sh = height + 2 * starPadding
    starMap.width = Math.ceil(sw * scale)
    starMap.height = Math.ceil(sh * scale)
    starMap.style.width = sw + 'px'
    starMap.style.height = sh + 'px'
    siderealMinute = -1
    starDrawing.setTransform(scale, 0, 0, scale, starPadding * scale, starPadding * scale)
    let seed = 7919
    const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
    const count = clamp(Math.round(width * height / 1020), 180, 1400)
    stars = []
    beacons = []
    for (let i = 0; i < count; i++) {
      const x = random()
      const onBand = i % 3 === 0
      const y = onBand ? .03 + x * .27 + (random() + random() + random() - 1.5) * .13 : random() * .79
      const rank = random()
      const radius = .33 + Math.pow(rank, 7) * 1.02
      const phase = random() * tau
      const star = { x, y, radius, phase }
      stars.push(star)
      const colorIndex = Math.floor(random() * starColors.length)
      starDrawing.fillStyle = starColors[colorIndex]
      const fade = 1 - smooth(.54, .79, y)
      starDrawing.globalAlpha = (.3 + .65 * rank) * fade
      starDrawing.beginPath()
      starDrawing.arc(x * width, y * height, radius, 0, tau)
      starDrawing.fill()
      if (rank > .98 && y < .53) beacons.push(star)
    }
    starDrawing.globalAlpha = 1
    // A small pair of connected angle brackets references the association's
    // coding work. Unconnected stars and the active CSA formation stay distinct.
    for (const points of [
      [[.486, .133], [.463, .182], [.478, .224]],
      [[.514, .152], [.53, .185], [.511, .222]],
      [[.876, .315], [.91, .273], [.929, .291], [.954, .25]],
    ]) {
      starDrawing.beginPath()
      points.forEach(([x, y], i) => {
        if (!i) starDrawing.moveTo(x * width, y * height)
        else starDrawing.lineTo(x * width, y * height)
      })
      starDrawing.strokeStyle = 'rgba(174,199,239,.22)'
      starDrawing.lineWidth = .65
      starDrawing.stroke()
      for (const [x, y] of points) {
        starDrawing.fillStyle = 'rgba(225,225,247,.82)'
        starDrawing.beginPath()
        starDrawing.arc(x * width, y * height, 1.1, 0, tau)
        starDrawing.fill()
      }
    }
  }

  let projection = projectPlanet(0, 0)

  function resize() {
    const rect = canvas.getBoundingClientRect()
    const nextWidth = Math.round(rect.width)
    const nextHeight = Math.round(rect.height)
    if (!nextWidth || !nextHeight) return false
    const modestDevice = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4
    const nextRatio = Math.min(window.devicePixelRatio || 1, modestDevice ? 1.25 : 1.75)
    if (width === nextWidth && height === nextHeight && pixelRatio === nextRatio) return true
    width = nextWidth
    height = nextHeight
    pixelRatio = nextRatio
    canvas.width = Math.round(width * pixelRatio)
    canvas.height = Math.round(height * pixelRatio)
    lastTrails = undefined
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    projection = projectPlanet(width, height)
    spriteScale = Math.ceil(projection.radius * Math.max(1.2, pixelRatio))
    planetSprite.width = Math.ceil(spriteScale * 4.72)
    planetSprite.height = Math.ceil(spriteScale * 2.48)
    spritePixels = sphereDrawing.createImageData(planetSprite.width, planetSprite.height)
    ringVisibility = dust.resize(planetSprite.width, planetSprite.height)
    spriteKey = ''
    makeStars()

    return true
  }

  function ringIndex(r: number) {
    return Math.round((r - ringInner) / (ringOuter - ringInner) * (ringSamples - 1))
  }

  function renderPlanet(light: Lighting, squash: number) {
    const key = [light.key, squash].join('/')
    if (spriteKey === key) return
    spriteKey = key
    const pixels = spritePixels.data
    const sw = planetSprite.width
    const sh = planetSprite.height
    const p = light.palette
    const [lx, ly, lz] = p.light
    const c = Math.sqrt(1 - squash * squash)
    // World-space plane normal points towards the observer. At a given screen
    // pixel we compare the ring's z with the globe's z for true occultation.
    const lightDotNormal = -c * ly + squash * lz
    const grainScale = 1 / spriteScale
    for (let py = 0; py < sh; py++) {
      const y = (py + .5 - sh / 2) * grainScale
      const ringZ = c * y / squash
      const ringY = y / squash
      for (let px = 0; px < sw; px++) {
        const x = (px + .5 - sw / 2) * grainScale
        const idx = (py * sw + px) * 4
        const r2 = x * x + (y / polarRatio) ** 2
        const onDisc = r2 < 1
        const z = onDisc ? Math.sqrt(1 - r2) : 0
        const ringDistance = Math.sqrt(x * x + ringY * ringY)
        const ringSample = ringIndex(ringDistance)
        const density = ringDensity[ringSample] || 0
        const foregroundRing = density > .015 && (!onDisc || ringZ > z)
        if (!onDisc && !foregroundRing) {
          pixels[idx + 3] = 0
          ringVisibility.data[idx + 3] = 0
          continue
        }

        let surfaceLight = 0
        let surfaceTone = 0
        let limb = 0
        let sphereAlpha = 0
        if (onDisc) {
          const latitude = Math.asin(clamp(-c * y + squash * z, -1, 1))
          const longitude = Math.atan2(x, z)
          const drift = .009 * Math.sin(longitude * 4 + latitude * 9) + .005 * Math.sin(longitude * 12 - latitude * 24)
          const lat = latitude + drift
          surfaceTone = .50 + .16 * Math.sin(lat * 20) + .09 * Math.sin(lat * 45 + .7)
            + .06 * Math.sin(lat * 81) + .026 * Math.sin(lat * 163 + longitude)
          const incidence = x * lx + y * ly + z * lz
          surfaceLight = p.ambient + (1 - p.ambient) * Math.pow(Math.max(0, incidence), .62)
          const t = -(-c * y + squash * z) / lightDotNormal
          if (t > 0) {
            const intersection = Math.hypot(x + t * lx, y + t * ly, z + t * lz)
            surfaceLight *= 1 - .71 * (ringDensity[ringIndex(intersection)] || 0)
          }
          limb = (1 - z) ** 4 * Math.max(0, incidence + .15) * .32
          sphereAlpha = clamp((1 - Math.sqrt(r2)) * spriteScale + .5, 0, 1)
        }

        let ringLight = 0
        let ringAlpha = 0
        if (foregroundRing) {
          const projection = x * lx + y * ly + ringZ * lz
          const separation = ringDistance * ringDistance - projection * projection
          const shadow = projection < 0 ? smooth(.83, 1.1, separation) : 1
          const grain = Math.sin(px * 53.27 + py * 77.13) * .035
          ringLight = (.22 + .78 * shadow) * (.91 + grain)
          ringAlpha = clamp(density * 1.12, 0, .98)
        }
        const alpha = ringAlpha + sphereAlpha * (1 - ringAlpha)
        for (let k = 0; k < 3; k++) {
          const base = mix(p.sea[k], p.bright[k], surfaceTone)
          const discColor = mix(mix(p.shadow[k], base, surfaceLight), p.rim[k], limb)
          const dust = foregroundRing ? mix(p.ice[k], p.ring[k], ringTone[ringSample]) * ringLight : 0
          pixels[idx + k] = (dust * ringAlpha + discColor * sphereAlpha * (1 - ringAlpha)) / alpha
        }
        pixels[idx + 3] = alpha * 255
        ringVisibility.data[idx + 3] = 255 * ringAlpha * ringLight
      }
    }
    sphereDrawing.putImageData(spritePixels, 0, 0)
    dust.setVisibility(ringVisibility)
  }

  function paintMoon(x: number, y: number, r: number, palette: Palette) {
    const light = context.createRadialGradient(x - .72 * r, y - .42 * r, .08 * r, x - .42 * r, y - .32 * r, r * 1.18)
    light.addColorStop(0, '#fff2df')
    light.addColorStop(.36, color(palette.ring))
    light.addColorStop(.56, '#95877e')
    light.addColorStop(.69, '#544d5d')
    light.addColorStop(.76, '#272839')
    light.addColorStop(1, '#171a2b')
    context.fillStyle = light
    context.beginPath()
    context.arc(x, y, r, 0, tau)
    context.fill()
    context.fillStyle = 'rgba(80,67,70,.22)'
    for (const [dx, dy, size] of [[-.45, -.4, .16], [-.62, -.04, .12], [-.21, -.58, .1], [-.33, .05, .13]]) {
      context.beginPath()
      context.arc(x + dx * r, y + dy * r, size * r, 0, tau)
      context.fill()
    }
  }

  function positionStarField(palette: Palette, minute: number, night: number) {
    // The sidereal layer only changes with the clock. Keep it separate so
    // twinkling lights and orbiting ice never copy a full-screen bitmap.
    siderealMinute = minute
    const angle = minute / 1440 * tau
    offsetX = Math.sin(angle) * starPadding * .74
    offsetY = Math.cos(angle) * starPadding * .6
    starMap.style.opacity = String(night * palette.stars)
    starMap.style.transform = `translate(${offsetX - starPadding}px, ${offsetY - starPadding}px)`
  }

  function paintStars(palette: Palette, time: number, night: number) {
    context.fillStyle = '#e7e7ff'
    for (const { x, y, phase } of beacons) {
      const sx = x * width + offsetX
      const sy = y * height + offsetY
      context.globalAlpha = night * palette.stars * (.32 + .16 * Math.sin(time * 1.1 + phase))
      context.fillRect(sx - 3.4, sy - .36, 6.8, .72)
      context.fillRect(sx - .33, sy - 2.6, .66, 5.2)
    }
    context.globalAlpha = 1
  }

  function paintMeteors(palette: Palette, trails: ReturnType<typeof meteorsAt>, night: number) {
    for (const { x, y, tailX, tailY, size, opacity } of trails) {
      const dx = x - tailX
      const dy = y - tailY
      const length = Math.hypot(dx, dy)
      if (length < .1) continue
      const normalX = -dy / length
      const normalY = dx / length
      const tint = context.createLinearGradient(tailX, tailY, x, y)
      tint.addColorStop(0, color(palette.rim, 0))
      tint.addColorStop(.36, color(palette.rim, .17))
      tint.addColorStop(.73, color(palette.rim, .65))
      tint.addColorStop(.94, color(palette.bright, .96))
      tint.addColorStop(1, '#fff9ec')
      const strength = opacity * (.19 + .81 * night)
      context.fillStyle = tint
      for (const [spread, glow] of [[5.4, .26], [1.55, 1]]) {
        const sx = normalX * size * spread
        const sy = normalY * size * spread
        context.globalAlpha = strength * glow
        context.beginPath()
        context.moveTo(tailX, tailY)
        context.lineTo(x - dx * .025 + sx, y - dy * .025 + sy)
        context.quadraticCurveTo(x + dx * .016, y + dy * .016, x - dx * .025 - sx, y - dy * .025 - sy)
        context.closePath()
        context.fill()
      }
      context.globalAlpha = strength
      const radius = 7.4 * size
      const light = context.createRadialGradient(x, y, 0, x, y, radius)
      light.addColorStop(0, '#fff9ec')
      light.addColorStop(.22, color(palette.bright, .79))
      light.addColorStop(.52, color(palette.rim, .22))
      light.addColorStop(1, color(palette.rim, 0))
      context.fillStyle = light
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
      context.fillStyle = '#fffdf3'
      context.beginPath()
      context.arc(x, y, 1.3 * size, 0, tau)
      context.fill()
    }
    context.globalAlpha = 1
  }
  function paintConstellation(progress: number, time: number, palette: Palette) {
    if (progress < .008) return
    const mobile = width <= 720
    const letterWidth = Math.min(width * (mobile ? .36 : .2), 260)
    const scale = letterWidth / 264
    const letterHeight = 80 * scale
    // On phones leave the outer ring clear of the A, including its glow.
    const x = width * (mobile ? .23 : .60)
    const y = height * (mobile ? .258 : .155)
    const left = x - letterWidth / 2
    const top = y - letterHeight / 2
    context.save()
    context.translate(x, y)
    context.scale(letterWidth * .69, letterHeight * .95)
    const haze = context.createRadialGradient(0, 0, 0, 0, 0, 1)
    haze.addColorStop(0, color(palette.shadow, .52 * progress))
    haze.addColorStop(.60, color(palette.shadow, .33 * progress))
    haze.addColorStop(1, color(palette.shadow, 0))
    context.fillStyle = haze
    context.fillRect(-1, -1, 2, 2)
    context.restore()

    context.save()
    context.translate(left, top)
    context.scale(scale, scale)
    context.globalAlpha = smooth(.42, .85, progress)
    context.lineJoin = context.lineCap = 'round'
    traceCsa(context)
    // The filaments catch up with the gathering stars, then settle into solid strokes.
    if (progress < 1) context.setLineDash([205 * smooth(.42, .98, progress), 220])
    context.lineWidth = 3.4
    context.strokeStyle = 'rgba(14,27,45,.58)'
    context.stroke()
    const filament = context.createLinearGradient(8, 14, 256, 62)
    filament.addColorStop(0, '#ffdfab')
    filament.addColorStop(.47, '#fff4dd')
    filament.addColorStop(1, '#a9ecee')
    context.strokeStyle = filament
    context.lineWidth = mobile ? 1.65 : 1.35
    context.stroke()
    context.restore()

    for (const [i, { point: [u, v], bright }] of markStars.entries()) {
      const star = stars[(i * 31 + 7) % stars.length]
      const position = smooth(0, 1, progress * 1.19 - (i % 5) * .045)
      const arc = Math.sin(Math.PI * position) * Math.min(width, height) * .12
      const pointX = mix(star.x * width, left + u * scale, position) + arc * Math.cos(star.phase)
      const pointY = mix(star.y * height, top + v * scale, position) + arc * Math.sin(star.phase)
      const hue = u < 95 ? palette.ember : u > 175 ? [166, 233, 245] : palette.bright
      const shimmer = .90 + .10 * Math.sin(time * 1.3 + star.phase)
      const size = (bright ? 1.9 : .85 + (i % 3) * .18) * Math.min(1, scale + .15)
      if (arc > 1 && bright) {
        context.beginPath()
        context.moveTo(pointX, pointY)
        context.lineTo(pointX + (star.x * width - pointX) * .055, pointY + (star.y * height - pointY) * .055)
        context.strokeStyle = color(hue, Math.min(.52, arc / 80))
        context.lineWidth = size * .75
        context.stroke()
      }
      if (bright) {
        const extent = size * 5.8
        const halo = context.createRadialGradient(pointX, pointY, 0, pointX, pointY, extent)
        halo.addColorStop(0, color(hue, .71 * progress * shimmer))
        halo.addColorStop(.28, color(hue, .32 * progress * shimmer))
        halo.addColorStop(1, color(hue, 0))
        context.fillStyle = halo
        context.fillRect(pointX - extent, pointY - extent, extent * 2, extent * 2)
        const ray = size * 3.6 * shimmer
        context.fillStyle = color(hue, .86 * progress)
        context.beginPath()
        context.moveTo(pointX, pointY - ray)
        context.lineTo(pointX + size * .40, pointY - size * .40)
        context.lineTo(pointX + ray * .76, pointY)
        context.lineTo(pointX + size * .40, pointY + size * .40)
        context.lineTo(pointX, pointY + ray)
        context.lineTo(pointX - size * .40, pointY + size * .40)
        context.lineTo(pointX - ray * .76, pointY)
        context.lineTo(pointX - size * .40, pointY - size * .40)
        context.closePath()
        context.fill()
      }
      context.fillStyle = bright ? color([255, 250, 235], progress) : color(hue, progress * shimmer)
      context.beginPath()
      context.arc(pointX, pointY, size, 0, tau)
      context.fill()
    }
  }


  function illuminate(x: number, y: number, time: number) {
    const { radius } = projection
    if (!radius) return
    const dx = (x - projection.x) / radius
    const dy = (y - projection.y) / radius
    if (Math.hypot(dx, dy) > 2.65) return
    const lane = dx * Math.cos(inclination) - dy * Math.sin(inclination)
    glint = { angle: Math.acos(clamp(lane / 1.9, -.92, .92)), time }
    return glint.angle
  }

  function paint({ time, daypart, minute, formed, daylight }: PlanetFrame) {
    if ((!width || !height) && !resize()) return
    const lighting = paletteAt(minute, daypart)
    const { palette } = lighting
    const night = 1 - daylight
    const trails = meteorsAt(time, width, height, minute)
    const { mobile, radius, x, y } = projection
    // Redraw only the occupied regions, except when changing light or gathering
    // CSA from across the full sky. All erasure precedes drawing overlapping layers.
    const changed = siderealMinute !== minute
    if (changed) positionStarField(palette, minute, night)
    if (!changed && lastTrails && formed < .008) {
      for (const { x, y, tailX, tailY } of lastTrails) {
        context.clearRect(Math.floor(tailX) - 13, Math.floor(tailY) - 13, Math.ceil(x - tailX) + 26, Math.ceil(y - tailY) + 26)
      }
      if (night > 0) {
        for (const star of beacons) context.clearRect(star.x * width + offsetX - 5, star.y * height + offsetY - 4, 10, 8)
      }
      if (night > .01) context.clearRect(x - 2.74 * radius - 5, y - 1.64 * radius - 5, 5.48 * radius + 10, 3.28 * radius + 10)
    } else context.clearRect(0, 0, width, height)
    lastTrails = formed < .008 ? trails : undefined
    if (night > 0) paintStars(palette, time, night)
    paintMeteors(palette, trails, night)
    // The sun belongs to the daylight photograph. The ring system emerges at twilight.
    if (night > .01) {
      const squash = ringOpening
      renderPlanet(lighting, squash)
      context.save()
      context.globalAlpha = night * night
      // Project an inclined orbit just outside the dust lanes. The camera and
      // planetary axis remain fixed while the moon follows the ring plane.
      const phase = time * .11 - .82
      const orbit = (mobile ? 2.54 : 2.68) * radius
      const mx = orbit * Math.cos(phase)
      const my = orbit * .4 * Math.sin(phase)
      paintMoon(x + mx * Math.cos(inclination) + my * Math.sin(inclination), y - mx * Math.sin(inclination) + my * Math.cos(inclination), Math.max(4, radius * .092), palette)
      context.translate(x, y)
      context.rotate(-inclination)
      context.imageSmoothingQuality = 'high'
      const spriteWidth = planetSprite.width / spriteScale * radius
      const spriteHeight = planetSprite.height / spriteScale * radius
      context.drawImage(planetSprite, -spriteWidth / 2, -spriteHeight / 2, spriteWidth, spriteHeight)
      if (glint && time - glint.time >= 1.25) glint = undefined
      const movingIce = dust.render(spriteScale, squash, time, glint)
      context.drawImage(movingIce, -spriteWidth / 2, -spriteHeight / 2, spriteWidth, spriteHeight)
      context.restore()
    }
    paintConstellation(formed, time, palette)
    return palette.light
  }

  return { resize, paint, illuminate, get projection() { return projection } }
}
