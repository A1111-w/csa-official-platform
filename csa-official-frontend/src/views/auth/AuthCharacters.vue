<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { advanceSpring, type SpringAxis } from '@/lib/damped-spring'
import { pointerPreferences } from '@/lib/pointer-preferences'

export type AuthSceneMood = 'idle' | 'username' | 'email' | 'code' | 'profile' | 'password' | 'peek' | 'waiting' | 'error' | 'success' | 'welcome'

const props = withDefaults(defineProps<{
  mood?: AuthSceneMood
  readingProgress?: number
  title: string
  accent?: string
  description: string
  label?: string
}>(), {
  mood: 'idle',
  readingProgress: 0,
  label: '登录',
})

// Project the bezel marks onto the dial so the thin lines stay sharp as it scales.
const dialMarks = Array.from({ length: 96 }, (_, i) => {
  const angle = i * Math.PI / 48
  const point = (r: number) => [264 + 249 * r * Math.cos(angle), 62 + 54 * r * Math.sin(angle)]
    .map(n => n.toFixed(2)).join(' ')
  return 'M' + point(i % 4 ? .945 : .89) + 'L' + point(1)
}).join('')
// Eye centres are measured in the unscaled 426 × 380 scene. Each pair converges on the same point.
const stage = ref<HTMLElement | null>(null)
const welcomeHeading = ref<HTMLHeadingElement | null>(null)
const actors = reactive([
  { name: 'purple', cx: 139, cy: 59, radius: 5, frequency: 10.5, damping: .78, tilt: 5.1, stretch: .038 },
  { name: 'black', cx: 272, cy: 130, radius: 4, frequency: 13, damping: .76, tilt: 6.1, stretch: .043 },
  { name: 'orange', cx: 108, cy: 286, radius: 5, frequency: 17, damping: .71, tilt: 4, stretch: .065 },
  { name: 'yellow', cx: 364, cy: 211, radius: 5, frequency: 14, damping: .73, tilt: 7, stretch: .054 },
].map(actor => ({
  ...actor,
  x: { position: 0, velocity: 0 },
  y: { position: 0, velocity: 0 },
})))
type Actor = typeof actors[number]
const prefersReducedMotion = ref(false)
const stacked = ref(false)
const onScreen = ref(true)
const pageVisible = ref(true)
const active = computed(() => onScreen.value && pageVisible.value && !prefersReducedMotion.value)
const followsPointer = computed(() => active.value && pointerPreferences.value.follow)
const free = computed(() => props.mood === 'idle' || props.mood === 'welcome')
const reading = computed(() => ['username', 'email', 'code', 'profile'].includes(props.mood))
const privatePose = computed(() => props.mood === 'peek' || props.mood === 'password')
const glance = ref(false)
const greeting = ref(false)
const target = ref<{ x: number; y: number } | null>(null)
let pointer: { x: number; y: number } | null = null
let dirty = false
let glanceTimer: number | undefined
let greetingTimer: number | undefined
let motionMedia: MediaQueryList | undefined
let narrowMedia: MediaQueryList | undefined
let visibilityObserver: IntersectionObserver | undefined
let frame = 0
let previousFrame = 0

