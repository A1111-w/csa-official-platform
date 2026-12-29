<script setup lang="ts">
import { computed, ref } from 'vue'
import Surface from '@/art/Surface.vue'
import { usePanoramaSampling } from './panorama-sampling'

withDefaults(defineProps<{ active?: boolean }>(), { active: true })
const samplePanorama = usePanoramaSampling()
const stage = ref<SVGSVGElement>()
const landscapeReady = ref(false)
const dishReady = ref(false)
const layerFailed = ref(false)
const stillReady = ref(false)
// The original still contains the complete array, including the front dish.
// Request it only if one of the independently decoded layers is unavailable.
const fallback = computed(() => layerFailed.value && !(landscapeReady.value && dishReady.value))
const ready = computed(() => fallback.value ? stillReady.value : landscapeReady.value && dishReady.value)
function landscape(canvas: HTMLCanvasElement) {
  samplePanorama(canvas)
  landscapeReady.value = true
}

// Coordinates on the moving 383 × 267 reflector. Each ray starts at a rib
// of the bowl and terminates at the same feed, even during the slow sweep.
const ribs = [[40,208],[115,177],[202,136],[281,77],[343,32]].map(([x,y]) => 'M'+x+' '+y+'L138 42')
// The first link is expressed relative to the front feed. Its far end
// coincides with the centre of the middle bowl at (1332,314).
const relay = 'M0 0Q-180 5 -303 198'
const echoInk = [
  { stroke:'url(#dish-ray)', 'stroke-width':11, opacity:.11 },
  { stroke:'url(#dish-ray)', 'stroke-width':2, opacity:.78 },
  { stroke:'#9feaff', 'stroke-width':14, 'stroke-dasharray':'.002 .998 .001 1', opacity:.24 },
  { stroke:'#e5feff', 'stroke-width':5.2, 'stroke-dasharray':'.002 .998 .001 1' },
]
const echoes = [
  { name:'hop', path:'M1308 277Q1200 268 1140 386' },
  { name:'echo', path:'M1130 349Q1045 190 1228 105' },
]
function replay() {
  // Never snap the physical bearing back when the visitor sends a new pulse.
  for (const a of stage.value?.getAnimations({ subtree: true }) ?? []) {
    const target = (a.effect as KeyframeEffect | null)?.target
    if (target?.classList.contains('signal')) a.currentTime = 0
  }
}
defineExpose({ replay })
</script>

