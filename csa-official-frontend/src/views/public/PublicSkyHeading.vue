<script setup lang="ts">
import Surface from '@/art/Surface.vue'
import { keyboardBurst, pointerPreferences } from '@/lib/pointer-preferences'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import PublicSpaceBackdrop from './PublicSpaceBackdrop.vue'
import MirrorScene from './scenes/MirrorScene.vue'
import CometScene from './scenes/CometScene.vue'
import DishScene from './scenes/DishScene.vue'
import ArchiveScene from './scenes/ArchiveScene.vue'

type Motif = 'circuit' | 'network' | 'meteors' | 'layers' | 'shield'
type Point = readonly [number, number]

defineProps<{ motif: Motif; title: string; description: string }>()
const art = ref<HTMLCanvasElement | null>(null)
const heading = ref<HTMLElement | null>(null)
let intersects = true
let ctx: CanvasRenderingContext2D | null = null
let frame = 0
const visible = ref(true)
let elapsed = 0
let previous = 0
const panorama=ref<{ replay:()=>void }>()
const prompts:Record<Motif,string>={
  circuit:'向天线发送信号', network:'让流星划过镜面', meteors:'发射一颗彗星', layers:'重放星球重组', shield:'点亮护盾',
}
let flash: Animation | undefined
function cancelFlash() {
  flash?.cancel()
  flash = undefined
}
watch(() => pointerPreferences.value.burst, enabled => {
  if (!enabled) cancelFlash()
})
function activate(event:MouseEvent) {
  if(!visible.value||!pointerPreferences.value.burst||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
  if(!event.detail && event.currentTarget instanceof Element) {
    const box=event.currentTarget.getBoundingClientRect()
    keyboardBurst.value={x:box.right-box.width*.24,y:box.top+box.height*.45}
  }
  panorama.value?.replay()
  if(art.value){
    elapsed=0
    cancelFlash()
    flash = art.value.animate([{filter:'brightness(1)'},{filter:'brightness(2)'},{filter:'brightness(1)'}],{duration:700})
  }
}

let preference: MediaQueryList | undefined
let observer: IntersectionObserver | undefined

function line(context: CanvasRenderingContext2D, points: readonly Point[], color: string, width = 1) {
  context.beginPath()
  points.forEach(([x, y], index) => { if (index === 0) context.moveTo(x, y); else context.lineTo(x, y) })
  context.strokeStyle = color
  context.lineWidth = width
  context.stroke()
}
function dot(context: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  context.fillStyle = color
  context.beginPath()
  context.arc(x, y, radius, 0, 2 * Math.PI)
  context.fill()
}

const shield: Point[] = [[154,26],[204,44],[201,82],[184,105],[154,124],[124,105],[107,82],[104,44],[154,26]]

function draw() {
  const context = ctx
  if (!context) return
  const light = '#a2eed0'
  const secondary = '#c8d98c'
  const t = elapsed / 1000
  context.clearRect(0, 0, 300, 150)
  for (let i = 0; i < 48; i++) {
    const x = (i * 103 + i * i * 17 + 23) % 300
    const y = (i * 47 + i * i * 3 + 29) % 150
    dot(context, x, y, i % 7 ? .55 : 1.05, i % 7 ? light + '74' : secondary + 'aa')
  }

  line(context, shield, light, 1.4)
  line(context, shield.map(([x,y]): Point => [154 + (x - 154) * .82,74 + (y - 74) * .82]), secondary + '87')
  const tick = .5 + .5 * Math.cos(t * .8)
  line(context, [[139,75],[150,85],[172,62]], '#d7ffe6', 2)
  shield.slice(0,-1).forEach(([x,y]) => dot(context,x,y,1.8,light))
  context.save()
  context.beginPath()
  shield.forEach(([x,y],i) => { if (!i) context.moveTo(x,y); else context.lineTo(x,y) })
  context.clip()
  const y = 30 + tick * 90
  const glow = context.createLinearGradient(0, y - 12, 0, y)
  glow.addColorStop(0, '#a2eed000')
  glow.addColorStop(1, '#a2eed033')
  context.fillStyle = glow
  context.fillRect(100, y - 12, 110, 12)
  line(context, [[100,y],[208,y]], light + '60')
  context.restore()
}

function tick(now: number) {
  if (!previous || now - previous >= 40) {
    if (previous) elapsed += Math.min(now - previous, 100)
    previous = now
    draw()
  }
  frame = requestAnimationFrame(tick)
}
function synchronize() {
  visible.value = intersects && !document.hidden
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  previous = 0
  if (!visible.value || preference?.matches) cancelFlash()
  if (!ctx || !visible.value) return
  draw()
  if (!preference?.matches) frame = requestAnimationFrame(tick)
}
onMounted(() => {
  if (art.value && typeof CanvasRenderingContext2D !== 'undefined') {
    ctx = art.value.getContext('2d')
    ctx?.scale(2, 2)
    preference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    preference?.addEventListener('change', synchronize)
  }
  document.addEventListener('visibilitychange', synchronize)
  if (heading.value && typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(([entry]) => { intersects = entry.isIntersecting; synchronize() })
    observer.observe(heading.value)
  }
  synchronize()
})
onUnmounted(() => {
  cancelFlash()
  if (frame) cancelAnimationFrame(frame)
  observer?.disconnect()
  preference?.removeEventListener('change', synchronize)
  document.removeEventListener('visibilitychange', synchronize)
})
</script>

<template>
  <header ref="heading" class="public-sky-heading" :data-motif="motif" :data-visible="visible">
    <div class="heading-panorama" :aria-hidden="motif === 'layers' ? undefined : true">
      <MirrorScene ref="panorama" v-if="motif === 'network'" :active="visible" />
      <CometScene ref="panorama" v-else-if="motif === 'meteors'" :active="visible" />
      <DishScene ref="panorama" v-else-if="motif === 'circuit'" />
      <ArchiveScene ref="panorama" v-else-if="motif === 'layers'" :active="visible" />
      <Surface v-else class="arctic-sky" name="brand/csa-magnetic-veil" />
    </div>
    <div class="heading-inner">
      <div class="heading-copy">
        <h1><span>{{ title }}</span></h1>
        <p><span>{{ description }}</span></p>
        <slot />
      </div>
      <div v-if="motif === 'shield'" class="heading-art" aria-hidden="true">
        <canvas ref="art" width="600" height="300"></canvas>
      </div>
    </div>
    <button v-if="pointerPreferences.burst" type="button" class="sky-cue" data-sky-cue :aria-label="prompts[motif]" @click="activate">
      <span>{{ prompts[motif] }} ↻</span>
    </button>
  </header>
  <PublicSpaceBackdrop class="atlas-backdrop" :class="{ 'atlas-from-heading': motif === 'network' }" />
</template>

<style scoped>
.public-sky-heading .sky-cue {
  position:absolute;inset:10% 2% 21% auto;width:37%;min-height:44px;background:none;border:none;
  color:#e0f9f1;padding:0;cursor:pointer;box-shadow:none;border-radius:16px;touch-action:manipulation;
  display:flex;justify-content:flex-end;align-items:flex-end;
  -webkit-tap-highlight-color: transparent;
}
.public-sky-heading .sky-cue span {
  background:#101d2de6;color:white;border:1px solid #cde3eb47;letter-spacing:.03em;
  border-radius:2rem;font-size:13px;padding:6px 13px;opacity:0;transition:opacity .17s;
}
.public-sky-heading .sky-cue:focus-visible {outline:2px solid var(--accent);outline-offset:-2px}
.public-sky-heading .sky-cue:focus-visible span {opacity:1}
/* Keyboard focus identifies the objects inside a wide, touch-friendly button. */
.heading-panorama :deep(.subject-focus) { fill: none; stroke: #fff4cf; stroke-width: 3; opacity: 0; }
.public-sky-heading:has(.sky-cue:focus-visible) :deep(.subject-focus) { opacity: .82; }
@media(hover:hover){.public-sky-heading .sky-cue:hover span{opacity:1}}
@media(max-width:620px){
  .public-sky-heading .sky-cue {inset:3% 2% auto auto;height:32%;width:56%}
}
/* The comet starts at the leftmost gate. The mirror bank runs the
   width of the panorama on phones. Keep actual heading text above it. */
.public-sky-heading:is([data-motif=meteors],[data-motif=network]) .sky-cue {
  inset:1% 0 auto; width:100%; height:90%; padding-right:3%;
}
.public-sky-heading .sky-cue span{pointer-events:none}
@media(prefers-reduced-motion:reduce){.public-sky-heading .sky-cue{display:none}}

.public-sky-heading {
  --glow: #72d0c0;
  --heading-ink: #fbf7eb;
  --heading-copy: #d9e2ee;
  --heading-note: var(--glow);
  --position: 50% 53%;
  --mobile-position: 79% 44%;
  position: relative;
  overflow: hidden;
  isolation: isolate;
  background: linear-gradient(to bottom, var(--nav-bg), var(--bg) 28%);
  color-scheme: dark;
}
.heading-panorama {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  mask-image: linear-gradient(to bottom, transparent 3%, #0003 11%, #000b 23%, #000 35%, #000 57%, #000d 69%, #0006 84%, transparent 97%);
}
.arctic-sky {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: var(--position);
  transform: scale(1.035);
}
.heading-panorama::after {
  position: absolute;
  inset: 0;
  content: '';
  background:
    linear-gradient(90deg, #060d18df, #070f1cb0 30%, #08102027 58%, transparent 79%),
    linear-gradient(0deg, #08111d75, transparent 32%);
}
.public-sky-heading[data-motif='network'] {
  --glow: #eeb3ff;
  --position: 55% 52%;
  --mobile-position: 72% 45%;
  background: transparent;
  grid-area: 1 / 1;
}
.public-sky-heading[data-motif='network'] .heading-panorama {
  mask-image:
    linear-gradient(90deg, transparent 2%, #0003 23%, #000c 48%, #000 67%),
    linear-gradient(to bottom, transparent, #000a 12%, #000 29%, #000 63%, #000a 78%, transparent 99%);
  mask-composite: intersect;
}
.public-sky-heading[data-motif='meteors'] {
  --glow: #ffd0a5;
  --position: 50% 42%;
  --mobile-position: 74% 38%;
}
.public-sky-heading[data-motif='layers'] {
  --glow: #b7caff;
}
.public-sky-heading[data-motif='layers'] .heading-panorama {
  mask-image: linear-gradient(to bottom, #0008, #000 17%, #000 76%, transparent);
}
:root[data-theme='light'] .public-sky-heading[data-motif='layers'] .heading-panorama::after {
  background: linear-gradient(93deg, #eaf0f3f5 5%, #e7eff1e0 31%, #e2eaf369 56%, #dce7f00c 79%);
}
.public-sky-heading[data-motif='shield'] {
  --glow: #aeebcc;
  --position: 55% 49%;
  --mobile-position: 74% 44%;
}
.heading-inner {
  position: relative;
  width: min(var(--atlas-width, 1480px), calc(100% - 2 * var(--atlas-gutter, clamp(1rem,5vw,5rem))));
  margin: auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: clamp(.5rem, 1vw, 1rem);
  min-height: clamp(16rem, 24vw, 23rem);
  padding-block: clamp(1.7rem, 4vw, 3rem) clamp(3.7rem, 6vw, 6rem);
}
.heading-copy { position: relative; z-index: 1; max-width: 42rem; pointer-events:none; }
.heading-copy > :is(h1,p) > span, .heading-copy :slotted(*) { pointer-events:auto; }
.heading-copy h1 { color: var(--heading-ink); font-size: clamp(2.45rem, 4.5vw, 5rem); letter-spacing: -.048em; line-height: 1.18; }
.heading-copy p { margin-top: .85rem; max-width: 37em; color: var(--heading-copy); font-size: clamp(.95rem, 1.25vw, 1.16rem); }
.heading-copy :slotted(p) { margin-top: 1rem; font-size: .85rem; color: var(--heading-note); }
.heading-art {
  position: absolute;
  top: 18%;
  right: 1.5%;
  width: clamp(9rem, 18vw, 19rem);
  aspect-ratio: 2;
  pointer-events: none;
  filter: drop-shadow(0 2px 8px #071421b3);
}
.heading-art::before {
  content: '';
  position: absolute;
  inset: 8% 8%;
  border: 1px solid color-mix(in srgb, var(--glow) 24%, transparent);
  border-radius: 50%;
  transform: rotate(-10deg);
  pointer-events: none;
}
.heading-art canvas { position: relative; width: 100%; height: 100%; display: block; }
:root[data-theme='light'] .public-sky-heading {
  --heading-ink: #192f42;
  --heading-copy: #304b5b;
  --heading-note: #36576b;
  color-scheme: light;
}
:root[data-theme='light'] .arctic-sky {
  filter: contrast(.72) saturate(.86) brightness(1.46);
}
:root[data-theme='light'] .heading-panorama::after {
  background:
    linear-gradient(95deg, #ecf2f3fa 2%, #e8f0f2ec 25%, #e9f1f3c4 44%, #d8eaf382 60%, #f9eed533 85%),
    linear-gradient(170deg, #b7d8e14d, transparent 52%, #f8d8aa59);
}
@media (min-width: 621px) {
  :root[data-theme='light'] .public-sky-heading:is([data-motif='circuit'], [data-motif='meteors'], [data-motif='network']) .heading-panorama::after {
    background: linear-gradient(94deg, #edf2f4fa 2%, #eaf0f2ee 24%, #e9eff2bb 43%, #d9e7ed57 62%, #f8ead711 84%),
      linear-gradient(170deg, #c2dce326, transparent 52%, #f8d8aa26);
  }
}
:root[data-theme='light'] .heading-art {
  filter: saturate(.76) brightness(.51) drop-shadow(0 1px 5px #ffffff9c);
}
@media (prefers-reduced-motion: no-preference) {
  .arctic-sky { animation: observatory-pan 32s ease-in-out infinite alternate; }
  .public-sky-heading[data-visible='false'] .arctic-sky { animation-play-state: paused; }
  .heading-copy { animation: heading-arrival .65s ease-out both; }
}
@keyframes observatory-pan {
  from { transform: scale(1.035) translateX(.7%); }
  to { transform: scale(1.065) translateX(-.7%); }
}
@keyframes heading-arrival {
  from { opacity: .6; transform: translateY(.5rem); }
  to { opacity: 1; transform: translateY(0); }
}
@media (max-width: 620px) {
  .public-sky-heading[data-motif='layers'] .heading-inner { min-height: 19rem; }
  .public-sky-heading[data-motif='layers'] .heading-panorama {
    mask-image: linear-gradient(to bottom, #000b, #000 15%, #000 60%, transparent 99%);
  }
  :root[data-theme='light'] .public-sky-heading[data-motif='layers'] .heading-panorama::after {
    background:
      radial-gradient(ellipse 95% 80% at 0 100%, #edf3f5 28%, #edf3f5d9 55%, transparent 92%),
      linear-gradient(to top, #edf3f5 3%, #edf3f585 25%, transparent 52%);
  }
  .heading-inner { min-height: 17rem; justify-content: end; padding-block: 4rem 4.1rem; }
  .heading-art { top: 6%; right: 0; width: clamp(7.4rem, 30vw, 9rem); }
  .heading-copy { max-width: 100%; }
  .heading-copy h1 { font-size: clamp(2rem, 7.6vw, 2.85rem); }
  .heading-copy p { margin-top: .45rem; font-size: .89rem; }
  .arctic-sky { object-position: var(--mobile-position); }
  .heading-panorama::after {
    background: linear-gradient(0deg, #081020f2 5%, #081020ab 43%, #08102026 68%, transparent 78%);
  }
  :root[data-theme='light'] .heading-panorama::after {
    background:
      linear-gradient(to top, #eef2f5fa 6%, #e0ebefe8 39%, #d5e6ed35 68%, #fcf2dc22);
  }
}
</style>

<style>
.public-shell main:has(> .atlas-route) { display: grid; }
.atlas-route {
  position: relative;
  display: grid;
  grid-template-rows: auto 1fr;
  grid-template-columns: minmax(0, 1fr);
  isolation: isolate;
  background: var(--bg);
}
.atlas-route > .atlas-backdrop, .atlas-route > .atlas-body { grid-area: 2 / 1; }
.atlas-route > .atlas-from-heading { grid-row: 1 / 3; }
.atlas-route > .atlas-body {
  align-self: start;
  width: min(var(--atlas-width, 1480px), calc(100% - 2 * var(--atlas-gutter, clamp(1rem,5vw,5rem))));
  max-width: none;
  margin-inline: auto;
  padding: clamp(2rem, 4vw, 4rem) 0 clamp(3rem, 7vw, 6rem);
  min-width: 0;
}
.atlas-route .section-rule {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: .5rem 1rem;
  padding-bottom: .85rem;
  border-bottom: 1px solid var(--border);
}
.atlas-route .section-rule h2 { font-size: clamp(1.35rem, 2vw, 1.85rem); }
.atlas-route .section-rule a { font-size: .88rem; }
.atlas-route .collection-pagination {
  border-top: 1px solid var(--border);
  padding-top: 1rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: .8rem;
  color: var(--muted);
  font-size: .88rem;
}
</style>