// Pupil, face and body have successive response times. Limit the pupil radius even at diagonal angles.
function gaze({ name, cx, cy }: Actor) {
  if (privatePose.value) return { x: -.84, y: -.53 }
  if (props.mood === 'error') return { x: name === 'orange' ? .28 : -.4, y: .85 }
  if (props.mood === 'success') return { x: name === 'yellow' ? -.55 : .53, y: -.62 }
  if (props.mood === 'waiting') return { x: (213 - cx) / 180, y: -.64 }
  if (reading.value) {
    if (glance.value && name === 'purple') return { x: .86, y: .49 }
    if (glance.value && name === 'black') return { x: -.86, y: -.49 }
    const progress = props.readingProgress
    if (stacked.value) return { x: (.5 - cx / 426) * .58 + (progress - .5) * .55, y: .89 }
    return { x: .64 + .28 * progress, y: (190 - cy) / 460 + (props.mood === 'code' ? .33 : .06) }
  }
  if (!target.value) return { x: 0, y: 0 }
  const dx = target.value.x - cx
  const dy = target.value.y - cy
  const distance = Math.hypot(dx, dy, 92)
  return { x: dx / distance, y: dy / distance }
}
const faceStyles = computed(() => actors.map(actor => {
  const { x, y } = gaze(actor)
  const range = privatePose.value ? 25 : actor.name === 'orange' ? 20 : 14
  return {
    transform: `translate3d(${(x * range).toFixed(2)}px, ${(y * 12).toFixed(2)}px, 0)`,
    '--pupil-x': `${(x * actor.radius).toFixed(2)}px`,
    '--pupil-y': `${(y * actor.radius).toFixed(2)}px`,
  }
}))

function pose(name: string) {
  if (prefersReducedMotion.value) return 'none'
  if (privatePose.value) {
    if (name === 'purple') return 'skewX(-14deg) translateX(-53px) scaleY(1.052)'
    if (name === 'black') return 'skewX(6deg) translateX(5px) scaleY(.972)'
    return name === 'yellow' ? 'skewX(4deg) scaleY(.97)' : 'scaleY(.964)'
  }
  if (reading.value) {
    if (name === 'purple') return glance.value ? 'skewX(-5deg) scaleY(1.036)' : 'skewX(-3deg) scaleY(1.046)'
    if (name === 'black' && glance.value) return 'skewX(5deg) scaleY(1.026)'
    return stacked.value ? 'scaleY(.978)' : 'skewX(-2deg)'
  }
  if (props.mood === 'error') return 'scaleY(.965)'
  if (props.mood === 'waiting') return 'scaleY(1.018)'
  return 'none'
}
function bodyStyle({ name, x, y, tilt, stretch }: Actor) {
  return {
    rotate: `${(x.position * tilt).toFixed(3)}deg`,
    scale: `${(1 + y.position * stretch * .48).toFixed(4)} ${(1 - y.position * stretch).toFixed(4)}`,
    transform: pose(name),
  }
}

