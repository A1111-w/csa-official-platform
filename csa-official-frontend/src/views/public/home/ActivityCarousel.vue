<script setup lang="ts">
import PaintedScene from '@/art/PaintedScene.vue'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { resolveCarouselTarget } from '@/lib/carousel-target'
import type { CarouselItem } from '@/services/public'
import type { ActivityItem } from '@/services/competition'
import WorkspaceIcon from '@/views/WorkspaceIcon.vue'
import ActivityArtwork from '../ActivityArtwork.vue'
import { activityDate } from '../activity'
import { useVisible } from './use-visible'

const props = defineProps<{ items: (CarouselItem & { activity?: ActivityItem })[] }>()
const carousel = ref<HTMLElement | null>(null)
const visible = useVisible(carousel, .32)
const missingCovers = ref(new Set<number>())
const ordinal = ref(0)
const paused = ref(false)
const hovered = ref(false)
const focused = ref(false)
const reducedMotion = ref(false)
const dragging = ref(false)
const offset = ref(0)
const interval = 6500
const playing = computed(() => visible.value && props.items.length > 1 && !paused.value &&
  !hovered.value && !focused.value && !dragging.value && !reducedMotion.value)
let timer: ReturnType<typeof setTimeout> | undefined
let motionQuery: MediaQueryList | undefined

// Three adjacent positions keep wraparound continuous, even with only two slides.
// The active slide stays accessible while the neighbors load their covers.
function wrap(position: number) {
  const count = props.items.length
  return ((position % count) + count) % count
}
const index = computed(() => wrap(ordinal.value))
const active = computed(() => props.items[index.value]!)
const slides = computed(() => (props.items.length > 1 ? [-1, 0, 1] : [0]).map(position => {
  const slot = ordinal.value + position
  return { slot, position, item: props.items[wrap(slot)]! }
}))

const target = computed(() => {
  if (active.value.activity) return { href: '/competitions?event=' + active.value.id, external: false }
  return resolveCarouselTarget(active.value.targetUrl)
})

function step(direction: number) {
  if (props.items.length > 1) ordinal.value += direction
}

let contact: { id: number; x: number; y: number; time: number; width: number } | null = null
let suppressClick = false
function begin(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0 || !(event.currentTarget instanceof HTMLElement)) return
  suppressClick = false
  if (props.items.length < 2) return
  contact = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, width: event.currentTarget.clientWidth }
}
function drag(event: PointerEvent) {
  if (contact?.id !== event.pointerId) return
  const dx = event.clientX - contact.x
  const dy = event.clientY - contact.y
  if (!dragging.value) {
    if (Math.hypot(dx, dy) < 8) return
    suppressClick = true
    if (Math.abs(dx) < Math.abs(dy) * 1.25) {
      contact = null
      return
    }
    dragging.value = true
    if (event.currentTarget instanceof HTMLElement) event.currentTarget.setPointerCapture(event.pointerId)
  }
  if (!reducedMotion.value) offset.value = Math.max(-contact.width, Math.min(contact.width, dx))
}
function finish(event: PointerEvent) {
  if (contact?.id !== event.pointerId) return
  const dx = event.clientX - contact.x
  const speed = Math.abs(dx) / Math.max(1, event.timeStamp - contact.time)
  if (dragging.value && (Math.abs(dx) >= contact.width * .18 || (Math.abs(dx) > 24 && speed > .45))) {
    step(dx < 0 ? 1 : -1)
  }
  cancel()
}
function cancel() {
  contact = null
  offset.value = 0
  dragging.value = false
}
function guardClick(event: MouseEvent) {
  if (suppressClick && event.detail) {
    event.preventDefault()
    event.stopImmediatePropagation()
  }
  suppressClick = false
}
// After a fast swipe some touch browsers consume the following synthetic
// click. Only activate a stationary tap that ends on its original button.
let tap:{ button:HTMLButtonElement, id:number, x:number, y:number }|undefined
function controlTouch(event:TouchEvent) {
  const button=event.target instanceof Element ? event.target.closest('button') : null
  const t=event.touches[0]
  tap=button && event.touches.length===1 ? {button,id:t.identifier,x:t.clientX,y:t.clientY} : undefined
}
function controlRelease(event:TouchEvent){
  const start=tap
  tap=undefined
  if(!event.cancelable || !start || event.touches.length)return
  const end=event.changedTouches[0]
  if(start.id!==end.identifier || Math.hypot(end.clientX-start.x,end.clientY-start.y)>9)return
  if(!start.button.contains(document.elementFromPoint(end.clientX,end.clientY)))return
  event.preventDefault()
  start.button.click()
}
function focusChanged(event: FocusEvent) {
  focused.value = event.target instanceof Element && event.target.matches(':focus-visible')
}
function updateMotion() {
  reducedMotion.value = motionQuery?.matches ?? false
}
watch([playing, ordinal], () => {
  clearTimeout(timer)
  if (playing.value) timer = setTimeout(() => step(1), interval)
}, { immediate: true })
watch(visible, inView => { if (!inView) cancel() })
onMounted(() => {
  motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  updateMotion()
  motionQuery?.addEventListener('change', updateMotion)
})
onUnmounted(() => {
  clearTimeout(timer)
  motionQuery?.removeEventListener('change', updateMotion)
})
</script>

