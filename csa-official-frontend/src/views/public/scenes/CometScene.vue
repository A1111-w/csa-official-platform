<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import {
  artHeight, artWidth, cometPosition, coolingDuration, createTrail, cycleDuration,
  flightPath, flights, paintTrail, rimReflection, trailHeight, trailTop,
} from './comet-trail'

const props = withDefaults(defineProps<{ active?: boolean }>(), { active: true })
const scene = ref<HTMLElement | null>(null)
const plane = ref<HTMLElement | null>(null)
const trail = ref<HTMLCanvasElement | null>(null)
const rocks = ref<SVGSVGElement[]>([])
const rings = [[496,337,53,86],[575,320,69,112],[699,289,89,148],[911,260,107,181],[1198,233,128,206]]
const reflection = ref<HTMLElement | null>(null)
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
  rimLight.style.setProperty('--rim-x', `${brightest.x / artWidth * 100}%`)
  rimLight.style.setProperty('--rim-y', `${brightest.y / artHeight * 100}%`)
  rimLight.style.opacity = String(brightest.intensity)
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
        <defs>
          <linearGradient id="race-night" x2=".4" y2="1">
            <stop stop-color="#050a21"/><stop offset=".6" stop-color="#223461"/><stop offset="1" stop-color="#915075"/>
          </linearGradient>
          <linearGradient id="race-metal" x2=".7" y2="1">
            <stop stop-color="#ffd49a"/><stop offset=".3" stop-color="#b57d64"/><stop offset=".74" stop-color="#30385d"/><stop offset="1" stop-color="#afdce8"/>
          </linearGradient>
          <radialGradient id="race-planet" cx=".38" cy=".1" r=".86">
            <stop stop-color="#ecb998"/><stop offset=".52" stop-color="#b05d62"/><stop offset="1" stop-color="#131638"/>
          </radialGradient>
        </defs>
        <rect width="1920" height="685" fill="url(#race-night)"/>
        <circle v-for="i in 252" :key="i" :cx="i*187%1919" :cy="i*i*419%676" :r=".7+(i%5)*.44" fill="#fff4d1" :opacity=".3+i%4*.2"/>
        <circle cx="1742" cy="642" r="316" fill="url(#race-planet)"/>
        <ellipse v-for="j in 7" :key="'orbit'+j" cx="1742" cy="624" :rx="492+17*j" :ry="99+j*2" transform="rotate(-15 1742 624)" fill="none" :stroke="j%3?'#fdb48277':'#bccbea6b'" stroke-width="4"/>
        <g v-for="([x,y,rx,ry],i) in rings" :key="'gate'+i" :transform="'translate('+(x-rx)+' '+y+') rotate(-8)'" fill="none">
          <ellipse :rx="rx" :ry="ry" stroke="#141932" stroke-width="24"/>
          <ellipse :rx="rx" :ry="ry" stroke="url(#race-metal)" stroke-width="16"/>
          <ellipse :rx="rx-6" :ry="ry-8" stroke="#ffc985" stroke-width="2.7"/>
        </g>
      </svg>
      <canvas ref="trail" class="comet-trail" :style="{ top: `${trailTop / artHeight * 100}%`, height: `${trailHeight / artHeight * 100}%` }"></canvas>
      <svg v-for="(flight, i) in flights" :key="flight.delay" ref="rocks" :data-flight="i" class="comet-rock" viewBox="0 0 88 52">
        <path d="M1 32L11 15 32 6 57 3 76 10 86 23 81 41 62 50 20 46Z" fill="#71353b" stroke="#ffb278" stroke-width="2"/>
        <path fill="#da6a39" d="M5 31L33 8 56 4 34 24Z"/>
        <path fill="#371f34" d="M22 46L43 26 78 25 62 49Z"/>
        <path fill="#faba74" d="M44 24L58 5 73 12 81 20Z"/>
        <path fill="none" stroke="#ffcb76" stroke-width="2" d="M10 29L33 20 48 29 68 25 77 39"/>
      </svg>
      <svg class="comet-ring-front" viewBox="0 0 1920 685">
        <g v-for="([x,y,rx,ry],i) in rings" :key="i" :transform="'translate('+(x-rx)+' '+y+') rotate(-8)'" fill="none">
          <path :d="'M0 '+(-ry)+'A'+rx+' '+ry+' 0 0 1 0 '+ry" stroke="url(#race-metal)" stroke-width="16"/>
          <path :d="'M0 '+(-ry+5)+'A'+(rx-6)+' '+(ry-5)+' 0 0 1 0 '+(ry-5)" stroke="#ffd989" stroke-width="2"/>
        </g>
      </svg>
      <div ref="reflection" class="comet-ring-glow"></div>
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
.comet-ring-glow {
  position: absolute; inset: 0; opacity: 0;
  background: radial-gradient(ellipse 3.4% 9% at var(--rim-x, 0%) var(--rim-y, 0%), #ffce91, #f8a265a8 38%, transparent);
  mix-blend-mode:screen;
}
:root[data-theme='light'] .comet-circuit,
:root[data-theme='light'] .comet-ring-front { filter: contrast(.78) saturate(.83) brightness(1.3); }
@media (max-width: 620px) {
  .comet-plane { left: 74%; top: 24%; transform: translate(-74%, -24%); }
}
</style>
