<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { banks, flybyPeriod, openingTime, reflectionAt, type MirrorBank } from './solar-reflection'

const props = withDefaults(defineProps<{ active?: boolean }>(), { active: true })
const flight = ref<SVGGElement | null>(null)

function frameAt(time: number) {
  const frame: Record<string, string> = {}
  for (const bank of banks) {
    const { head, angle, length } = reflectionAt(time, bank)
    frame[`--csa-${bank}-pose`] = `translate(${head.x.toFixed(3)}px, ${head.y.toFixed(3)}px) rotate(${angle.toFixed(3)}deg) scale(${head.scale.toFixed(5)})`
    frame[`--csa-${bank}-trail`] = (length / (100 * head.scale)).toFixed(5)
  }
  return frame
}
const rest = frameAt(openingTime)
let motion: Animation | undefined
let preference: MediaQueryList | undefined

function synchronize() {
  if (!flight.value?.animate || !window.CSS?.registerProperty) return
  if (preference?.matches) {
    motion?.cancel()
    motion = undefined
    return
  }
  if (!motion) {
    const frames = Array.from({ length: 73 }, (_, i) => frameAt(flybyPeriod * i / 72))
    motion = flight.value.animate(frames, { duration: flybyPeriod, iterations: Infinity, easing: 'linear' })
    motion.currentTime = openingTime
  }
  if (props.active) motion.play()
  else motion.pause()
}
onMounted(() => {
  preference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  preference?.addEventListener('change', synchronize)
  synchronize()
})
watch(() => props.active, synchronize)
onUnmounted(() => {
  preference?.removeEventListener('change', synchronize)
  motion?.cancel()
})

// Each pane and the reflection clipped to it share the same polygon.
const glass = [
  { points: [[32.5,67.2],[33.3,66],[34.2,65.9],[34.4,67.1],[33.5,69],[32.7,69.2]] },
  { points: [[36.2,71.6],[37,69.4],[38.6,68.8],[38.7,70.9],[37.3,73.2],[36.3,73.3]] },
  { points: [[39.4,61.8],[41.3,57.9],[43.7,56.3],[43.7,60.7],[41.5,65],[39.5,65.3]] },
  { points: [[44.2,54.8],[45.6,51],[47,50.2],[47,52.4],[45.6,55.9],[44.2,56.2]] },
  { points: [[43.9,66.7],[47.4,57.2],[52.1,55.7],[52.3,64],[47.8,74.3],[44,74.5]] },
  { points: [[53.8,55.1],[58.5,43.9],[63.9,42.2],[64.8,51.1],[59.5,64.2],[54,64.8]] },
  { points: [[59.8,68.1],[65.4,55.8],[72.3,53.3],[75.1,66.6],[68.1,84.4],[60.1,82]] },
  { points: [[65.4,41.6],[70.2,30.5],[76.5,26],[79,34.2],[73.8,48],[67.1,51]] },
  { points: [[75.4,53.3],[80,41.1],[88.6,34.4],[94.5,47],[88.7,65.5],[78.1,69.8]] },
]
const facetBanks: MirrorBank[] = ['far', 'far', 'far', 'far', 'far', 'far', 'near', 'upper', 'near']
const panes = glass.map(({ points }, i) => ({
  bank: facetBanks[i],
  outline: points.map(([x, y]) => `${(x * 19.2).toFixed(1)},${(y * 6.4).toFixed(1)}`).join(' '),
}))
const returns = banks.map(bank => ({ bank, panes: panes.filter(p => p.bank === bank) }))
function replay(){
  if(motion)motion.currentTime=850
}
defineExpose({replay})
</script>