function settleAxis(axis: SpringAxis, goal: number, seconds: number, frequency: number, damping: number) {
  advanceSpring(axis, goal, seconds, frequency, damping)
  if (Math.abs(axis.position - goal) > .0015 || Math.abs(axis.velocity) > .015) return false
  axis.position = goal
  axis.velocity = 0
  return true
}
function animateBodies(now: number) {
  frame = 0
  if (dirty) {
    dirty = false
    const box = stage.value?.getBoundingClientRect()
    target.value = pointer && box?.width && box.height ? {
      x: (pointer.x - box.left) * 426 / box.width,
      y: (pointer.y - box.top) * 380 / box.height,
    } : null
  }
  const seconds = previousFrame ? Math.min((now - previousFrame) / 1000, .08) : 1 / 60
  previousFrame = now
  const point = free.value && target.value
  const x = point ? Math.tanh((point.x - 213) / 394) : 0
  const y = point ? Math.tanh((point.y - 190) / 342) : 0
  let settled = true
  for (const actor of actors) {
    const horizontal = settleAxis(actor.x, x, seconds, actor.frequency, actor.damping)
    const vertical = settleAxis(actor.y, y, seconds, actor.frequency * .91, actor.damping)
    settled = settled && horizontal && vertical
  }
  if (settled) previousFrame = 0
  else requestBodyFrame()
}
function requestBodyFrame() {
  if (!frame && followsPointer.value && typeof requestAnimationFrame === 'function') frame = requestAnimationFrame(animateBodies)
}
function resetLook() {
  pointer = null
  target.value = null
  dirty = false
  greeting.value = false
  window.clearTimeout(greetingTimer)
  requestBodyFrame()
}
function stopFollowing() {
  if (frame) cancelAnimationFrame(frame)
  previousFrame = frame = 0
  resetLook()
  for (const actor of actors) {
    Object.assign(actor.x, { position: 0, velocity: 0 })
    Object.assign(actor.y, { position: 0, velocity: 0 })
  }
}
function updateLook(event: PointerEvent) {
  if (!followsPointer.value || !event.isPrimary || event.pointerType === 'touch') return
  pointer = { x: event.clientX, y: event.clientY }
  if (free.value) {
    dirty = true
    requestBodyFrame()
  }
}
function greet(event: PointerEvent) {
  if (!event.isPrimary || !followsPointer.value || !pointerPreferences.value.burst || !free.value || event.button !== 0) return
  if ((event.target as Element).closest('a,button')) return
  pointer = { x: event.clientX, y: event.clientY }
  dirty = true
  requestBodyFrame()
  greeting.value = true
  window.clearTimeout(greetingTimer)
  greetingTimer = window.setTimeout(() => {
    greeting.value = false
    if (event.pointerType === 'touch') resetLook()
  }, 820)
}
function leaveWindow(event: PointerEvent) {
  if (!event.relatedTarget && event.pointerType !== 'touch') resetLook()
}
function syncVisibility() { pageVisible.value = !document.hidden }
function syncMedia() {
  prefersReducedMotion.value = motionMedia?.matches ?? false
  stacked.value = narrowMedia?.matches ?? false
}
watch(free, available => {
  dirty = available && !!pointer
  requestBodyFrame()
})
watch(followsPointer, enabled => { if (!enabled) stopFollowing() }, { flush: 'sync' })
watch([() => props.mood, active], ([mood, visible]) => {
  window.clearTimeout(glanceTimer)
  glance.value = visible && mood === 'username'
  if (glance.value) glanceTimer = window.setTimeout(() => { glance.value = false }, 530)
  if (!free.value) greeting.value = false
})
onMounted(() => {
  welcomeHeading.value?.focus()
  window.addEventListener('pointermove', updateLook, { passive: true })
  window.addEventListener('pointerout', leaveWindow, { passive: true })
  window.addEventListener('blur', resetLook)
  document.addEventListener('visibilitychange', syncVisibility)
  syncVisibility()
  if (typeof IntersectionObserver !== 'undefined' && stage.value) {
    visibilityObserver = new IntersectionObserver(([entry]) => { onScreen.value = entry.isIntersecting })
    visibilityObserver.observe(stage.value)
  }
  if (typeof window.matchMedia !== 'function') return
  motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
  narrowMedia = window.matchMedia('(max-width: 760px)')
  syncMedia()
  motionMedia.addEventListener?.('change', syncMedia)
  narrowMedia.addEventListener?.('change', syncMedia)
})
onUnmounted(() => {
  if (frame) cancelAnimationFrame(frame)
  window.clearTimeout(glanceTimer)
  window.clearTimeout(greetingTimer)
  window.removeEventListener('pointermove', updateLook)
  window.removeEventListener('pointerout', leaveWindow)
  window.removeEventListener('blur', resetLook)
  document.removeEventListener('visibilitychange', syncVisibility)
  visibilityObserver?.disconnect()
  motionMedia?.removeEventListener?.('change', syncMedia)
  narrowMedia?.removeEventListener?.('change', syncMedia)
})
</script>

