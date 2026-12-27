<script setup lang="ts">
import { ref } from 'vue'

// The three sampled patches of mesh have a common focus in the local dish frame.
const returns = ['M 54 212 Q 93 124 138 42', 'M 172 155 Q 158 102 138 42', 'M 292 79 Q 208 56 138 42']
const plate=ref<SVGSVGElement>()
function replay(){
  for(const el of plate.value?.querySelectorAll('.dish-wave,.dish-focus,.dish-return')??[]){
    for(const a of el.getAnimations()){
      // Keep the three phase offsets while restarting the incoming pulse.
      a.currentTime=5800
    }
  }
}
defineExpose({replay})
</script>

<template>
  <svg ref="plate" class="dish-scene" viewBox="0 0 1920 685" preserveAspectRatio="xMaxYMin slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="dish-wave-ink" x1="0" y1="1" x2="1" y2="0" gradientUnits="objectBoundingBox">
        <stop stop-color="#8ecfd9" stop-opacity="0" />
        <stop offset=".27" stop-color="#9cdee9" stop-opacity=".72" />
        <stop offset=".54" stop-color="#e4f6ee" />
        <stop offset=".78" stop-color="#a7dce3" stop-opacity=".68" />
        <stop offset="1" stop-color="#93d1df" stop-opacity="0" />
      </linearGradient>
      <radialGradient id="dish-receiver-light">
        <stop stop-color="#fff4c8" stop-opacity=".98" />
        <stop offset=".18" stop-color="#ffda8b" stop-opacity=".9" />
        <stop offset=".43" stop-color="#efae62" stop-opacity=".32" />
        <stop offset="1" stop-color="#ed9363" stop-opacity="0" />
      </radialGradient>
    </defs>
    <g class="dish-landscape">
      <defs>
        <linearGradient id="radio-haze" x2="0" y2="1">
          <stop stop-color="#071632"/><stop offset=".46" stop-color="#20587b"/><stop offset=".8" stop-color="#b77359"/><stop offset="1" stop-color="#efb66d"/>
        </linearGradient>
        <linearGradient id="radio-silver" x2=".4" y2="1">
          <stop stop-color="#ffe8ab"/><stop offset=".58" stop-color="#7792a9"/><stop offset="1" stop-color="#1a344d"/>
        </linearGradient>
      </defs>
      <path fill="url(#radio-haze)" d="M0 0H1920V685H0Z"/>
      <circle v-for="i in 160" :key="i" :cx="(i*649)%1920" :cy="(i*i*53)%323" :r="i%4*.4+.4" fill="#f4ece0"/>
      <path d="M0 490L600 430 875 471 1034 412 1140 454 1283 374 1391 429 1481 388 1572 404 1717 352 1834 431 1920 396V685H0Z" fill="#204660"/>
      <path d="M0 543L732 465 982 528 1234 460 1464 537 1752 430 1920 446V685H0Z" fill="#0a233e"/>
      <path d="M1680 510L1771 294H1787L1853 494H1815L1774 336 1720 510Z" fill="url(#radio-silver)"/>
      <path d="M1694 472L1824 420 1742 379 1800 356 1760 322M1843 460L1721 419 1802 380 1751 356" fill="none" stroke="#8196ae" stroke-width="7"/>
      <circle cx="1778" cy="297" r="32" fill="#405572" stroke="#a4bacd" stroke-width="9"/>
      <path v-for="i in 120" :key="'lamp'+i" :d="'M'+(i*671%1920)+' '+(469+i*277%221)+'h'+(i%4+1)" stroke="#ffc670" stroke-width="1.6"/>
    </g>
    <g transform="translate(1778 297)">
      <g class="dish-sweep">
        <g transform="translate(-281 -223)">
          <g fill="none" stroke="url(#dish-wave-ink)" stroke-linecap="round">
            <path v-for="i in 3" :key="i" class="dish-wave" d="M 12 220 Q 182 155 362 10"
              :stroke-width="i === 2 ? 2.1 : 1.25" :style="{ '--lag': (i - 1) * .30 + 's' }" />
          </g>
          <g class="reflector">
            <path d="M12 220Q182 155 362 10Q395 236 194 243Q86 248 12 220" fill="url(#radio-silver)" stroke="#132b48" stroke-width="4"/>
            <path v-for="n in 15" :key="n" :d="'M'+(12+n*23)+' '+(220-8*n-.39*n*n)+'Q'+(140+15*n)+' 224 276 223'" stroke="#18334f" stroke-opacity=".75" stroke-width="2.6" fill="none"/>
            <path d="M9 220Q179 155 362 10Q221 240 9 220Z" fill="#264b66" stroke="#e5e1bf" stroke-width="4"/>
            <path d="M53 210L138 42 314 57M136 42L174 178" stroke="#c5d9e4" stroke-width="4.5" fill="none"/>
            <rect x="124" y="31" width="29" height="20" rx="3" fill="#e4a84b" stroke="#ead8aa"/>
          </g>
          <g fill="none" stroke="#f5cd94" stroke-linecap="round" stroke-width="1.4">
            <path v-for="d in returns" :key="d" class="dish-return" :d="d" pathLength="1" stroke-dasharray=".22 1.2" />
          </g>
          <circle class="dish-focus" cx="138" cy="42" r="18" fill="url(#dish-receiver-light)" />
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.dish-scene { position: absolute; inset: 0; display: block; width: 100%; height: 100%; pointer-events: none; }
:root[data-theme='light'] .dish-landscape, :root[data-theme='light'] .dish-sweep .reflector {
  filter: contrast(.88) saturate(.94) brightness(1.18);
}
.dish-wave, .dish-return { opacity: 0; }
.dish-focus { opacity: .35; }
@media (prefers-reduced-motion: no-preference) {
  .dish-sweep { transform-origin: 0 0; animation: dish-elevation 15s ease-in-out -3s infinite alternate; }
  .dish-wave { animation: dish-arrival 6.8s linear infinite; animation-delay: calc(-1s + var(--lag)); }
  .dish-return { animation: dish-convergence 6.8s linear -1s infinite; }
  .dish-focus { animation: dish-reception 6.8s ease-in-out -1s infinite; }
  [data-visible='false'] .dish-scene { --dish-play: paused; }
  .dish-sweep, .dish-wave, .dish-return, .dish-focus { animation-play-state: var(--dish-play, running); }
}
@keyframes dish-elevation {
  0%, 9% { transform: rotate(-5deg); }
  90%, 100% { transform: rotate(6deg); }
}
@keyframes dish-arrival {
  0% { transform: translate(-91px,-149px); opacity: 0; }
  13% { opacity: .34; }
  29% { opacity: .78; }
  40%, 100% { transform: translate(0,0); opacity: 0; }
}
@keyframes dish-convergence {
  0%, 36% { stroke-dashoffset: .23; opacity: 0; }
  41% { opacity: .72; }
  50% { opacity: .62; }
  55%, 100% { stroke-dashoffset: -1; opacity: 0; }
}
@keyframes dish-reception {
  0%, 48%, 76%, 100% { opacity: .14; }
  56% { opacity: .95; }
  63% { opacity: .52; }
}
</style>
