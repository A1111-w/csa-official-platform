<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { keyboardBurst, pointerPreferences } from '@/lib/pointer-preferences'
import { createCursorSparks, feedbackBounds, paintCursorSparks, paintSkyBursts, pointerColors, skyBurstDuration, type SkyBurst } from './home/sky-feedback'

const props = defineProps<{ paused: boolean }>()
const canvas = ref<HTMLCanvasElement | null>(null)
const sparks = createCursorSparks()
const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
const ignore = 'a, button, input, select, textarea, label, summary, dialog, [contenteditable], [role="button"], [role="link"], [data-pointer-effects-ignore]'
const tapDistance = 8

let context: CanvasRenderingContext2D | null = null
let listeners: AbortController | undefined
let tap: { id: number; x: number; y: number } | null = null
let bursts: SkyBurst[] = []
let lastMove = 0
let previous = 0
let frame = 0
let width = 0
let height = 0
let dirty: ReturnType<typeof feedbackBounds> = [0, 0, 0, 0]

function clear() {
  context?.clearRect(...dirty)
  dirty = [0, 0, 0, 0]
}

function enabled() {
  return context && !props.paused && !motion?.matches && !document.hidden
}

function stop() {
  cancelAnimationFrame(frame)
  frame = 0
  previous = 0
  tap = null
  bursts = []
  sparks.reset()
  clear()
}

function resize() {
  if (!canvas.value || !context) return
  stop()
  width = canvas.value.clientWidth
  height = canvas.value.clientHeight
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
  canvas.value.width = Math.round(width * ratio)
  canvas.value.height = Math.round(height * ratio)
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
}

function requestFrame() {
  if (!frame) frame = requestAnimationFrame(animate)
}

function animate(now: number) {
  frame = 0
  if (!enabled() || !context) {
    stop()
    return
  }
  const seconds = previous ? Math.min((now - previous) / 1000, .09) : 1 / 60
  previous = now
  if (now - lastMove > 1400) sparks.leave()
  if (pointerPreferences.value.follow) sparks.advance(seconds)
  for (const burst of bursts) burst.age += seconds
  bursts = bursts.filter(burst => burst.age < skyBurstDuration)

  clear()
  const colors = document.documentElement.dataset.theme === 'light' ? pointerColors.light : pointerColors.dark
  paintCursorSparks(context, sparks.state, now / 1000, colors)
  paintSkyBursts(context, bursts, colors, width < 600)
  dirty = feedbackBounds(sparks.state, bursts)
  if (sparks.state.opacity >= .012 || bursts.length) requestFrame()
  else previous = 0
}

function isControl(target: EventTarget | null) {
  // The focusable panorama is part of the sky. Keep the original seven
  // rays and tap ripple when the same gesture also replays an illustration.
  return target instanceof Element && !target.closest('[data-sky-cue]') && Boolean(target.closest(ignore))
}

function movedBeyondTap(event: PointerEvent, origin: { x: number; y: number }) {
  return Math.hypot(event.clientX - origin.x, event.clientY - origin.y) >= tapDistance
}

function move(event: PointerEvent) {
  if (tap?.id === event.pointerId && movedBeyondTap(event, tap)) tap = null
  if (!enabled() || !pointerPreferences.value.follow || !event.isPrimary || event.pointerType === 'touch') return
  if (event.buttons || isControl(event.target)) {
    sparks.leave()
    return
  }
  lastMove = performance.now()
  sparks.aim(event.clientX, event.clientY)
  requestFrame()
}

function press(event: PointerEvent) {
  tap = null
  if (!enabled() || !pointerPreferences.value.burst || !event.isPrimary || event.button !== 0 || isControl(event.target)) return
  tap = { id: event.pointerId, x: event.clientX, y: event.clientY }
}

function pulse(x: number, y: number) {
  if (!enabled() || !pointerPreferences.value.burst) return
  bursts = [...bursts.slice(-2), { x, y, age: 0 }]
  requestFrame()
}

function release(event: PointerEvent) {
  if (tap?.id !== event.pointerId) return
  const origin = tap
  tap = null
  if (movedBeyondTap(event, origin) || isControl(event.target)) return
  pulse(event.clientX, event.clientY)
  if (event.target instanceof Element && enabled() && pointerPreferences.value.burst) {
    event.target.closest('[data-sky-interactive]')?.dispatchEvent(new CustomEvent('sky-pulse', {
      detail: { x: event.clientX, y: event.clientY },
    }))
  }
}

function leaveWindow(event: PointerEvent) {
  if (!event.relatedTarget) {
    tap = null
    sparks.leave()
  }
}

function dismissTap() {
  tap = null
}

watch(() => props.paused, paused => { if (paused) stop() }, { flush: 'sync' })
watch(pointerPreferences, () => {
  if (!pointerPreferences.value.follow) sparks.reset()
  if (!pointerPreferences.value.burst) {
    tap = null
    bursts = []
  }
  if (!sparks.state.opacity && !bursts.length) stop()
}, { deep: true, flush: 'sync' })
watch(keyboardBurst, point => { if (point) pulse(point.x, point.y) })

onMounted(() => {
  context = canvas.value?.getContext('2d') ?? null
  if (!context) return
  resize()
  listeners = new AbortController()
  const options = { passive: true, capture: true, signal: listeners.signal }
  window.addEventListener('pointermove', move, options)
  window.addEventListener('pointerdown', press, options)
  window.addEventListener('pointerup', release, options)
  window.addEventListener('pointercancel', dismissTap, options)
  window.addEventListener('pointerout', leaveWindow, options)
  window.addEventListener('scroll', dismissTap, options)
  window.addEventListener('resize', resize, options)
  window.addEventListener('blur', stop, { signal: listeners.signal })
  document.addEventListener('visibilitychange', stop, options)
  // A change notification can arrive just after the first new tap on resume.
  motion?.addEventListener('change', () => { if (motion.matches) stop() }, options)
})

onUnmounted(() => {
  listeners?.abort()
  stop()
})
</script>

<template>
  <canvas ref="canvas" class="pointer-feedback" data-sky-feedback aria-hidden="true"></canvas>
</template>

<style scoped>
.pointer-feedback { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 12; pointer-events: none; }
</style>