<template>
  <div ref="carousel" class="carousel" role="group" aria-label="协会动态轮播"
    :data-playing="playing"
    @pointerenter="hovered = $event.pointerType === 'mouse'" @pointerleave="hovered = false"
    @focusin="focusChanged" @focusout="focused = false"
    @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)"
  >
    <RouterLink :to="target && !target.external ? target.href : '/'" custom v-slot="{ href, navigate }">
      <a :href="target?.external ? target.href : target ? href : undefined"
        :target="target?.external ? '_blank' : undefined" :rel="target?.external ? 'noopener noreferrer' : undefined"
        @click="target && !target.external && navigate($event)"
        class="carousel-frame" :class="{ dragging }" data-pointer-effects-ignore
        :role="target ? undefined : 'group'"
        :aria-label="target ? '打开' + active.title : active.title"
        :aria-description="items.length > 1 ? '左右滑动或按方向键切换活动' : undefined"
        :tabindex="!target && items.length > 1 ? 0 : undefined"
        @pointerdown="begin" @pointermove="drag" @pointerup="finish" @pointercancel="cancel"
        @pointerleave="!dragging && cancel()" @lostpointercapture.self="cancel" @click.capture="guardClick" @dragstart.prevent
      >
        <div v-for="slide in slides" :key="slide.slot" class="carousel-art"
          :aria-hidden="slide.position !== 0" :inert="slide.position !== 0"
          :style="{ transform: `translate3d(calc(${slide.position * 100}% + ${offset}px), 0, 0)` }"
          @error.capture="missingCovers.add(slide.item.id)"
        >
          <ActivityArtwork v-if="(slide.item.imgUrl || slide.item.activity?.problems?.length) && !missingCovers.has(slide.item.id)"
            :eager="slide.position === 0" :carousel="!slide.item.activity" :item="slide.item.activity || { coverImg: slide.item.imgUrl }" />
          <PaintedScene v-else class="carousel-fallback" name="compute-bridge"/>
        </div>
      </a>
    </RouterLink>
    <div v-if="items.length > 1" class="carousel-track" aria-hidden="true" :style="{ '--period': interval + 'ms' }">
      <span v-for="(_, i) in items" :key="i" :class="{ current: index === i }"></span>
    </div>
    <div class="carousel-caption">
      <p v-if="active.activity" class="carousel-meta">
        <span>{{ activityDate(active.activity.startTime, 'short') }}</span>
        <span v-if="active.activity.startTime">{{ activityDate(active.activity.startTime, 'time') }}</span>
        <span v-if="active.activity.department" class="carousel-dept">{{ active.activity.department }}</span>
      </p>
      <h3 :key="ordinal" :aria-live="playing ? 'off' : 'polite'">{{ active.title }}</h3>
      <div class="carousel-actions">
        <RouterLink v-if="active.activity" class="activity-action activity-action--primary" :to="{ path: '/competitions', query: { event: active.id } }">查看活动 <WorkspaceIcon name="next" /></RouterLink>
        <a v-else-if="target?.external" :href="target.href" target="_blank" rel="noopener noreferrer" class="activity-action activity-action--primary">查看详情 <span aria-hidden="true">↗</span></a>
        <RouterLink v-else-if="target" :to="target.href" class="activity-action activity-action--primary">查看详情 <WorkspaceIcon name="next" /></RouterLink>
        <div v-if="items.length > 1" class="carousel-controls" role="group" aria-label="轮播控制"
          @touchstart.passive="controlTouch" @touchcancel="tap=undefined" @touchend="controlRelease">
          <button type="button" class="activity-action activity-action--icon previous" aria-label="上一张轮播图" @click="step(-1)"><WorkspaceIcon name="next" /></button>
          <span aria-live="off">{{ index + 1 }} / {{ items.length }}</span>
          <button type="button" class="activity-action activity-action--icon" aria-label="下一张轮播图" @click="step(1)"><WorkspaceIcon name="next" /></button>
          <button v-if="!reducedMotion" type="button" class="activity-action activity-action--icon" :aria-label="paused ? '播放轮播' : '暂停轮播'" :aria-pressed="paused" @click="paused = !paused">
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path :d="paused ? 'M5 3L17 10L5 17Z' : 'M5 3H8V17H5ZM12 3H15V17H12Z'" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.carousel { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.carousel-frame { overflow: hidden; width: 100%; border-radius: .75rem; display: block; }
.carousel-frame { position: relative; user-select: none; touch-action: pan-y pinch-zoom; background: var(--bg); aspect-ratio: 2.2; min-height: 14.5rem; }
.carousel-fallback { height: 100%; background:#102431; object-position:68% center; }
.carousel-frame :deep(.activity-artwork) { width: 100%; height: 100%; min-height: 0; }
.carousel-frame :deep(.problem-artwork) { align-content: safe center; overflow-y: auto; touch-action: pan-y pinch-zoom; }
.carousel-frame :deep(.activity-artwork img) { height: 100%; }
.carousel-caption { display: flex; flex-direction: column; flex: 1; gap: .48rem; padding-top: .75rem; min-width: 0; }
.carousel-caption h3 { font-size: clamp(1.25rem, 1.9vw, 1.8rem); line-height: 1.42; overflow-wrap: anywhere; text-wrap: pretty; animation: reveal-slide .34s cubic-bezier(.2,.7,.2,1); }
@keyframes reveal-slide { from { opacity: .45; transform: translateY(6px); } }
.carousel-meta { display: flex; align-items: center; gap: .55rem; margin: 0; color: var(--muted); font-size: .84rem; font-weight: 500; }
.carousel-dept { padding-inline-start: .65rem; border-left: 1px solid var(--border); color: var(--accent); line-height: 1.1; }
.carousel-actions, .carousel-controls { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; gap: .5rem; }
.carousel-actions { margin-top: auto; padding-top: .4rem; }
.carousel-actions .activity-action { border-radius: 3rem; }
.carousel-controls { font-size: .83rem; color: var(--muted); font-variant-numeric: tabular-nums; }
.carousel-controls button { background: transparent; }
.carousel-controls button:hover { background: var(--soft); }
.carousel-controls .previous svg { transform: rotate(180deg); }
.carousel-frame:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.carousel-art { position: absolute; inset: 0; overflow: hidden; transition: transform .38s cubic-bezier(.19,.78,.22,1); }
.carousel-frame.dragging { cursor: grabbing; }
.dragging .carousel-art { transition: none; }
.carousel-controls button:active { scale: .93; }
.carousel-track { display: flex; margin-top: .45rem; gap: .28rem; }
.carousel-track span { flex: 1; height: 3px; border-radius: 2rem; background: var(--border); overflow: hidden; }
.carousel-track .current { background: var(--accent); }
.carousel[data-playing='true'] .current { background: color-mix(in srgb, var(--accent) 32%, transparent); }
.carousel[data-playing='true'] .current::before {
  content: '';
  display: block;
  height: 100%;
  background: var(--accent);
  transform-origin: left;
  animation: slide-progress var(--period) linear both;
}
@keyframes slide-progress { from { transform: scaleX(.06); } }
@media (max-width: 680px) {
  .carousel-frame { aspect-ratio: 1.7; min-height: 12.75rem; }
  .carousel-caption h3 { min-height: 2.84em; }
  .carousel-frame :deep(.problem-artwork) { padding: .7rem; gap: .5rem; }
  .carousel-frame :deep(.problem-artwork li) { grid-template-columns: 2rem minmax(0,1fr) auto; }
  .carousel-controls { gap: .25rem; }
  .carousel-actions { gap: .5rem .25rem; }
  .carousel-actions .activity-action--primary { padding-inline: .8rem; }
  .carousel-controls button { min-width: 44px; min-height: 44px; }
}
@media (max-width: 370px) {
  .carousel-controls { flex: 1 1 100%; justify-content: end; gap: .5rem; }
}
@media (prefers-reduced-motion: reduce) {
  .carousel-art { transition: none; }
  .carousel-caption h3 { animation: none; }
  .carousel-controls button:active { scale: 1; }
}
</style>
