<script setup lang="ts">
import Surface from '@/art/Surface.vue'
import { computed, ref } from 'vue'
import { colorMode, skyMinute } from '@/lib/appearance'
import { homeSkyPaused } from '@/lib/pointer-preferences'
import { solarTheme } from './home/solar-theme'
import { useVisible } from './home/use-visible'

const backdrop = ref<HTMLElement | null>(null)
const visible = useVisible(backdrop)
const skyTint = computed(() => solarTheme(skyMinute.value).style['--sky-color'])
</script>

<template>
  <div ref="backdrop" class="public-space" :class="{ still: !visible || homeSkyPaused }" aria-hidden="true" :style="{ '--atlas-sky-tint': skyTint }">
    <div class="public-space-viewport">
      <Surface
        lazy
        class="galactic-ribbon"
        :name="colorMode === 'light' ? 'scenes/day-alpine-observatory' : 'brand/csa-observatory-sky'"
        :data-scene="colorMode === 'light' ? 'ring-horizon-dawn' : 'observatory-sky'"
      />
      <div class="atlas-stars"></div>
    </div>
  </div>
</template>

<style scoped>
.public-space {
  --ribbon-opacity: .38;
  --star: #e1f3ff;
  --star-warm: #f8c69a;
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: clip;
  pointer-events: none;
  background: var(--bg);
  mask-image: linear-gradient(to bottom, transparent, #000 clamp(7rem, 15vh, 12rem), #000 calc(100% - 5rem), transparent);
}
.public-space-viewport {
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100lvh;
  overflow: hidden;
  background: radial-gradient(ellipse at 80% 78%, #17415a66, transparent 65%);
}
.galactic-ribbon, .atlas-stars { position: absolute; pointer-events: none; }
.public-space-viewport::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 78% 47%, var(--atlas-sky-tint), transparent 73%);
  opacity: .14;
}
.galactic-ribbon {
  inset: -3%;
  width: 106%;
  height: 106%;
  object-fit: cover;
  object-position: var(--landscape-position, 65% 38%);
  opacity: var(--ribbon-opacity);
  mask-image: linear-gradient(to bottom, transparent, #000 15%, #000 81%, transparent);
}
.atlas-stars {
  inset: -1rem;
  opacity: .7;
  background:
    radial-gradient(circle at 7% 27%, var(--star) 0 1px, transparent 2px),
    radial-gradient(circle at 17% 65%, var(--star-warm) 0 1.2px, transparent 2px),
    radial-gradient(circle at 39% 38%, var(--star) 0 .9px, transparent 1.8px),
    radial-gradient(circle at 61% 79%, var(--star-warm) 0 1.3px, transparent 2px),
    radial-gradient(circle at 77% 16%, var(--star) 0 1.1px, transparent 2px),
    radial-gradient(circle at 94% 57%, var(--star) 0 1.3px, transparent 2.2px);
}
:root[data-theme='light'] .public-space {
  --ribbon-opacity: .79;
  --landscape-position: 61% 59%;
  --star: #698d97;
  --star-warm: #a07a50;
}
:root[data-theme='light'] .public-space-viewport {
  background: linear-gradient(160deg, #e8f3f4 10%, #f9f5eb 62%, #d4e9e8 92%);
}
:root[data-theme='light'] .public-space-viewport::after { opacity: .09; }
@media (max-width: 680px) {
  .galactic-ribbon { object-position: var(--landscape-position, 73% 48%); }
  :root[data-theme='light'] .public-space { --landscape-position: 68% 55%; }
}
@media (prefers-reduced-motion: no-preference) {
  .galactic-ribbon { animation: galactic-drift 46s ease-in-out infinite alternate; }
  .atlas-stars { animation: atlas-scintillation 8s ease-in-out infinite alternate; }
  .still :is(.galactic-ribbon, .atlas-stars) { animation-play-state: paused; }
}
@keyframes galactic-drift {
  from { transform: translate(-.65%, -.5%) scale(1.01); }
  to { transform: translate(1.1%, .6%) scale(1.045); }
}
@keyframes atlas-scintillation {
  from { opacity: .27; transform: translateY(3px); }
  to { opacity: .85; transform: translateY(-3px); }
}
</style>