<template>
  <div class="mirror-scene" aria-hidden="true">
    <div class="mirror-plate">
      <svg class="mirror-photo" viewBox="0 0 1920 640" preserveAspectRatio="none">
        <defs>
          <linearGradient id="glass-dusk" x2=".2" y2="1"><stop stop-color="#070c25"/><stop offset=".57" stop-color="#23426c"/><stop offset="1" stop-color="#995c4e"/></linearGradient>
          <linearGradient id="glass-metal" x2=".95" y2=".55"><stop stop-color="#e8d6b3"/><stop offset=".14" stop-color="#7197b8"/><stop offset=".67" stop-color="#18475f"/><stop offset="1" stop-color="#8cbfce"/></linearGradient>
        </defs>
        <rect width="1920" height="640" fill="url(#glass-dusk)"/>
        <circle v-for="i in 400" :key="i" :cx="i*613%1920" :cy="i*i*29%635" :r=".5+i%5*.38" fill="#e3e7ef" :opacity="i%3 ? .48 : .92"/>
        <g v-for="pane in panes" :key="pane.outline">
          <polygon :points="pane.outline" fill="#11263c" stroke="#bbbbca" stroke-width="4" transform="translate(2 14)"/>
          <polygon :points="pane.outline" fill="url(#glass-metal)" stroke="#f4d495" stroke-width="4"/>
        </g>
      </svg>
      <svg class="mirror-optics" viewBox="0 0 1920 640" preserveAspectRatio="none" focusable="false">
        <defs>
          <clipPath v-for="group in returns" :id="`mirror-aperture-${group.bank}`" :key="group.bank">
            <polygon v-for="pane in group.panes" :key="pane.outline" class="mirror-glass" :points="pane.outline" />
          </clipPath>
          <linearGradient id="mirror-trace" gradientUnits="userSpaceOnUse" x1="-100" x2="0" y1="0" y2="0">
            <stop stop-color="#ad5e8a" stop-opacity="0" />
            <stop offset=".18" stop-color="#e49183" stop-opacity=".14" />
            <stop offset=".43" stop-color="#fcad77" stop-opacity=".47" />
            <stop offset=".76" stop-color="#ffcf91" stop-opacity=".92" />
            <stop offset="1" stop-color="#fff2be" />
          </linearGradient>
          <linearGradient id="mirror-filament" gradientUnits="userSpaceOnUse" x1="-100" x2="0" y1="0" y2="0">
            <stop stop-color="#ffe0cb" stop-opacity="0" />
            <stop offset=".32" stop-color="#ffbea5" stop-opacity=".25" />
            <stop offset=".72" stop-color="#ffe0a3" stop-opacity=".84" />
            <stop offset="1" stop-color="#fffbea" />
          </linearGradient>
          <radialGradient id="mirror-glint">
            <stop stop-color="#fff8d2" />
            <stop offset=".10" stop-color="#ffdd92" stop-opacity=".98" />
            <stop offset=".29" stop-color="#ffa04e" stop-opacity=".67" />
            <stop offset=".58" stop-color="#ff7e42" stop-opacity=".28" />
            <stop offset="1" stop-color="#e76c66" stop-opacity="0" />
          </radialGradient>
          <g id="mirror-exposure">
            <path d="M -100,-7 C -72,-4 -34,-14 0,-3 L 1,2 C -42,11 -65,3 -100,-7 Z" fill="url(#mirror-trace)" opacity=".30" />
            <path d="M -100,-2 C -64,-7 -22,-5 0,-2 L 1,2 C -35,8 -63,2 -100,-2 Z" fill="url(#mirror-trace)" opacity=".67" />
            <g fill="none" stroke="url(#mirror-filament)" stroke-linecap="round">
              <path d="M -100,-4 C -72,-7 -61,0 -45,-3 S -27,-6 -17,-3 S -6,-2 0,0" stroke-width="1.55" />
              <path d="M -96,-8 C -70,-5 -56,-9 -40,-6 S -18,-5 -10,-2 S -3,-2 0,0" stroke-width="1.05" />
              <path d="M -91,2 C -69,-1 -56,5 -42,2 S -25,4 -15,2 S -6,2 0,0" stroke-width="1.85" />
              <path d="M -74,5 C -54,7 -24,6 0,.7" stroke-width=".9" />
            </g>
          </g>
          <g id="mirror-meteor-head">
            <ellipse rx="71" ry="42" fill="url(#mirror-glint)" opacity=".95" />
            <ellipse rx="29" ry="14" fill="url(#mirror-glint)" />
            <ellipse cx="-2" rx="37" ry="6.5" fill="url(#mirror-glint)" />
            <path d="M -24,-3 C -5,-5 13,-4.5 19,-.3 S 15,6 -4,4" fill="none" stroke="#ffd699" stroke-width="1.1" opacity=".78" />
            <path d="M -29,-1 Q -12,-4 -3,-4.3 C 3,-5.1 10,-3.3 11.5,-.6 Q 14,2 7,3.5 Q -3,5 -10,2 Z" fill="#ffde9b" />
            <ellipse cx=".7" cy="-.25" rx="9.1" ry="4.3" fill="#fffbed" />
            <path d="M -2,-8 L .9,-1.6 4.4,8 -0.9,1.8 Z" fill="#fff3cc" opacity=".47" />
          </g>
        </defs>
        <g ref="flight" class="mirror-flight" :style="rest">
          <g v-for="{ bank } in returns" :key="bank" :data-bank="bank"
            :clip-path="`url(#mirror-aperture-${bank})`" class="facet-return">
            <g class="meteor-pose" :style="{ transform: `var(--csa-${bank}-pose)` }">
              <g class="meteor-wake" :style="{ transform: `scaleX(var(--csa-${bank}-trail))` }">
                <use href="#mirror-exposure" />
              </g>
              <use class="meteor-head" href="#mirror-meteor-head" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  </div>
</template>

<style>
@property --csa-near-pose { syntax: '<transform-list>'; inherits: true; initial-value: translate(0px, 0px) rotate(0deg) scale(1); }
@property --csa-upper-pose { syntax: '<transform-list>'; inherits: true; initial-value: translate(0px, 0px) rotate(0deg) scale(1); }
@property --csa-far-pose { syntax: '<transform-list>'; inherits: true; initial-value: translate(0px, 0px) rotate(0deg) scale(1); }
@property --csa-near-trail { syntax: '<number>'; inherits: true; initial-value: 1; }
@property --csa-upper-trail { syntax: '<number>'; inherits: true; initial-value: 1; }
@property --csa-far-trail { syntax: '<number>'; inherits: true; initial-value: 1; }
</style>

<style scoped>
.mirror-scene { position: absolute; inset: 0; container-type: size; overflow: hidden; pointer-events: none; }
.mirror-plate {
  position: absolute; width: max(100cqw, 300cqh); aspect-ratio: 3; left: 55%; top: 51%;
  transform: translate(-55%, -51%); isolation: isolate;
}
.mirror-photo, .mirror-optics { position: absolute; inset: 0; width: 100%; height: 100%; }
.mirror-optics { mix-blend-mode: screen; }
.meteor-pose, .meteor-wake { transform-box: view-box; transform-origin: 0 0; }
.facet-return[data-bank='upper'] { opacity: .83; }
.facet-return[data-bank='far'] { opacity: .63; }
.mirror-photo { filter: saturate(.93); }
:root[data-theme='light'] .mirror-photo { filter: saturate(.88) contrast(1.02); }
@media (max-width:620px) {
  .mirror-plate {
    width: 155cqw; left: 85%; top: 23%; transform: translate(-85%, -34%);
    mask-image: linear-gradient(to bottom, transparent, #000 14%, #000 83%, transparent);
  }
}
</style>