<template>
  <svg ref="stage" class="dish-scene" viewBox="0 0 1920 685" preserveAspectRatio="xMaxYMin slice"
    :data-ready="ready" :data-fallback="fallback" :data-active="active" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="dish-light">
        <stop stop-color="#fffde3" />
        <stop offset=".1" stop-color="#fff4d1" stop-opacity=".97" />
        <stop offset=".27" stop-color="#ffbf72" stop-opacity=".66" />
        <stop offset=".6" stop-color="#ff9850" stop-opacity=".22" />
        <stop offset="1" stop-color="#ff8542" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="dish-aurora">
        <stop stop-color="#f2ffff" />
        <stop offset=".14" stop-color="#a2eeff" stop-opacity=".9" />
        <stop offset=".38" stop-color="#60cdff" stop-opacity=".38" />
        <stop offset="1" stop-color="#408aff" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="dish-wave-ink" x1="0" x2="0" y1="0" y2="1">
        <stop stop-color="#78daff" stop-opacity="0" />
        <stop offset=".32" stop-color="#96ecff" stop-opacity=".86" />
        <stop offset=".5" stop-color="#fffdf1" />
        <stop offset=".7" stop-color="#a2eaff" stop-opacity=".84" />
        <stop offset="1" stop-color="#67dbff" stop-opacity="0" />
      </linearGradient>
      <linearGradient id="dish-ray">
        <stop stop-color="#c4fbff" stop-opacity=".1" />
        <stop offset=".55" stop-color="#80deff" stop-opacity=".84" />
        <stop offset="1" stop-color="#cbfaff" stop-opacity=".12" />
      </linearGradient>
      <linearGradient id="dish-rim">
        <stop stop-color="#ffde9f" stop-opacity="0" />
        <stop offset=".36" stop-color="#ffdb9d" />
        <stop offset=".65" stop-color="#ffefcd" />
        <stop offset="1" stop-color="#ffdfb7" stop-opacity="0" />
      </linearGradient>
    </defs>
    <foreignObject class="dish-landscape" width="1920" height="685">
      <Surface name="scenes/radar-landscape" @ready="landscape" @failed="layerFailed=true" />
    </foreignObject>

    <foreignObject v-if="fallback" class="dish-still" width="1920" height="685">
      <Surface name="brand/csa-signal-array" @ready="stillReady=true" />
    </foreignObject>
    <!-- Galaxy, relay stations and ground share the panorama's coordinates. -->
    <g class="dish-reception">
      <g transform="translate(1228 105)" class="dish-source">
        <g class="dish-beacon signal">
          <circle r="62" fill="url(#dish-aurora)" opacity=".46" />
          <circle r="21" fill="url(#dish-aurora)" />
          <path d="M-38 0L-3 -1.4L0 -25L2 -1.4L38 0L2 1.4L0 25L-3 1.4Z" fill="#eeffff" />
          <circle r="4.2" fill="#fffdf3" />
        </g>
        <circle class="dish-ping signal" r="46" stroke="#aeeaff" fill="none" stroke-width="1.6" />
        <g class="dish-link signal">
          <path d="M0 0L392 29L440 115Z" fill="url(#dish-ray)" opacity=".14" />
          <path d="M0 0L407 69" stroke="url(#dish-ray)" stroke-width="1.6" />
        </g>
        <g class="dish-wave signal" fill="none" stroke="url(#dish-wave-ink)">
          <path d="M-28 -72Q22 0 -28 72" stroke-width="17" opacity=".12" />
          <path d="M-28 -72Q22 0 -28 72" stroke-width="3.1" />
          <path d="M-43 -59Q-6 0 -43 59" stroke-width="2.2" opacity=".74" />
          <path d="M-56 -46Q-33 0 -56 46" stroke-width="1.5" opacity=".47" />
          <circle cx="-4" r="23" fill="url(#dish-aurora)" stroke="none" opacity=".55" />
        </g>
      </g>

      <!-- Echoes pass through the open sky between the next two receivers. -->
      <!-- The light at the tip and its trail use the same dash offset. -->
      <g v-for="echo in echoes" :key="echo.name" :class="['signal','dish-'+echo.name]" stroke-linecap="round" fill="none">
        <path v-for="(ink,i) in echoInk" :key="i" :d="echo.path" pathLength="1" v-bind="ink" />
      </g>
      <g class="dish-middle signal">
        <ellipse cx="1332" cy="314" rx="102" ry="28" transform="rotate(-34 1332 314)" fill="url(#dish-light)" opacity=".66" />
        <path d="M1246 371Q1322 349 1423 251" fill="none" stroke="url(#dish-rim)" stroke-width="3" />
        <circle cx="1308" cy="277" r="35" fill="url(#dish-light)" />
      </g>
      <g class="dish-far signal">
        <ellipse cx="1140" cy="386" rx="63" ry="21" transform="rotate(-11 1140 386)" fill="url(#dish-light)" opacity=".72" />
        <circle cx="1130" cy="349" r="25" fill="url(#dish-light)" />
      </g>
    </g>
    <g transform="translate(1778 297)">
      <g class="dish-sweep">
        <g transform="translate(-281 -223)">
          <g transform="translate(138 42)">
            <g class="signal dish-relay" stroke-linecap="round" fill="none">
              <path v-for="(ink,i) in echoInk" :key="i" :d="relay" pathLength="1" v-bind="ink" />
            </g>
          </g>
          <foreignObject class="reflector" width="383" height="267">
            <Surface name="scenes/radar-reflector" @ready="dishReady=true" @failed="layerFailed=true" />
          </foreignObject>
          <g class="dish-glint signal">
            <ellipse cx="188" cy="116" rx="214" ry="48" transform="rotate(-32 188 116)" fill="url(#dish-aurora)" opacity=".57" />
            <path d="M6 225C10 184 261 7 362 3C400 7 264 128 131 192Q45 238 6 225Z"
              fill="none" stroke="url(#dish-wave-ink)" stroke-width="3" />
          </g>
          <g class="dish-return signal" fill="none" stroke-linecap="round">
            <g v-for="ray in ribs" :key="ray">
              <path :d="ray" stroke="#ffddad" stroke-width="1.45" opacity=".78" />
              <path :d="ray" stroke="#ffd488" stroke-width="10" opacity=".18" pathLength="1" stroke-dasharray=".002 .998 .001 1" />
              <path :d="ray" stroke="#fff5db" stroke-width="4.3" pathLength="1" stroke-dasharray=".002 .998 .001 1" />
            </g>
            <path d="M40 208L138 42L343 32Q198 166 40 208Z" fill="url(#dish-rim)" opacity=".14" />
          </g>
          <g class="dish-focus signal">
            <circle cx="138" cy="42" r="52" fill="url(#dish-light)" />
            <ellipse cx="138" cy="42" rx="76" ry="5" fill="url(#dish-light)" opacity=".9" />
          </g>
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
@property --csa-dish-angle {
  syntax: "<angle>";
  inherits: true;
  initial-value: 0deg;
}
.dish-scene {
  /* Overscan keeps the antialiased foreignObject edge outside the header. */
  position: absolute; top: -1px; right: -2px; display: block; width: calc(100% + 4px); height: calc(100% + 1px);
  pointer-events: none; overflow: hidden;
}
.dish-scene canvas { display: block; width: 100%; height: 100%; }
:root[data-theme='light'] :is(.dish-landscape,.dish-still,.reflector) {
  filter: contrast(.94) saturate(.96) brightness(1.11);
}
/* Preserve the horizon below the instrument mounts on very wide screens.
   On phones, scale the photo into the area above the caption. */
