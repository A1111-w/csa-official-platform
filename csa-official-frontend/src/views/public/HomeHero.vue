<script setup lang="ts">
import Surface from '@/art/Surface.vue'
import { usePanoramaSampling } from './scenes/panorama-sampling'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import DaylightFlock from './home/DaylightFlock.vue'
import HorizonStation from './home/HorizonStation.vue'
import { createPlanetScene } from './home/planet-scene'
import type { createSkyLight } from './home/sky-light'
import PointerEffectOptions from './PointerEffectOptions.vue'
import { homeSkyPaused as paused, keyboardBurst, pointerPreferences } from '@/lib/pointer-preferences'
import { solarTheme } from './home/solar-theme'
import { chooseTime, colorMode, previewMinute, skyMinute as minute } from '@/lib/appearance'

const samplePanorama = usePanoramaSampling()

defineProps<{ signedIn: boolean }>()

const sky = ref<HTMLDivElement | null>(null)
const settingsPanel = ref<HTMLDetailsElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const starLayer = ref<HTMLCanvasElement | null>(null)
const lightLayer = ref<HTMLCanvasElement | null>(null)
const flock = ref<InstanceType<typeof DaylightFlock> | null>(null)
const followsClock = computed(() => previewMinute.value === null)
const reduceMotion = ref(false)
const sceneAvailable = ref(false)
const constellation = ref(false)
const theme = computed(() => solarTheme(minute.value))
// On phones the dawn layer only fills the top 49%. The night landscape
// remains visible under the lower wash even at midday.
const compactViewport = window.matchMedia?.('(max-width: 720px)')
const compact = ref(compactViewport?.matches ?? false)
function resizeLandscape() { compact.value = compactViewport?.matches ?? false }
const moving = computed(() => !paused.value && !reduceMotion.value)
const motionState = computed(() => reduceMotion.value ? 'reduced' : paused.value ? 'paused' : 'playing')

let scene: ReturnType<typeof createPlanetScene> = null
let lighting: ReturnType<typeof createSkyLight> = null
let deferred = 0
let importing = false
let mounted = false
let resizeObserver: ResizeObserver | undefined
let intersectionObserver: IntersectionObserver | undefined
let motionPreference: MediaQueryList | undefined
let frame = 0
let resizeFrame = 0
let previousFrameTime = 0
let rotationClock = 0
let formed = 0
let visible = true
let outside: { id: number; x: number; y: number } | undefined
const framePeriod = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 ? 40 : 1000 / 30

// Do not start or download a second renderer before the original sky is
// visible. A missing module or WebGL context leaves every 2D input intact.
function scheduleLight() {
  const layer = lightLayer.value
  if (!mounted || !layer || !scene || !visible || document.hidden || !moving.value ||
      deferred || importing || lighting || layer.dataset.light === 'canvas2d') return
  if (typeof WebGL2RenderingContext === 'undefined') {
    layer.dataset.light = 'canvas2d'
    return
  }
  deferred = window.setTimeout(async () => {
    deferred = 0
    if (!visible || document.hidden || !moving.value) return
    importing = true
    try {
      const { createSkyLight } = await import('./home/sky-light')
      if (!mounted || !visible || document.hidden || !moving.value || layer !== lightLayer.value) return
      lighting = createSkyLight(layer)
      if (!lighting) layer.dataset.light = 'canvas2d'
    } catch {
      layer.dataset.light = 'canvas2d'
    } finally {
      importing = false
      if (layer !== lightLayer.value) scheduleLight()
    }
  }, 100)
}

function previewTime(event: Event) {
  if (event.target instanceof HTMLInputElement) chooseTime(event.target.valueAsNumber)
}

function closeSettings(event: KeyboardEvent) {
  const settings = event.currentTarget
  if (!(settings instanceof HTMLDetailsElement) || !settings.open) return
  settings.open = false
  settings.querySelector('summary')?.focus()
}

