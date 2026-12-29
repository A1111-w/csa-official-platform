// The wake is evaluated in the moving rock's coordinates at the nose,
// then in the original panorama coordinates where the gas has been shed.
// Reuse one small texture across all five passages and both screen densities.
type GasSample = {
  time: number; x: number; y: number; angle: number; scale: number
  heat: number; speed: number; flare: number
}

const textureWidth = 640, textureHeight = 224

function makeNoise() {
  const field = new Float32Array(128 * 128)
  let seed = 977
  for (let i = 0; i < field.length; i++) {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0
    field[i] = seed / 2147483648
  }
  return (x: number, y: number) => {
    const u = Math.floor(x), v = Math.floor(y)
    const dx = x - u, dy = y - v
    const a = dx * dx * (3 - 2 * dx), b = dy * dy * (3 - 2 * dy)
    const left = u & 127, right = (u + 1) & 127
    const top = (v & 127) * 128, bottom = ((v + 1) & 127) * 128
    const p = field[top + left] + (field[top + right] - field[top + left]) * a
    const q = field[bottom + left] + (field[bottom + right] - field[bottom + left]) * a
    return p + (q - p) * b
  }
}

// Temperature to RGBA. The dim edges become transparent before they go red.
function makeSpectrum() {
  const stops = [
    [0, 206, 34, 21, 0], [26, 220, 44, 20, 18], [54, 248, 70, 22, 74],
    [92, 255, 102, 30, 158], [135, 255, 155, 46, 223], [170, 255, 202, 91, 244],
    [212, 255, 237, 176, 252], [255, 255, 254, 242, 255],
  ]
  const colors = new Uint8ClampedArray(256 * 4)
  for (let j = 1; j < stops.length; j++) {
    const a = stops[j - 1], b = stops[j]
    for (let t = a[0]; t <= b[0]; t++) {
      const f = (t - a[0]) / (b[0] - a[0])
      for (let k = 1; k <= 4; k++) colors[t * 4 + k - 1] = a[k] + (b[k] - a[k]) * f
    }
  }
  return new Uint32Array(colors.buffer)
}

export function createPlasma() {
  const canvas = document.createElement('canvas')
  canvas.width = textureWidth
  canvas.height = textureHeight
  const brush = canvas.getContext('2d')
  if (!brush?.createImageData) return
  const image = brush.createImageData(textureWidth, textureHeight)
  const pixels = new Uint32Array(image.data.buffer)
  const noise = makeNoise(), spectrum = makeSpectrum()

  return (ctx: CanvasRenderingContext2D, samples: GasSample[], now: number, life: number, seed: number) => {
    const first = samples[0], head = samples[samples.length - 1]
    if (samples.length < 2) return
    let top = head.y, bottom = head.y
    for (const p of samples) {
      top = Math.min(top, p.y)
      bottom = Math.max(bottom, p.y)
    }
    const pad = 70 * head.scale
    top -= pad
    const left = first.x, span = head.x + pad - left, height = bottom + pad - top
    const density = Math.min(1, Math.max(.58, ctx.getTransform().a),
      textureWidth / span, textureHeight / height)
    const w = Math.min(textureWidth, Math.ceil(span * density))
    const h = Math.min(textureHeight, Math.ceil(height * density))
    // Linear filtering samples the neighbouring texel on a fractional draw.
    // Clear one guard texel so the previous rock cannot bleed into this one.
    pixels.fill(0, 0, (h + 1) * textureWidth)
    let j = 1
    const phase = seed * .032 + now * .005
    for (let col = 0; col < w; col++) {
      const x = left + (col + .5) / density
      while (j < samples.length - 1 && x > samples[j].x) j++
      const a = samples[j - 1], b = samples[j]
      const f = Math.min(1, (x - a.x) / (b.x - a.x))
      const age = now - (a.time + f * (b.time - a.time))
      const lifeLeft = 1 - age / life
      if (lifeLeft <= 0) continue
      const scale = a.scale + f * (b.scale - a.scale)
      const angle = a.angle + f * (b.angle - a.angle)
      const nx = Math.cos(angle), ny = Math.sin(angle)
      const center = a.y + (b.y - a.y) * f + Math.max(0, x - head.x) * ny / nx
      const strength = (a.heat + (b.heat - a.heat) * f) * lifeLeft
      const speed = a.speed + f * (b.speed - a.speed)
      const flare = a.flare + f * (b.flare - a.flare)
      const along = (x - head.x) / (scale * nx)
      // A slower eddy follows the body. Fine streaks travel faster through it.
      const u = (x + .23 * now) * .023 + seed, v = .003 * now - seed
      const curl = noise(u, v), fine = noise(2.5 * u, phase)
      const shed = Math.min(1, Math.max(0, -along / 116))
      const roll = shed * (1.2 - lifeLeft * .55)
      const drift = roll * (curl * 10 + fine * 3)
      const radius = 27 * (.92 + .14 * speed) * (1 - .06 * shed) * (.34 + .66 * lifeLeft)
        * (1 + .23 * flare + roll * (.26 * curl - .14 * fine))
      const energy = strength * (168 + 48 * speed + 86 * flare) * (.72 + .28 * lifeLeft)
      const reach = Math.min(pad, (2.1 * radius + Math.abs(drift)) * scale / nx)
      const start = Math.max(0, Math.floor((center - reach - top) * density))
      const finish = Math.min(h, Math.ceil((center + reach - top) * density))
      for (let row = start; row < finish; row++) {
        const dy = (top + (row + .5) / density - center) / scale
        const t = (dy * nx + .9 - drift) / radius
        const nose = Math.max(0, (along + dy * ny - 8) / 35)
        const radial = t * t + nose * nose
        if (radial > 4) continue
        const halo = .32 / (1 + radial * .82) - .074
        if (radial > 2.2) {
          pixels[row * textureWidth + col] = spectrum[energy * halo | 0]
          continue
        }
        const swirl = noise(u + curl * .46, t * 2 + v) * .65 + curl * .35
        const filament = noise(2.1 * u + swirl, 7 * t + 1.8 * swirl + phase)
        const fleck = noise(4.5 * u - phase, 15 * t + 2 * swirl + filament)
        const eddy = .54 * swirl + .36 * filament + .18 * fleck
        const falloff = 1 + radial * (.21 + .6 * shed)
        const gas = Math.max(0, .91 - radial * .52 + (.21 + 1.27 * roll) * eddy)
        // Bright streamers curl out of a single compressed layer around
        // the nose. Leave cool gaps between the filaments as they detach.
        const edge = Math.abs(t) - .87 - .45 * swirl - .11 * fleck
        const strand = Math.max(0, 1 - 7 * Math.abs(edge)) * (.48 + .44 * filament)
        const shock = Math.max(0, 1 - 3.6 * Math.abs(radial - .82)) * (.33 + .17 * filament)
        const temp = energy * (gas / falloff + halo + shock * (1 - shed) + strand * shed)
        pixels[row * textureWidth + col] = spectrum[Math.min(255, temp | 0)]
      }
    }
    brush.putImageData(image, 0, 0, 0, 0, w + 1, h + 1)
    ctx.drawImage(canvas, 0, 0, w, h, left, top, w / density, h / density)
  }
}