@media (min-width:2052px) {
  .dish-scene { max-width: 2140px; mask-image: linear-gradient(to right,transparent,#000 26%); }
}
@media (max-width:620px) {
  .dish-scene { height: clamp(244px,61vw,298px); mask-image: linear-gradient(#000 72%,transparent); }
}
.dish-scene[data-ready=false] :is(.dish-sweep,.dish-reception) { visibility:hidden; }
.dish-scene:is([data-ready=false],[data-active=false]) { --signal-state: paused; }
.signal { opacity: 0; }
.dish-beacon { opacity: .6; }
.dish-focus { opacity: .18; }
.dish-relay,.dish-hop,.dish-echo { stroke-dasharray: 1 1; }
.dish-scene[data-fallback=true] .reflector { visibility:hidden; }
.dish-scene[data-fallback=true] .dish-sweep { animation:none; }
@media (prefers-reduced-motion: no-preference) {
  .dish-sweep {
    transform-origin: 0 0;
    transform: rotate(var(--csa-dish-angle,0deg));
    animation: dish-elevation 15s ease-in-out -3s infinite alternate;
    animation-play-state: var(--signal-state,running);
  }
  .signal {
    animation-duration: 8s; animation-timing-function: linear; animation-iteration-count: infinite;
    animation-play-state: var(--signal-state,running);
  }
  .dish-beacon { animation-name: dish-source; }
  .dish-ping { animation-name: dish-ping; }
  .dish-link { animation-name: dish-link; }
  .dish-wave { animation-name: dish-arrival; }
  .dish-glint { animation-name: dish-glint; }
  .dish-return { animation-name: dish-convergence; }
  .dish-focus { animation-name: dish-reception; }
  .dish-relay {
    /* The feed is (-143,-181) from the shaft and the next bowl is
       (-446,17). Undo the tilt at the moving origin, then resize the
       resting vector (-303,198) so the remote end never moves. */
    --cos: cos(var(--csa-dish-angle,0deg));
    --sin: sin(var(--csa-dish-angle,0deg));
    --reach-x: calc((446 - 143 * var(--cos) + 181 * var(--sin)) / 303);
    --reach-y: calc((17 + 143 * var(--sin) + 181 * var(--cos)) / 198);
    transform-origin: 0 0;
    transform: rotate(calc(-1 * var(--csa-dish-angle,0deg))) scale(var(--reach-x),var(--reach-y));
    animation-name: dish-relay;
  }
  .dish-middle { animation-name: dish-middle; }
  .dish-hop { animation-name: dish-hop; }
  .dish-far { animation-name: dish-far; }
  .dish-echo { animation-name: dish-echo; }
}
@keyframes dish-elevation {
  0%,9% { --csa-dish-angle: -3.6deg; }
  90%,100% { --csa-dish-angle: 3.6deg; }
}
@keyframes dish-source {
  0%,86%,100% { opacity: .6; transform: scale(.86); }
  5%,91% { opacity: 1; transform: scale(1.18); }
  19%,72% { opacity: .56; transform: scale(.92); }
}
@keyframes dish-ping {
  0% { opacity: 0; transform: scale(.18); }
  4% { opacity: .75; }
  17%,100% { opacity: 0; transform: scale(1.36); }
}
@keyframes dish-link {
  0% { opacity: 0; }
  7%,18% { opacity: .76; }
  25%,100% { opacity: 0; }
}
@keyframes dish-arrival {
  0%,2% { opacity: 0; transform: translate(0,0) rotate(10deg) scale(.18); }
  6% { opacity: .87; }
  13% { opacity: 1; }
  19% { opacity: .94; }
  23%,100% { opacity: 0; transform: translate(442px,75px) rotate(10deg) scale(1.3); }
}
@keyframes dish-glint {
  0%,17%,36%,100% { opacity:0; }
  24% { opacity: .94; }
}
@keyframes dish-convergence {
  0%,19% { opacity:0; stroke-dashoffset:1; }
  24% { opacity:.88; }
  31% { opacity:.96; stroke-dashoffset:0; }
  35%,100% { opacity:0; stroke-dashoffset:0; }
}
@keyframes dish-reception {
  0%,28%,47%,100% { opacity:.13; }
  34%,36% { opacity:1; }
  39% { opacity:.74; }
}
@keyframes dish-relay {
  0%,34% { opacity:0; stroke-dashoffset:1; }
  39%,48% { opacity:.96; }
  49% { stroke-dashoffset:0; }
  55%,100% { opacity:0; stroke-dashoffset:0; }
}
@keyframes dish-middle {
  0%,46%,62%,100% { opacity:0; }
  52%,55% { opacity:1; }
}
@keyframes dish-hop {
  0%,54% { opacity:0; stroke-dashoffset:1; }
  58%,64% { opacity:.93; }
  65% { stroke-dashoffset:0; }
  72%,100% { opacity:0; stroke-dashoffset:0; }
}
@keyframes dish-far {
  0%,61%,78%,100% { opacity:0; }
  68%,70% { opacity:1; }
}
@keyframes dish-echo {
  0%,70% { opacity:0; stroke-dashoffset:1; }
  75%,87% { opacity:.83; }
  89% { stroke-dashoffset:0; }
  95%,100% { opacity:0; stroke-dashoffset:0; }
}
</style>