function outsideDown(event: PointerEvent) {
  const panel = settingsPanel.value
  // Keep the time preview open while comparing appearances via the header.
  outside = panel?.open && event.button === 0 && event.isPrimary && event.target instanceof Element &&
    !panel.contains(event.target) && !event.target.closest('.header-actions')
    ? { id: event.pointerId, x: event.clientX, y: event.clientY } : undefined
}

function outsideUp(event: PointerEvent) {
  const panel = settingsPanel.value
  if (panel?.open && outside?.id === event.pointerId && Math.hypot(event.clientX - outside.x, event.clientY - outside.y) < 8) {
    panel.open = false
  }
  outside = undefined
}

function skyPulse(point: { x: number; y: number }) {
  if (!sky.value || !scene || !visible || !moving.value || !pointerPreferences.value.burst) return
  const bounds = sky.value.getBoundingClientRect()
  const x = point.x - bounds.left, y = point.y - bounds.top
  const angle = theme.value.daylight < .75 ? scene.illuminate(x, y, rotationClock) : undefined
  lighting?.illuminate(x, y, rotationClock, angle)
  if (theme.value.daylight > .25) flock.value?.startle(point.x, point.y)
}

function paintScene() {
  if (!scene || !visible || document.hidden) return
  const { daypart, daylight, framing } = theme.value
  const key = scene.paint({ time: rotationClock, daypart, minute: minute.value, daylight, formed })
  if (key && lighting && !reduceMotion.value) {
    lighting.draw({ view: scene.projection, key, time: rotationClock, minute: minute.value, daylight, framing })
  }
  if (document.documentElement.dataset.theme === 'light') flock.value?.paint(rotationClock)
}

function animate(now: number) {
  frame = 0
  if (!scene || !visible || document.hidden || !moving.value) return
  // Use elapsed scene time for both drawing and star formation. A slower
  // device still sees the same flight path and gathering sequence.
  const elapsed = previousFrameTime ? now - previousFrameTime : framePeriod
  if (elapsed >= framePeriod - 2) {
    previousFrameTime = now
    const step = Math.min(elapsed / 1000, .09)
    rotationClock += step
    formed = constellation.value ? Math.min(1, formed + step / .93) : Math.max(0, formed - step / .73)
    paintScene()
  }
  frame = requestAnimationFrame(animate)
}

function updateScene() {
  if (!scene || !visible || document.hidden) return
  if (!moving.value) {
    formed = Number(constellation.value)
    paintScene()
    return
  }
  scheduleLight()
  if (frame) return
  previousFrameTime = 0
  frame = requestAnimationFrame(animate)
}

function stopAnimation() {
  window.clearTimeout(deferred)
  deferred = 0
  if (frame) cancelAnimationFrame(frame)
  frame = 0
}

function handleVisibility() {
  if (document.hidden) {
    stopAnimation()
  } else updateScene()
}

function updateMotionPreference() {
  reduceMotion.value = motionPreference?.matches ?? false
}

function useKeyboard(event: KeyboardEvent) {
  if (event.target !== sky.value || !scene || !sky.value) return
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    if (event.repeat || !visible || !moving.value || !pointerPreferences.value.burst) return
    const bounds = sky.value.getBoundingClientRect()
    const { x, y } = scene.projection
    const point = { x: bounds.left + x, y: bounds.top + y }
    keyboardBurst.value = point
    skyPulse(point)
  }
}

watch(minute, () => {
  lighting?.cancelPulse()
  updateScene()
})
watch(() => pointerPreferences.value.burst, enabled => {
  if (!enabled) lighting?.cancelPulse()
})
watch(reduceMotion, reduced => {
  if (reduced) {
    lighting?.destroy()
    lighting = null
  } else scheduleLight()
}, { flush: 'post' })
watch(constellation, updateScene)
watch(moving, () => {
  if (!moving.value) {
    lighting?.cancelPulse()
    stopAnimation()
  }
  updateScene()
})

