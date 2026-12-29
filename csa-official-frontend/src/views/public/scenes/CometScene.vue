<script setup lang="ts">
import Surface from '@/art/Surface.vue'
import { usePanoramaSampling } from './panorama-sampling'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import {
  artHeight, artWidth, cometPosition, coolingDuration, createTrail, cycleDuration,
  flightPath, flights, paintTrail, rimReflection, trailHeight, trailTop,
} from './comet-trail'

const samplePanorama = usePanoramaSampling()

const props = withDefaults(defineProps<{ active?: boolean }>(), { active: true })
const scene = ref<HTMLElement | null>(null)
const plane = ref<HTMLElement | null>(null)
const trail = ref<HTMLCanvasElement | null>(null)
const rocks = ref<SVGSVGElement[]>([])
const rings = [[505,337,9,17], [589,313,15,26], [723,285,25,41], [972,258,61,94], [1340,230,142,179]]
const reflection = ref<HTMLCanvasElement | null>(null)
let rim: HTMLCanvasElement | undefined
let glint: CanvasRenderingContext2D | null = null
let context: CanvasRenderingContext2D | null = null
let resize: ResizeObserver | undefined
let preference: MediaQueryList | undefined
let tracks = flights.map(flight => flightPath(476, artWidth, 0, artHeight, flight))
let emissions = tracks.map(createTrail)
const lastFlight = flights[flights.length - 1]
const coolingEnds = lastFlight.delay + lastFlight.duration + coolingDuration
const stillTime = 810
let frame = 0, wake = 0, elapsed = 0
let resumedAt: number | null = null

function phase(now = performance.now()) {
  return (elapsed + (resumedAt === null ? 0 : now - resumedAt)) % cycleDuration
}

function receiveRim(canvas: HTMLCanvasElement) {
  rim = canvas
  paint(preference?.matches ? stillTime : phase())
}

// Keep the reflected flare on the front half of each metal ring. Only
// redraw the small area under the light, in panorama coordinates.
function illuminate(el: HTMLCanvasElement, light: ReturnType<typeof rimReflection>) {
  el.style.opacity = String(light.intensity)
  if (!glint || !rim || light.intensity <= 0) return
  const { width, height } = el
  const x = light.x - width / 2, y = light.y - height / 2
  el.style.left = `${x / artWidth * 100}%`
  el.style.top = `${y / artHeight * 100}%`
  glint.clearRect(0, 0, width, height)
  glint.save()
  glint.drawImage(rim, -x, -y)
  glint.globalCompositeOperation = 'source-in'
  glint.translate(width / 2, height / 2)
  glint.scale(.034 * artWidth, .09 * artHeight)
  const flare = glint.createRadialGradient(0, 0, 0, 0, 0, 1)
  flare.addColorStop(0, '#ffce91')
  flare.addColorStop(.38, '#f8a265a8')
  flare.addColorStop(1, '#f8a26500')
  glint.fillStyle = flare
  glint.fillRect(-2, -2, 4, 4)
  glint.restore()
}

function paint(time: number) {
  const ctx = context, rimLight = reflection.value
  if (!ctx || !rimLight) return
  ctx.clearRect(0, trailTop, artWidth, trailHeight)
  let brightest = { x: 0, y: 0, intensity: 0 }
  for (const rock of rocks.value) {
    const index = Number(rock.dataset.flight), flight = flights[index]
    const age = time - flight.delay
    if (age < 0 || age >= flight.duration + coolingDuration) {
      rock.style.opacity = '0'
      continue
    }
    const pose = cometPosition(age, tracks[index])
    rock.style.opacity = String(pose.heat)
    const left = (pose.x / 88 - .5) * 100, top = (pose.y / 52 - .5) * 100
    rock.style.transform = `translate(${left}%, ${top}%) rotate(${pose.angle}rad) scale(${pose.scale})`
    paintTrail(ctx, emissions[index], age, tracks[index])
    const rim = rimReflection(pose.x)
    const intensity = rim.intensity * pose.heat
    if (intensity > brightest.intensity) brightest = { ...rim, intensity }
  }
  illuminate(rimLight, brightest)
}

