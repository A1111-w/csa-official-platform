<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import type { EditorialSlug } from '../collection'
import SceneBadge from './SceneBadge.vue'
import './portrait-controls.css'

// The member page owns these effects. Keep the public cursor animation out of
// controls, and leave the real buttons, focus and game state in their scenes.
type Topic = Exclude<EditorialSlug,'wang-yuwei'|'cheng-siyuan'>
const themes = {
  'wang-yuwei':    ['forge','#ffac4b','#fff5af'],
  'lin-zhiyuan':   ['light','#ffb952','#fff1a5'],
  'chen-yingxue':  ['flower','#b73889','#ff79ae'],
  'zhou-baichuan': ['snow','#1568a9','#7dcfee'],
  'xu-peining':    ['signal','#90ffb6','#ffb354'],
  'he-yishan':     ['paper','#c05329','#ee9843'],
  'luo-yuhang':    ['star','#ffe583','#98e2ff'],
  'gu-mingche':    ['water','#80f5f2','#b4e9ff'],
  'shen-jiahe':    ['note','#284ec9','#873cb3'],
  'tang-yuqing':   ['sand','#ffc06e','#ffe998'],
  'jiang-shuning': ['heart','#ffd65e','#ff9574'],
  'cheng-siyuan':  ['pixel','#ff82c5','#77fbff'],
} as const satisfies Record<EditorialSlug,readonly [string,string,string]>
type Shape = typeof themes[EditorialSlug][0]
// Tiny hand-drawn accents, centred at the origin for the radial motion.
const marks:Record<Shape,string> = {
  forge:'M0-12 2-1 0 8-2 0Z',
  light:'M0-9Q1-1 6 0Q1 1 0 9Q-1 1-6 0Q-1-1 0-9Z',
  flower:'M0 0C-14-6-4-12 0-5C5-13 12-5 4-1C14 4 5 10 1 5C-2 13-10 8-5 2C-12 5-13-4-5-3Z',
  snow:'M-1-8H1V-2L6-5 7-3 2 0 7 3 6 5 1 2V8H-1V2L-6 5-7 3-2 0-7-3-6-5-1-2Z',
  signal:'M-7-3H-4V3H-7ZM-2-8H1V8H-2ZM3-5H6V5H3Z',
  paper:'M-10-2 10-8 2 8-1 2 6-5-3 1Z',
  star:'M0-10 2-2 9 0 2 2 0 10-2 2-9 0-2-2Z',
  water:'M0-9Q-10 3-3 6Q0 8 3 6Q10 3 0-9Z',
  note:'M0-8H2Q4-4 8-3L7 0Q3-1 2-3V4C2 9-7 11-7 6Q-7 2 0 2Z',
  sand:'M0-7 4 0 0 7-4 0Z',
  heart:'M0 8C-16-3-5-10 0-4C5-10 16-3 0 8Z',
  pixel:'M-2-8H2V-4H4V-2H8V2H4V4H2V8H-2V4H-4V2H-8V-2H-4V-4H-2Z',
}
interface Pulse {
  id:number
  x:number
  y:number
  target:HTMLElement
  shape:Shape
  tones:readonly string[]
  win:boolean
}
const pulses = shallowRef<Pulse[]>([])
const badge = shallowRef<{el:Element,slug:Topic}>()
const inView = ref(true)
let visible:IntersectionObserver|undefined
let serial = 0
let disposed = false
let motion:MediaQueryList|undefined
const timers = new Set<number>()

function enabled(page:Element) {
  if (document.hidden || motion?.matches || page.matches('.still') || page.querySelector('.portrait.still')) return false
  try { return JSON.parse(localStorage.getItem('csa-pointer-effects') || 'null')?.burst !== false }
  catch { return true }
}
function clear() {
  for (const id of timers) window.clearTimeout(id)
  timers.clear()
  pulses.value = []
}
function showBadge(page:Element,slug:EditorialSlug) {
  const title = page.querySelector('#play-space .play-title')
  if (title === badge.value?.el) return
  visible?.disconnect()
  badge.value = undefined
  if (!title || slug==='wang-yuwei' || slug==='cheng-siyuan') return
  badge.value = {el:title,slug}
  inView.value = true
  visible?.observe(page.querySelector('.portrait')!)
}