onMounted(() => {
  mounted = true
  compactViewport?.addEventListener?.('change', resizeLandscape)
  document.addEventListener('visibilitychange', handleVisibility)
  document.addEventListener('pointerdown', outsideDown, true)
  document.addEventListener('pointerup', outsideUp, true)
  if (typeof window.matchMedia === 'function') {
    motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    updateMotionPreference()
    motionPreference.addEventListener?.('change', updateMotionPreference)
  }
  if (!sky.value || !canvas.value || !starLayer.value) return
  scene = createPlanetScene(canvas.value, starLayer.value)
  sceneAvailable.value = Boolean(scene)
  if (!scene) return
  resizeScene()
  updateScene()
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(queueResize)
    resizeObserver.observe(sky.value)
  } else window.addEventListener('resize', queueResize)
  if (typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) updateScene()
      else {
        stopAnimation()
      }
    })
    intersectionObserver.observe(canvas.value)
  }
})

// Let the viewport and media queries settle before resizing either backing store.
function queueResize() {
  if (!resizeFrame) resizeFrame = requestAnimationFrame(resizeScene)
}

function resizeScene() {
  resizeFrame = 0
  scene?.resize()
  paintScene()
}

onUnmounted(() => {
  mounted = false
  lighting?.destroy()
  lighting = null
  compactViewport?.removeEventListener?.('change', resizeLandscape)
  paused.value = false
  stopAnimation()
  resizeObserver?.disconnect()
  cancelAnimationFrame(resizeFrame)
  intersectionObserver?.disconnect()
  motionPreference?.removeEventListener?.('change', updateMotionPreference)
  document.removeEventListener('visibilitychange', handleVisibility)
  document.removeEventListener('pointerdown', outsideDown, true)
  document.removeEventListener('pointerup', outsideUp, true)
  window.removeEventListener('resize', queueResize)
  scene = null
})
</script>