function fit() {
  if (!trail.value || !scene.value || !plane.value || !context) return
  const box = plane.value.getBoundingClientRect(), viewport = scene.value.getBoundingClientRect()
  if (!box.width) return
  const cssScale = box.width / artWidth, dpr = Math.min(2, window.devicePixelRatio || 1)
  trail.value.width = Math.max(1, Math.round(box.width * dpr))
  trail.value.height = Math.max(1, Math.round(trailHeight * cssScale * dpr))
  const sx = trail.value.width / artWidth, sy = trail.value.height / trailHeight
  context.setTransform(sx, 0, 0, sy, 0, -trailTop * sy)
  const start = Math.max(476, (viewport.left - box.left) / cssScale + 28)
  const right = (viewport.right - box.left) / cssScale
  const top = (viewport.top - box.top) / cssScale
  tracks = flights.map(flight => flightPath(start, right, top, viewport.height / cssScale, flight))
  emissions = tracks.map(createTrail)
  paint(preference?.matches ? stillTime : phase())
}

function tick() {
  frame = 0
  wake = 0
  const time = phase()
  paint(time)
  if (time < coolingEnds) frame = requestAnimationFrame(tick)
  else wake = window.setTimeout(tick, Math.max(1, cycleDuration - time))
}

function stop() {
  cancelAnimationFrame(frame)
  window.clearTimeout(wake)
  if (resumedAt !== null) elapsed = phase()
  resumedAt = null
}

function synchronize() {
  if (!context) return
  stop()
  if (preference?.matches) { paint(stillTime); return }
  if (!props.active) return
  resumedAt = performance.now()
  tick()
}

watch(() => props.active, synchronize)
onMounted(() => {
  if (!trail.value || typeof CanvasRenderingContext2D === 'undefined') return
  context = trail.value.getContext('2d')
  glint = reflection.value?.getContext('2d') ?? null
  if (!context) return
  preference = window.matchMedia('(prefers-reduced-motion: reduce)')
  preference.addEventListener('change', synchronize)
  if (scene.value && typeof ResizeObserver !== 'undefined') {
    resize = new ResizeObserver(fit)
    resize.observe(scene.value)
  }
  window.addEventListener('resize', fit)
  fit()
  synchronize()
})
onUnmounted(() => {
  if (context) stop()
  resize?.disconnect()
  preference?.removeEventListener('change', synchronize)
  window.removeEventListener('resize', fit)
})
function replay(){
  stop()
  elapsed=0
  synchronize()
}
defineExpose({replay})
</script>

<template>
  <div ref="scene" class="comet-scene" aria-hidden="true">
    <div ref="plane" class="comet-plane">
      <svg class="comet-circuit" viewBox="0 0 1920 685">
        <foreignObject width="1920" height="685">
          <Surface name="scenes/comet-circuit" @ready="samplePanorama" />
        </foreignObject>
        <g v-for="([x, y, rx, ry]) in rings" :key="x" class="subject-focus">
          <ellipse :cx="x" :cy="y" :rx="rx" :ry="ry" />
        </g>
      </svg>
      <canvas ref="trail" class="comet-trail" :style="{ top: `${trailTop / artHeight * 100}%`, height: `${trailHeight / artHeight * 100}%` }"></canvas>
      <svg v-for="(flight, i) in flights" :key="flight.delay" ref="rocks" :data-flight="i" class="comet-rock" viewBox="0 0 88 52">
        <foreignObject width="88" height="52">
          <Surface name="scenes/comet-rock" />
        </foreignObject>
      </svg>
      <svg class="comet-ring-front" viewBox="0 0 1920 685">
        <foreignObject width="1920" height="685">
          <Surface name="scenes/comet-ring-front" @ready="receiveRim" />
        </foreignObject>
      </svg>
      <canvas ref="reflection" class="comet-ring-glow" width="132" height="124" />
    </div>
  </div>
</template>

<style scoped>
.comet-scene { position: absolute; inset: 0; overflow: hidden; pointer-events: none; container-type: size; }
.comet-plane {
  position: absolute;
  width: max(100cqw, 280.292cqh);
  aspect-ratio: 1920 / 685;
  top: 38%; left: 50%;
  transform: translate(-50%, -38%);
}
.comet-circuit, .comet-ring-front { display: block; position: absolute; inset: 0; width: 100%; height: 100%; }
.comet-trail { position: absolute; left: 0; width: 100%; }
.comet-rock { position: absolute; top: 0; left: 0; width: 4.5833333%; height: auto; opacity: 0; }
.comet-plane foreignObject canvas { display: block; width: 100%; height: 100%; }
.comet-ring-glow { position: absolute; opacity: 0; width: calc(100% * 132 / 1920); height: calc(100% * 124 / 685); }
:root[data-theme='light'] .comet-circuit,
:root[data-theme='light'] .comet-ring-front { filter: contrast(.78) saturate(.83) brightness(1.3); }
@media (max-width: 620px) {
  .comet-plane { left: 74%; top: 24%; transform: translate(-74%, -24%); }
}
</style>