function pulse(control:Element,slug:EditorialSlug,event?:MouseEvent,win=false) {
  const [shape,primary,secondary] = themes[slug]
  const rect = control.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  // Native modal dialogs are in the browser's top layer. Keep their feedback
  // inside the dialog so it is visible without lifting any other page content.
  const target = control.closest<HTMLDialogElement>('dialog[open]') || document.body
  const pointer = event && event.detail>0
  const x = pointer ? event.clientX : rect.left + rect.width/2
  const y = pointer ? event.clientY : rect.top + rect.height/2
  const lower = control.closest('.bm-down')
  const tones = win ? ['#ffda73','#fff4bf'] : lower ? [secondary,primary] : [primary,secondary]
  const id = ++serial
  pulses.value = [...pulses.value.slice(-3),{id,x,y,shape,target,tones,win}]
  const timer=window.setTimeout(() => {
    pulses.value = pulses.value.filter(p=>p.id!==id)
    timers.delete(timer)
  }, win ? 860 : 680)
  timers.add(timer)
}
function profile(node:Element) {
  const page = node.closest<HTMLElement>('.member-home.standalone:not(.handwritten) > .folio:is(.profile,.forge)')
  if (!page) return
  const slug = (page.classList.contains('forge')?'wang-yuwei':page.dataset.portrait) as EditorialSlug
  return Object.hasOwn(themes,slug) ? {page,slug} : undefined
}
async function click(event:MouseEvent) {
  if (!(event.target instanceof Element)) return
  const control = event.target.closest('button:not(:disabled),.bm-remote,input[type=range]:not(:disabled)')
  // Keep taps visible on chapters and scenery. The camera, tour and movement
  // controls already give immediate feedback and need to stay unobscured.
  if (!control || control.closest('.journey[data-motion="false"],.j-toolbar,.j-pad,.j-note,.j-atmosphere,.vf-dialog')) return
  const member = profile(control)
  if (!member) return
  const {page,slug} = member
  const opened = control.matches('[aria-controls="play-space"]')
  const wasEnabled = enabled(page)
  await nextTick()
  if (disposed || !page.isConnected) return
  if (opened || control.matches('.fold')) showBadge(page,slug)
  if (!enabled(page)) { clear(); return }
  if (!wasEnabled || control.closest('.rail,.topline') || control.matches('.fold,.dismiss,.exit')) return
  if (opened || control.matches('.smith-open')) {
    const title = page.querySelector('.play-title h2, .smith[open] .steel')
    if (title) pulse(title,slug)
    return
  }
  if (!control.isConnected || !control.getClientRects().length) return
  pulse(control,slug,event)
}
function celebrate(event:Event) {
  const total = event.target
  if (!(total instanceof HTMLElement) || !total.matches('.bm-total')) return
  const member = profile(total)
  if (member && enabled(member.page)) pulse(total,member.slug,undefined,true)
}
async function key(event:KeyboardEvent) {
  if (!(event.target instanceof Element)) return
  const member = profile(event.target)
  if (!member || event.metaKey || event.ctrlKey || event.altKey) return
  const {page,slug} = member
  if (event.key==='Escape') {
    await nextTick()
    if (!disposed) { showBadge(page,slug); clear() }
    return
  }
  if (event.repeat || !enabled(page)) return
  if (event.target.closest('#play-space') && slug==='shen-jiahe' && /^[1-5]$/.test(event.key)) {
    const button = page.querySelectorAll('.keyboard button')[Number(event.key)-1]
    if (button) pulse(button,slug)
  } else if (event.target.closest('.beads') && /^(Arrow\w+|Home|End)$/.test(event.key)) {
    const focus = document.activeElement
    if (focus?.closest('.beads')) pulse(focus,slug)
  }
}
onMounted(() => {
  motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  if ('IntersectionObserver' in window) visible = new IntersectionObserver(([entry]) => { inView.value=entry.isIntersecting })
  document.addEventListener('click',click)
  document.addEventListener('keydown',key)
  document.addEventListener('bead-match',celebrate)
  document.addEventListener('visibilitychange',clear)
  motion?.addEventListener('change',clear)
})
onBeforeUnmount(() => {
  disposed = true
  visible?.disconnect()
  document.removeEventListener('click',click)
  document.removeEventListener('keydown',key)
  document.removeEventListener('bead-match',celebrate)
  document.removeEventListener('visibilitychange',clear)
  motion?.removeEventListener('change',clear)
  clear()
})
</script>