<template>
  <section class="hero" :style="theme.style" :data-daypart="theme.daypart" :data-motion="motionState" :data-color-mode="colorMode">
    <div
      ref="sky"
      class="hero-sky"
      data-sky-interactive
      @sky-pulse="skyPulse($event.detail)"
      role="region"
      aria-label="可交互的星空动画"
      :aria-describedby="sceneAvailable ? 'home-sky-help' : undefined"
      :tabindex="sceneAvailable ? 0 : undefined"
      @keydown="useKeyboard"
    >
      <div class="hero-art" aria-hidden="true">
        <div class="hero-landscape">
          <Surface v-if="compact || theme.daylight < 1" class="sky-night" :retry-on="previewMinute" name="brand/csa-ring-horizon-midnight" label="home-night" />
          <div class="sky-day">
            <Surface v-if="theme.daylight > 0" class="sunrise" :retry-on="previewMinute" name="brand/csa-sunrise-light" @ready="samplePanorama" label="home-day" />
          </div>
        </div>
        <canvas ref="starLayer" class="hero-stars"></canvas>
        <canvas ref="canvas" class="hero-planets" data-horizon-scene></canvas>
        <canvas v-if="!reduceMotion" ref="lightLayer" class="hero-light" width="1" height="1" hidden></canvas>
        <HorizonStation />
        <DaylightFlock v-if="theme.daypart !== 'night'" ref="flock" />
        <div class="hero-mask"></div>
      </div>
      <div class="hero-frame">
        <div class="hero-content">
          <p class="hero-campus">广州华立学院</p>
          <p class="hero-english" lang="en">Computer Science <em>Association</em></p>
          <h1>计算机协会</h1>
          <p class="hero-summary">交流技术，组队参赛，<br class="mobile-break" />一起把开源项目做出来。</p>
          <div class="hero-actions">
            <RouterLink class="button hero-primary" :to="signedIn ? '/dashboard' : '/login'">
              {{ signedIn ? '进入工作台' : '登录平台' }}
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11"/></svg>
            </RouterLink>
            <RouterLink class="hero-secondary" to="/about">认识 CSA
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10h16M12 4l6 6-6 6"/></svg>
            </RouterLink>
          </div>
        </div>
      </div>
    </div>

    <div class="hero-rail">
      <a class="hero-jump" href="#home-activity">
        <svg class="jump-arrow" aria-hidden="true" viewBox="0 0 20 20"><path d="M10 2v16M4 12l6 6 6-6"/></svg>
        <span>浏览协会动态</span>
      </a>
      <div class="hero-observe">
        <span class="sky-clock">
          <svg class="clock-dial" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 12V7.5" :transform="`rotate(${minute / 2} 12 12)`"/>
            <path d="M12 12V5.5" :transform="`rotate(${minute * 6} 12 12)`"/>
          </svg>
          <span>{{ followsClock ? '北京时间' : '预览时间' }}</span>
          <time>{{ theme.label }}</time>
        </span>
        <details ref="settingsPanel" class="sky-settings" data-pointer-effects-ignore @keydown.esc="closeSettings">
          <summary>
            <span class="settings-mark" aria-hidden="true"></span>
            <span>星空设置</span>
          </summary>
          <div class="settings-panel">
            <div class="hero-time">
              <div class="hero-time-caption">
                <label for="home-hero-time">时段预览</label>
                <output for="home-hero-time">{{ theme.label }} · {{ theme.phase }}</output>
              </div>
              <input id="home-hero-time" type="range" min="0" max="1439" :value="minute" :aria-valuetext="`${theme.label} · ${theme.phase}`" @input="previewTime" />
            </div>
            <div class="hero-buttons">
              <button type="button" :aria-pressed="followsClock" @click="chooseTime(null)">跟随北京时间</button>
              <template v-if="sceneAvailable">
                <button v-if="!reduceMotion" type="button" @click="paused = !paused">{{ paused ? '播放星空动效' : '暂停星空动效' }}</button>
                <button type="button" class="formation" :aria-pressed="constellation" @click="constellation = !constellation">聚成 CSA</button>
              </template>
            </div>
            <PointerEffectOptions class="hero-pointer-options" />
            <p v-if="sceneAvailable" id="home-sky-help" class="hero-help">
              {{ !moving || !pointerPreferences.burst ? '星波已暂停。' : theme.daylight < .75
                ? '轻点行星或按回车，让光沿着星环滑过。' : colorMode === 'light'
                  ? '轻点鸟群附近的天空，或按回车惊起飞鸟。' : '轻点天空或按回车点亮星波。' }}
            </p>
          </div>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  --sky-ice: #c6f6f1;
  --sky-gutter: clamp(1rem, 5vw, 5rem);
  --sky-inner: min(1480px, 100% - 2 * var(--sky-gutter));
  --horizon-light: .79;
  --night-light: .89;
  position: relative;
  isolation: isolate;
  color: #f5f7ff;
  background: linear-gradient(to bottom, var(--nav-bg), transparent 9rem);
}
.hero[data-color-mode='light'] {
  --sky-ice: #ffe5af;
  --horizon-light: 1.05;
  --night-light: 1.28;
}
.hero-sky {
  display: grid;
  align-items: center;
  min-block-size: clamp(34rem, 75svh, 52rem);
  position: relative;
  overflow: hidden;
  isolation: isolate;
}
.hero-sky[tabindex] { cursor: default; touch-action: pan-y pinch-zoom; }
.hero-sky:focus-visible { outline: 2px solid var(--accent); outline-offset: -5px; }
.hero-light { position: absolute; pointer-events: none; max-width: none; }
.hero-stars { position: absolute; inset: 0 auto auto 0; pointer-events: none; max-width: none; }
.hero-art, .hero-landscape, .hero-mask, .hero-planets {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
/* Feather the image, canvas and contrast wash together into the actual page behind them. */
.hero-art {
  overflow: hidden;
  container-type: size;
  mask-image: linear-gradient(to bottom,
    #000 0% 76%, rgb(0 0 0 / .90) 81%, rgb(0 0 0 / .62) 86%, rgb(0 0 0 / .13) 92%, transparent 97%);
}
.hero-landscape {
  --sky-x: 50%;
  isolation: isolate;
  background:
    radial-gradient(ellipse at 78% 80%, #395584 0%, transparent 45%),
    linear-gradient(168deg, #071424 18%, #102440 65%, #203654 92%);
  filter: brightness(calc((var(--night-light) + var(--daylight) * (var(--horizon-light) - var(--night-light))) * var(--exposure)));
}
.sky-night, .sky-day, .hero-landscape::after, .sky-day::after { position: absolute; inset: 0; }
.sky-night, .sunrise { display: block; width: 100%; height: 100%; object-fit: cover; }
.sky-night { object-position: var(--sky-x) var(--sky-framing); }
/* The day tint and its landscape crossfade together. The sunrise sits lower
   in the source panorama, so its vertical crop is offset from the night sky. */
.sky-day {
  background:
    radial-gradient(ellipse at 83% 55%, #ffefc2 0%, #fbd8b069 19%, transparent 44%),
    linear-gradient(163deg, #609eae 8%, #92c4c9 44%, #f2dbbe 78%, #aec4c9 100%);
  opacity: var(--photo-daylight);
}
.sunrise { object-position: var(--sky-x) calc(var(--sky-framing) + 10%); }
.sky-day::after {
  content: '';
  background: linear-gradient(160deg, transparent 32%, color-mix(in srgb, var(--sky-color) 17%, transparent) 94%);
}
.hero-landscape::after {
  content: '';
  background: linear-gradient(162deg, var(--sky-color) 0%, transparent 55%, var(--sky-color) 102%);
  mix-blend-mode: color;
  opacity: calc(.42 + .37 * var(--warmth));
}
.hero:not([data-motion="playing"]) .horizon-station { --lamp-motion: paused; }
.hero-mask {
  background: linear-gradient(100deg, #081527df, #10233880 35%, transparent 63%);
}
.hero[data-color-mode='light'] .hero-mask {
  background: linear-gradient(100deg, #f0f6f1f7 2%, #e7f0ebf0 18%, #e1edeacf 34%, #dcebe861 48%, transparent 67%);
}
.hero-frame {
  position: relative;
  z-index: 2;
  width: var(--sky-inner);
  margin-inline: auto;
  padding: 3rem 0 6rem;
  pointer-events: none;
}
.hero-content {
  width: max-content;
  max-width: min(55%, 45rem);
  color: #faf8f4;
}
.hero-content > :is(h1, p) {
  pointer-events: auto;
  cursor: text;
  -webkit-user-select: text;
  user-select: text;
}
.hero-campus {
  display: flex;
  align-items: center;
  gap: .85rem;
  font-size: clamp(.83rem, 1vw, 1rem);
  letter-spacing: .2em;
  font-weight: 600;
  margin-bottom: clamp(.75rem, 1.4vw, 1.4rem);
  color: #f2d6ab;
}
.hero-campus::before {
  content: '';
  background: currentColor;
  width: 2.5rem;
  height: 1px;
}
.hero-english {
  display: flex;
  align-items: baseline;
  gap: .22em;
  color: #d9eae7;
  font-family: var(--home-display-en);
  font-size: clamp(1.65rem, 2.7vw, 2.9rem);
  font-weight: 400;
  line-height: 1.08;
  letter-spacing: .005em;
}
.hero-english em { color: #f2d6ab; font-style: italic; font-synthesis: none; }
.hero h1 {
  margin: .12em 0 0 -.035em;
  font-family: var(--home-display-zh);
  font-weight: 700;
  font-size: clamp(4rem, 6.45vw, 7.1rem);
  line-height: 1.23;
  letter-spacing: .035em;
  color: #fff5e8;
  text-shadow: 0 2px 22px #080e1c54;
}
.hero-summary {
  margin-block: clamp(.95rem, 1.8vw, 1.65rem) 1.65rem;
  color: #e0e7eb;
  font-size: clamp(.94rem, 1.25vw, 1.12rem);
  line-height: 1.75;
  letter-spacing: .045em;
}
.mobile-break { display: none; }
.hero-actions { display: flex; align-items: center; gap: clamp(1.1rem, 2.2vw, 2.05rem); }
.hero-actions a { pointer-events: auto; }
.hero-primary {
  min-block-size: 44px;
  gap: 1.15rem;
  padding: .64rem 1.2rem;
  border: 1px solid #defff7a3;
  border-radius: 999px;
  background: var(--sky-ice);
  color: #101e26;
  font-size: .91rem;
  font-weight: 650;
  box-shadow: 0 0 0 0 #c6f6f100;
  transition: transform .2s ease, box-shadow .2s ease, background .2s ease;
}
.hero svg:not(.horizon-station) {
  flex: none;
  width: 1rem;
  height: 1rem;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.65;
  fill: none;
  transition: transform .28s ease;
}
.hero-primary:hover svg { transform: translate(2px, -2px); }
.hero-secondary:hover svg { transform: translateX(4px); }
.hero-jump:hover svg { transform: translateY(3px); }
.hero-primary:hover { background: #eafff9; transform: translateY(-2px); box-shadow: 0 9px 25px #070e1c40, 0 0 0 5px #c6f6f11c; }
.hero-secondary {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  gap: .6rem;
  color: #edf2f6;
  font-size: .92rem;
}
.hero-secondary svg { color: var(--sky-ice); }
.hero-primary:focus-visible, .hero-secondary:focus-visible, .hero-jump:focus-visible,
.sky-settings summary:focus-visible, .hero-buttons button:focus-visible, .hero-time input:focus-visible {
  outline-color: var(--sky-ice);
}

.hero-rail {
  position: absolute;
  z-index: 1;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: var(--sky-inner);
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 4.75rem;
  gap: 1rem;
  pointer-events: none;
}
.hero-rail a, .sky-settings { pointer-events: auto; }
.hero-rail::before {
  content: '';
  height: 1px;
  background: color-mix(in srgb, var(--muted) 28%, transparent);
  flex: 1;
}
.hero-jump { order: -1; }
.hero-jump, .hero-observe, .sky-clock, .sky-settings summary { display: inline-flex; align-items: center; }
.hero-jump { gap: .65rem; min-height: 44px; color: #dce8ec; font-size: .82rem; }
.jump-arrow { color: var(--sky-ice); font-size: 1.2rem; line-height: 1; }
.hero-observe { gap: clamp(.8rem, 2vw, 1.7rem); }
.sky-clock { gap: .58rem; color: #b8c8cf; font-size: .78rem; }
.sky-clock time { font-family: 'IBM Plex Mono', Consolas, monospace; color: #eaf1ef; font-size: .89rem; letter-spacing: .055em; }
.sky-settings { position: relative; color: #eef5f7; margin: 0; padding: 0; border: 0; }
.sky-settings summary {
  min-block-size: 44px;
  margin: 0;
  padding-inline: .8rem;
  border: 1px solid #aec6df44;
  border-radius: 2rem;
  background: #0c162c70;
  list-style: none;
  gap: .55rem;
  font-size: .8rem;
  cursor: pointer;
}
.sky-settings summary::-webkit-details-marker { display: none; }
.sky-settings summary:hover { color: var(--sky-ice); }
.sky-settings[open] .settings-mark { transform: rotate(90deg); }
.sky-settings[open] .settings-panel { transform-origin: right bottom; animation: panel-in .23s cubic-bezier(.2,.78,.3,1); }
@keyframes panel-in { from { opacity: 0; transform: translateY(7px) scale(.98); } }
.settings-mark {
  transition: transform .21s ease;
  display: inline-block;
  width: 1rem;
  height: 1rem;
  background:
    radial-gradient(circle at 33% 31%, currentColor 0 2px, transparent 2.5px),
    radial-gradient(circle at 72% 71%, currentColor 0 2px, transparent 2.5px),
    linear-gradient(currentColor, currentColor) center 31% / 98% 1px no-repeat,
    linear-gradient(currentColor, currentColor) center 71% / 98% 1px no-repeat;
}
.settings-panel {
  position: absolute;
  inset: auto 0 calc(100% + .45rem) auto;
  width: min(20rem, calc(100vw - 2 * var(--sky-gutter)));
  padding: 1.15rem;
  border: 1px solid #6e909a8c;
  border-radius: .8rem;
  background: #0b1524f2;
  box-shadow: 0 12px 40px #02061061;
  backdrop-filter: blur(18px);
}
.hero-time-caption { display: flex; justify-content: space-between; gap: .5rem; align-items: baseline; }
.hero-time-caption label { color: #f0f7fa; font-size: .84rem; font-weight: 650; }
.hero-time-caption output { color: #cad8df; font-size: .78rem; font-variant-numeric: tabular-nums; }
.hero-time input[type='range'] {
  display: block;
  min-height: 34px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  accent-color: var(--sky-ice);
  cursor: pointer;
}
.hero-time input::-webkit-slider-runnable-track {
  height: 8px;
  border-radius: 6px;
  background: linear-gradient(90deg, #253660, #45538a 15%, #f0a579 25%, #8cd4e4 40%, #ffecb1 56%, #ed9673 74%, #514f88 84%, #253660);
  box-shadow: 0 0 0 1px #899ea833;
}
.hero-time input::-webkit-slider-thumb { margin-top: -4px; }
.hero-buttons { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .4rem; }
.hero-buttons button {
  min-height: 40px;
  padding: .3rem .4rem;
  border: 1px solid #849fa650;
  background: #ffffff09;
  color: #e6eff2;
  font-size: .76rem;
  font-weight: 500;
}
.hero-buttons button[aria-pressed='true'] { background: #afdfd91c; border-color: #8bc5bf8a; }
.hero-buttons .formation:nth-child(3) { grid-column: 1 / -1; }
.hero-pointer-options { margin-top: .8rem; padding-top: .75rem; border-top: 1px solid var(--border); }
.hero-help { color: #b3c6ce; margin-top: .65rem; font-size: .72rem; line-height: 1.55; }

.hero[data-color-mode='light'] .hero-english { color: #2d5157; }
.hero[data-color-mode='light'] :is(.hero-english em, .hero-campus) { color: #805633; }
.hero[data-color-mode='light'] h1 { color: #17353c; text-shadow: none; }
.hero[data-color-mode='light'] .hero-summary, .hero[data-color-mode='light'] .hero-secondary { color: #29484f; }
.hero[data-color-mode='light'] .hero-secondary svg { color: #386768; }
.hero[data-color-mode='light'] .hero-primary { background: #234f50; color: #fff7e6; border-color: #234f50; }
.hero[data-color-mode='light'] .hero-actions a:focus-visible { outline-color: #1b6065; }
.hero-rail .hero-jump, .hero-rail .sky-clock, .hero-rail .sky-clock time { color: var(--text); }
.hero-rail .jump-arrow { color: var(--metal); }
.sky-settings summary { color: var(--text); border-color: color-mix(in srgb, var(--text) 22%, transparent); background: color-mix(in srgb, var(--bg) 60%, transparent); }
.sky-settings summary:hover { color: var(--accent); }
.hero[data-color-mode='light'] .settings-panel { color: #203b47; background: #f7faf8f7; border-color: #7a9a9d66; box-shadow: 0 12px 38px #30465020; }
.hero[data-color-mode='light'] .hero-time-caption label, .hero[data-color-mode='light'] .hero-time-caption output { color: #203b47; }
.hero[data-color-mode='light'] .hero-buttons button { color: #254750; background: #f0f5f3; border-color: #97b0ae88; }
.hero[data-color-mode='light'] .hero-buttons button[aria-pressed='true'] { background: #d9eae5; border-color: #5c8178; }
.hero[data-color-mode='light'] .hero-help { color: #435966; }
.hero[data-color-mode='light'] .hero-time input[type='range'] { accent-color: #557c77; }
.hero-rail :is(summary, button, input, a):focus-visible { outline-color: var(--accent); }

/* Fade the wash out before the planet, whose centre sits at 72.6% of the sky. */
@media (min-width: 721px) and (max-width: 1199px) {
  .hero-mask::after {
    --copy-shade: #0b1c2e78 58%, #0b1c2e66 78%;
    content: '';
    position: absolute;
    inset: 0 auto 0 0;
    width: min(62%, 30rem);
    background: radial-gradient(ellipse 100% 28rem at 0 49%, var(--copy-shade), transparent);
  }
  .hero[data-color-mode='light'] .hero-mask::after {
    --copy-shade: #eaf2ed72 15%, #eaf2ed9b 54%, #eaf2ed9b 72%, #eaf2ed8b 81%, #eaf2ed2b 93%;
  }
  .hero[data-color-mode='light'] .hero-summary { color: #18363b; }
  .hero[data-color-mode='light'] .hero-secondary svg { color: #2a5457; }
  .hero[data-color-mode='light'] .hero-english em { color: #704927; }
}
@media (min-aspect-ratio: 5/2) {
  .hero-sky { min-height: clamp(32rem, 75svh, 42rem); }
}
@media (max-width: 720px) {
  .hero-sky { align-items: end; min-height: clamp(35rem, 77svh, 42rem); }
  .hero-landscape { --sky-x: 82%; }
  .sky-day { bottom: 51%; mask-image: linear-gradient(#000 83%, transparent); }
  .hero-mask { background: linear-gradient(to bottom, transparent 27%, #1129380a 38%, #0b2438bd 61%, #09192be0 81%); }
  .hero[data-color-mode='light'] .hero-mask {
    background: linear-gradient(to bottom, transparent 30%, #e7efe945 38%, #e7f0eafa 48%, #e7efeaeb 78%, #e7efea9c 100%);
  }
  .hero-art {
    mask-image: linear-gradient(to bottom, #000 0% 59%, rgb(0 0 0 / .97) 65%, rgb(0 0 0 / .85) 71%,
      rgb(0 0 0 / .61) 77%, rgb(0 0 0 / .33) 83%, rgb(0 0 0 / .13) 89%, rgb(0 0 0 / .025) 96%, transparent 100%);
  }
  .hero-frame { padding: 0 0 clamp(5.5rem, 11svh, 7.5rem); }
  .hero-campus { font-size: .76rem; margin-bottom: .5rem; }
  .hero-campus::before { width: 1.6rem; }
  .hero-content { width: 100%; max-width: none; }
  .hero h1 { font-size: clamp(2.75rem, 12.8vw, 4.8rem); letter-spacing: .02em; }
  .hero-english { font-size: clamp(1.35rem, 5.8vw, 1.85rem); }
  .hero-summary { margin: .85rem 0 1.15rem; font-size: .9rem; }
  .hero-rail { min-height: 3.7rem; gap: .5rem; }
  .hero-rail::before, .hero .clock-dial { display: none; }
  .hero-observe { gap: .8rem; }
  .sky-clock { gap: .35rem; }
  .hero-jump, .sky-settings summary, .sky-clock { font-size: .73rem; }
  .hero-buttons button { min-height: 44px; }
}
@media (min-width: 470px) and (max-width: 720px) {
  .hero-sky { min-height: max(42rem, 78svh); }
  .hero-frame { padding-bottom: 5rem; }
}
@media (max-width: 370px) {
  .mobile-break { display: initial; }
  .sky-clock { flex-direction: column; align-items: end; gap: 0; line-height: 1.3; }
  .sky-clock time { font-size: .8rem; }
  .hero-observe, .hero-jump { gap: .3rem; }
  .sky-settings summary { padding-inline: .5rem; }
  .hero-sky { min-height: max(38rem, 78svh); }
}
@media (prefers-reduced-motion: reduce) {
  .hero-landscape .sky-day, .hero-actions .button, .hero-buttons button, .hero-art::after, .settings-mark, .hero svg:not(.horizon-station) { transition: none; }
  .sky-settings[open] .settings-panel { animation: none; }
}
</style>