<template>
  <section
    class="auth-scene"
    :class="[`auth-scene-${mood}`, { 'auth-scene-greeting': greeting }]"
    :data-mood="mood"
    :data-paused="!active"
    @pointerup="greet"
    :aria-label="mood === 'welcome' ? props.label : `${props.label}动画`"
  >
    <div class="auth-copy">
      <div v-if="mood === 'welcome'" class="auth-scene-label"><span aria-hidden="true">✦</span>{{ props.label }}</div>
      <h1 v-if="mood === 'welcome'" ref="welcomeHeading" tabindex="-1" aria-describedby="welcome-description">{{ props.title }}</h1>
      <h2 v-else lang="en">{{ props.title }} <em>{{ props.accent }}</em></h2>
      <p :id="mood === 'welcome' ? 'welcome-description' : undefined">{{ props.description }}</p>
      <slot />
    </div>

    <div ref="stage" class="auth-stage" aria-hidden="true">
      <div v-if="mood === 'welcome'" class="arrival-orbit"><i v-for="n in 4" :key="n" /></div>
      <div v-else class="auth-orbit">
        <i class="satellite"></i><i class="satellite small"></i>
        <i class="spark"></i><i class="spark"></i><i class="spark"></i>
      </div>
      <div class="dial">
        <svg class="dial-scale" viewBox="0 0 528 124"><path :d="dialMarks" /></svg>
      </div>
      <div class="auth-ground" />
      <div v-for="(actor, index) in actors" :key="actor.name" class="auth-character" :class="`auth-character-${actor.name}`" :style="bodyStyle(actor)">
        <div class="auth-eye-group" :style="faceStyles[index]">
          <span v-for="eye in 2" :key="eye" class="auth-lid">
            <span v-if="actor.name === 'purple' || actor.name === 'black'" class="auth-eyeball"><span class="auth-pupil" /></span>
            <span v-else class="auth-bare-pupil" />
          </span>
          <div v-if="actor.name === 'orange'" class="auth-orange-mouth" />
          <div v-if="actor.name === 'yellow'" class="auth-yellow-mouth" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.auth-scene {
  --figures: .8;
  --brass: #98692e;
  --orbit: #fff8daba;
  --star: #fff9de;
  --dial-top: #ecf6ef;
  --dial-inner: #a5c5c6;
  --dial-edge: #32585e;
  position: relative;
  text-align: center;
  isolation: isolate;
  padding-block: 3rem calc(515px * var(--figures) + 1.75rem);
}
:root[data-theme='dark'] .auth-scene {
  --orbit: #a9dce687;
  --brass: #dfb67e;
  --star: #fff1b8;
  --dial-top: #325463;
  --dial-inner: #1e344a;
  --dial-edge: #122334;
  text-shadow: 0 3px 16px #041323d9;
}
.auth-copy { position: relative; z-index: 1; }
.auth-copy h2 {
  color: var(--form-ink);
  font: 400 clamp(3.2rem, 5.3vw, 5.25rem)/1.07 Georgia, 'Times New Roman', serif;
  letter-spacing: -.065em;
}
.auth-copy em { color: var(--form-gold); letter-spacing: -.055em; }
.auth-copy p {
  margin-top: .85rem;
  color: var(--form-ink);
  font-size: clamp(.9rem, 1.1vw, 1.08rem);
  line-height: 1.65;
  letter-spacing: .04em;
}
.auth-stage {
  position: absolute;
  left: 50%;
  bottom: calc(85px * var(--figures));
  width: 426px;
  height: 380px;
  transform: translateX(-50%) scale(var(--figures));
  transform-origin: bottom center;
  pointer-events: none;
}
.auth-orbit {
  position: absolute;
  left: -23%;
  width: 146%;
  top: 24%;
  height: 56%;
  border: 1.6px solid var(--orbit);
  border-radius: 50%;
  rotate: -24deg;
}
.auth-orbit::before {
  content: '';
  position: absolute;
  inset: 4% -4%;
  border: 1px dashed var(--orbit);
  border-radius: 50%;
  rotate: 7deg;
}
.satellite {
  --arc-start: 94%;
  position: absolute;
  width: 46px;
  aspect-ratio: 1;
  border-radius: 50%;
  offset-path: ellipse(50% 50% at 50% 50%);
  offset-distance: var(--arc-start);
  offset-rotate: 0deg;
  background: radial-gradient(circle at 30% 27%, #fffde7 3%, #f8daa0 24%, #d08c47 68%, #814c28);
  box-shadow: 0 6px 13px #69341424, inset -3px -4px 5px #8d594468, inset -1px -1px #ffedb6;
}
.satellite::after {
  content: '';
  position: absolute;
  inset: 36% -36%;
  border: 3px solid #ffe0a5;
  border-top-color: transparent;
  border-radius: 50%;
  rotate: 6deg;
}
.satellite.small {
  --arc-start: 55%;
  width: 21px;
  background: radial-gradient(circle at 30% 20%, #d4fff7, #76bcc7 38%, #264d68);
}
.satellite.small::after { display: none; }
.spark {
  position: absolute;
  width: 30px;
  aspect-ratio: 1;
  color: var(--star);
  background: currentColor;
  clip-path: polygon(50% 0, 60% 36%, 100% 50%, 60% 62%, 50% 100%, 40% 62%, 0 50%, 40% 36%);
}
.spark:nth-child(3) { left: 12%; top: -12%; color: #efb768; }
.spark:nth-child(4) { left: 9%; top: 2%; width: 14px; animation-delay: -1s; }
.spark:nth-child(5) { right: 5%; top: 92%; width: 20px; animation-delay: -2s; }
.dial {
  position: absolute;
  inset: auto -12% -74px;
  height: 124px;
  border-radius: 50%;
  box-shadow: 0 16px 0 -2px var(--dial-edge), 0 27px 23px #052f4a54, 0 3px 0 #f1c991;
  background: radial-gradient(ellipse, var(--dial-inner) 34%, var(--dial-top) 68%, #eacc98 69%, #c38c56 70%, #816235 71%);
}
.dial-scale {
  display: block;
  width: 100%;
  height: 100%;
  fill: none;
  stroke: var(--brass);
  stroke-width: 1.25;
  stroke-linecap: round;
}
.dial::after {
  content: '';
  position: absolute;
  inset: 11%;
  border-radius: 50%;
  border: 1px solid var(--brass);
  opacity: .72;
}
.auth-ground {
  position: absolute;
  bottom: -12px;
  left: 2%;
  right: 2%;
  height: 32px;
  border-radius: 50%;
  background: #0e1c32ab;
  filter: blur(10px);
}
.auth-character {
  --glow: #fff4d5;
  position: absolute;
  bottom: 0;
  transform-origin: bottom center;
  backface-visibility: hidden;
  transition: transform .48s cubic-bezier(.2,.77,.29,1.08);
  overflow: hidden;
  border: 1px solid #fffcf073;
  border-bottom: 0;
  box-shadow: inset 4px 6px 9px #fff5d75e, inset 1px 1px #ffffffb3, inset -9px -7px 18px #11275226, inset -2px 0 #fff6da55, 9px 4px 11px -5px #061b3536;
}
.auth-character::after {
  content: '';
  position: absolute;
  left: -26%;
  bottom: 8%;
  width: 149%;
  height: 29%;
  border: 1.6px solid var(--glow);
  opacity: .66;
  border-radius: 50%;
  transform: rotate(-17deg);
}
.auth-character-black::after { transform: rotate(16deg); opacity: .5; }
.auth-character-orange::after { bottom: -10%; }
.auth-character-purple::before, .auth-character-yellow::before {
  content: '';
  position: absolute;
  right: 15%;
  bottom: 26%;
  width: 12px;
  height: 12px;
  background: var(--glow);
  clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
}
.auth-character-purple {
  left: 60px;
  z-index: 1;
  width: 170px;
  height: 370px;
  border-radius: 21px 21px 15px 13px;
  background: radial-gradient(ellipse at 0 0, #fff4ef50, transparent 63%), linear-gradient(152deg, #ad9bde 0%, #7766b0 63%, #43336e 100%);
}
.auth-character-black {
  left: 220px;
  z-index: 2;
  width: 115px;
  height: 290px;
  border-radius: 16px 16px 12px 14px;
  background: linear-gradient(155deg, #4b727a 0%, #233f52 57%, #16283e 100%);
}
.auth-character-orange {
  left: 0;
  z-index: 3;
  width: 230px;
  height: 190px;
  border-radius: 115px 115px 30px 30px;
  background: radial-gradient(ellipse at 26% 8%, #ffce9f 0%, #f4a276 55%, #d56d5e 100%);
}
.auth-character-yellow {
  left: 290px;
  z-index: 4;
  width: 135px;
  height: 215px;
  border-radius: 68px 68px 24px 24px;
  background: radial-gradient(ellipse at 25% 10%, #fff3c6, #fad380 57%, #c5934f);
}
:root[data-theme='dark'] .auth-character {
  border-color: #baeaff69;
  box-shadow: inset 4px 6px 9px #cdefff5e, inset 1px 1px #ecffffc9, inset -13px -10px 26px #1b295547, inset -2px 0 #ffe5c2a6, 12px 6px 15px -6px #071a386b;
}
/* Keep the pupils mounted while blinking. Motion of the eyelids, gaze and head is independent. */
.auth-character-purple { --eye: 18px; --spacing: 28px; --rest: 4.85s; --offset: -1.9s; }
.auth-character-black { --eye: 16px; --spacing: 20px; --rest: 5.6s; --offset: -1.2s; --beat: 60ms; }
.auth-character-orange { --eye: 12px; --spacing: 28px; --rest: 6.1s; --offset: -.7s; --beat: 112ms; }
.auth-character-yellow { --eye: 12px; --spacing: 20px; --rest: 5.3s; --offset: -2.95s; --beat: 165ms; }
.auth-eye-group {
  position: absolute;
  display: flex;
  align-items: center;
  gap: var(--spacing);
  transition: transform .23s cubic-bezier(.16,.74,.22,1);
}
.auth-character-purple .auth-eye-group { left: 46px; top: 40px; }
.auth-character-black .auth-eye-group { left: 26px; top: 32px; }
.auth-character-orange .auth-eye-group { left: 82px; top: 90px; }
.auth-character-yellow .auth-eye-group { left: 52px; top: 40px; }
.auth-lid, .auth-eyeball, .auth-bare-pupil { width: var(--eye); height: var(--eye); }
.auth-lid { position: relative; display: grid; place-items: center; }
.auth-eyeball, .auth-bare-pupil {
  display: grid;
  place-items: center;
  border-radius: 50%;
  transition: opacity .11s ease-out, scale .16s ease-out;
}
.auth-eyeball { overflow: hidden; background: #fff; }
.auth-pupil, .auth-bare-pupil {
  display: block;
  border-radius: 50%;
  background: #17233a;
  transform: translate3d(var(--pupil-x), var(--pupil-y), 0);
  transition: transform .09s ease-out, opacity .1s ease-out, scale .16s ease-out;
}
.auth-pupil { width: 7.5px; height: 7.5px; }
.auth-pupil::after, .auth-bare-pupil::after {
  content: '';
  position: absolute;
  inset: 14% auto auto 19%;
  width: 24%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #fff9;
}
.auth-lid::after {
  content: '';
  position: absolute;
  width: 103%;
  height: 52%;
  border-bottom: 3px solid #142138;
  border-radius: 0 0 80% 80%;
  opacity: 0;
  transition: opacity .12s, translate .16s;
}
.auth-character-black .auth-lid::after { border-color: #f0f6f5; }
.auth-scene-peek .auth-lid::after { opacity: 1; translate: 0 -15%; }
.auth-scene-peek :is(.auth-bare-pupil, .auth-eyeball) { opacity: 0; scale: 1 .06; }
.auth-orange-mouth, .auth-yellow-mouth {
  position: absolute;
  left: 50%;
  translate: -50% 0;
  transition: opacity .15s, scale .2s, rotate .25s;
}
.auth-yellow-mouth { top: 47px; width: 46px; height: 4px; background: #17233a; border-radius: 6px; }
.auth-orange-mouth {
  top: 29px;
  width: 28px;
  height: 13px;
  border: 3px solid #17233a;
  border-top: 0;
  border-radius: 0 0 17px 17px;
  opacity: 0;
  scale: .48 0;
}
.auth-scene-error .auth-orange-mouth { opacity: 1; scale: .87 -.65; }
.auth-scene-error .auth-yellow-mouth { rotate: -9deg; scale: .76 1; }
.auth-scene-peek .auth-yellow-mouth, [data-mood="waiting"] .auth-yellow-mouth { scale: .46 1; }
:is(.auth-scene-welcome, .auth-scene-success, .auth-scene-greeting) .auth-orange-mouth { opacity: 1; scale: 1; }
.auth-scene-greeting .auth-yellow-mouth { rotate: 6deg; scale: .86 1; }

@media (prefers-reduced-motion: no-preference) {
  .auth-lid { animation: lid-blink var(--rest) ease-in-out var(--offset) infinite; }
  .auth-character-orange .auth-lid { animation-name: double-blink; }
  .auth-scene-peek .auth-lid { animation: none; }
  .auth-scene-waiting .auth-character { animation: auth-listen 1.65s ease-in-out var(--beat, 0s) infinite; }
  .auth-scene-greeting .auth-character,
  .auth-scene-success .auth-character { animation: auth-nod .54s ease-in-out var(--beat, 0s); }
  .auth-scene-error .auth-character { animation: auth-recoil .47s ease-out var(--beat, 0s); }
  .auth-scene[data-paused="true"] * { animation-play-state: paused; }
}
@keyframes lid-blink {
  0%, 68%, 72%, 100% { scale: 1; }
  69.5%, 70% { scale: 1 .18; }
}
@keyframes double-blink {
  0%, 71%, 74%, 76%, 79%, 100% { scale: 1; }
  72.35%, 77.35% { scale: 1 .18; }
}
@keyframes auth-listen { 50% { translate: 0 -4px; } }
@keyframes auth-nod {
  0%, 100% { translate: 0 0; }
  35% { translate: 0 -13px; }
  70% { translate: 0 1px; }
  84% { translate: 0 -2px; }
}
@keyframes auth-recoil {
  0%, 100% { translate: 0 0; }
  22% { translate: -7px 0; }
  55% { translate: 3px 0; }
  80% { translate: -1px 0; }
}
@media (prefers-reduced-motion: reduce) {
  .auth-character, .auth-character *, .auth-lid::after { transition: none; }
}
@media (prefers-reduced-motion: no-preference) {
  .satellite { animation: satellite-pass 60s linear infinite; }
  .spark { animation: glint 3s ease-in-out infinite alternate; }
}
@keyframes satellite-pass { to { offset-distance: calc(var(--arc-start) + 100%); } }
@keyframes glint { from { scale: .64; opacity: .48; } to { scale: 1.08; opacity: 1; } }
.auth-scene-welcome {
  display: grid;
  align-content: center;
  min-height: clamp(27rem, 66svh, 42rem);
  padding: 4rem clamp(1rem, 5vw, 5rem);
  text-align: start;
}
.auth-scene-welcome .auth-scene-label { font-weight: 600; color: var(--form-gold); }
.auth-scene-welcome .auth-scene-label span { margin-inline-end: .5rem; }
.auth-scene-welcome .auth-copy { max-width: 48%; }
.auth-scene-welcome h1 {
  margin: 1.15rem 0 .55rem; color: var(--form-ink); font-family: Georgia, 'Songti SC', SimSun, serif;
  font-size: clamp(2.25rem, 4.7vw, 4.1rem); line-height: 1.2; letter-spacing: -.025em;
}
.auth-scene-welcome h1:focus { outline: none; }
.auth-scene-welcome .auth-copy p { margin: 0; color: var(--form-ink); }
.auth-scene-welcome .auth-stage { left: 74%; bottom: 26%; --figures: .75; }
.auth-scene-welcome .auth-yellow-mouth { width: 35px; height: 13px; border: 3px solid #17233a; border-top: 0; border-radius: 0 0 18px 18px; background: transparent; }
.arrival-orbit {
  position: absolute; inset: 7% 1% 14% -7%; border-radius: 50%; rotate: -22deg;
  border: 1.5px solid color-mix(in srgb, var(--accent) 36%, transparent);
  border-inline-start-color: transparent; border-block-end-color: transparent;
}
.arrival-orbit i {
  position: absolute; width: 13px; aspect-ratio: 1; background: var(--accent);
  clip-path: polygon(50% 0, 60% 39%, 100% 50%, 60% 61%, 50% 100%, 40% 61%, 0 50%, 40% 39%);
}
.arrival-orbit i:nth-child(1) { left: 49%; top: -7px; }
.arrival-orbit i:nth-child(2) { right: 13%; top: 11%; --spark-delay: 180ms; }
.arrival-orbit i:nth-child(3) { right: -3px; top: 52%; width: 9px; --spark-delay: 330ms; }
.arrival-orbit i:nth-child(4) { left: 8%; top: 65%; width: 8px; --spark-delay: 410ms; }
.auth-scene-welcome .auth-character-black { --jump-delay: 110ms; }
.auth-scene-welcome .auth-character-orange { --jump-delay: 230ms; }
.auth-scene-welcome .auth-character-yellow { --jump-delay: 340ms; }
@media (prefers-reduced-motion: no-preference) {
  .auth-scene-welcome .auth-character { animation: arrival-hop 760ms ease-in-out var(--jump-delay, 0s) backwards; }
  .arrival-orbit i { animation: arrival-star 1.2s ease-out var(--spark-delay, 0s) both; }
}
@keyframes arrival-hop {
  0%, 100% { translate: 0 0; scale: 1; }
  18% { scale: 1.035 .949; animation-timing-function: ease-out; }
  45% { translate: 0 -26px; scale: .98 1.025; animation-timing-function: ease-in; }
  71% { translate: 0 0; scale: 1.031 .961; }
  85% { translate: 0 -3px; scale: .995 1.006; }
}
@keyframes arrival-star {
  from { opacity: 0; scale: .3; } 55% { opacity: 1; scale: 1.3; } to { opacity: .85; scale: 1; }
}
@media (max-width: 900px) { .auth-scene-welcome .auth-stage { --figures: .56; } }
@media (max-width: 639px) {
  .auth-scene-welcome { min-height: 26rem; padding: 16rem 1rem 2rem; align-content: start; text-align: center; }
  .auth-scene-welcome .auth-copy { max-width: none; }
  .auth-scene-welcome .auth-stage { left: 50%; bottom: auto; top: 1rem; transform-origin: top center; --figures: .46; }
}


@media (max-width: 1280px), (max-height: 820px) { .auth-scene { --figures: .69; } }
@media (max-width: 1080px), (max-height: 735px) { .auth-scene { --figures: .61; } }
@media (max-width: 940px) {
  .auth-scene { --figures: .53; }
  .auth-copy p { letter-spacing: 0; font-size: .84rem; }
}
@media (max-width: 760px) {
  .auth-scene:not(.auth-scene-welcome) {
    --figures: .38;
    padding-block: 1.12rem calc(510px * var(--figures) + .9rem);
  }
  .auth-copy h2 { font-size: clamp(1.85rem, 9vw, 2.8rem); }
  .auth-scene:not(.auth-scene-welcome) .auth-copy p { display: none; }
}
@media (max-width: 360px), (max-width: 760px) and (max-height: 750px) {
  .auth-scene:not(.auth-scene-welcome) { --figures: .305; }
}
@media (max-width: 760px) and (max-height: 580px) {
  .auth-scene:not(.auth-scene-welcome) { --figures: .22; }
}
</style>