<template>
  <Teleport v-if="badge" :to="badge.el">
    <SceneBadge :slug="badge.slug" class="player-emblem" :class="{'in-frame':inView}"/>
  </Teleport>
  <Teleport v-for="p in pulses" :key="p.id" :to="p.target">
    <div class="studio-trace" :data-shape="p.shape" :class="{celebrate:p.win}" aria-hidden="true" inert>
      <svg width="180" height="180" viewBox="-90 -90 180 180" :style="{left:p.x+'px',top:p.y+'px'}">
        <circle v-for="k in 2" :key="k" r="34" fill="none" :stroke="p.tones[k-1]" :stroke-width="k===1?2.4:1.5"/>
        <g v-for="i in (p.win?12:7)" :key="'mark'+i" :transform="'rotate('+(360*i/(p.win?12:7)+17)+')'">
          <g :style="{'--delay':(i%3)*31+'ms','--end':(p.win?78:i%2?52:42)+'px'}">
            <path :d="marks[p.shape]" :fill="p.tones[i%2]" :transform="'rotate('+(p.shape==='forge'?0:-360*i/(p.win?12:7)-17)+') scale('+(i%2 ? .73 : 1)+')'"/>
          </g>
        </g>
      </svg>
    </div>
  </Teleport>
</template>

<style>
.studio-trace {
  position:fixed; inset:0; z-index:140; overflow:clip; pointer-events:none;
  user-select:none; contain:strict;
}
.studio-trace * { pointer-events:none; }
.studio-trace svg {
  position:absolute; transform:translate(-50%,-50%); overflow:visible;
  filter:drop-shadow(0 1px 2px #2d163766);
}
.studio-trace circle { animation:studio-ring .41s ease-out both; }
.studio-trace circle + circle { animation-delay:.08s; }
.studio-trace svg > g > g { animation:studio-gleam .55s var(--delay) cubic-bezier(.14,.63,.27,1) both; }
.studio-trace.celebrate svg > g > g { animation-duration:.74s; }
.studio-trace[data-shape="water"] circle { animation-name:studio-ripple; }
.studio-trace[data-shape="note"] svg > g > g, .studio-trace[data-shape="heart"] svg > g > g {
  animation-name:studio-float;
}
@keyframes studio-ring {
  from { transform:scale(.28); opacity:.95; }
  to { transform:scale(1.22); opacity:0; }
}
@keyframes studio-ripple {
  from { transform:scale(.28,.12); opacity:.95; }
  to { transform:scale(1.55,.68); opacity:0; }
}
@keyframes studio-gleam {
  0% { opacity:0; transform:translateY(-9px) scale(.3); }
  22% { opacity:1; }
  68% { opacity:.9; }
  100% { opacity:0; transform:translateY(calc(-1 * var(--end))) scale(1.14); }
}
@keyframes studio-float {
  0% { opacity:0; transform:translateY(-10px) scale(.6); }
  35% { opacity:1; }
  100% { opacity:0; transform:rotate(18deg) translateY(calc(-1 * var(--end))) scale(1.3); }
}
@media (prefers-reduced-motion:reduce) { .studio-trace { display:none; } }
</style>
