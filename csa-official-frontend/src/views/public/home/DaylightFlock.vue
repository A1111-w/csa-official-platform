<script setup lang="ts">
import { computed, shallowRef } from 'vue'

// The hero supplies its existing scene time, including pause, tab visibility and reduced motion.
const sky = shallowRef<HTMLElement | null>(null)
const seconds = shallowRef(0)
let flutter = -10
let contact = 0
defineExpose({
  paint(time: number) { seconds.value = time },
  startle(x: number, y: number) {
    const bounds = sky.value?.getBoundingClientRect()
    if (!bounds?.width || x < bounds.left - 40 || y > bounds.bottom + 72) return
    flutter = seconds.value
    contact = (x - bounds.left) / bounds.width
  },
})

const flock = [
  { behind: 0, height: 0, size: 1.06, seed: .4 },
  { behind: .068, height: -.080, size: .77, seed: 2.2 },
  { behind: .135, height: .074, size: .94, seed: 4.6 },
  { behind: .196, height: -.143, size: .65, seed: 1.1 },
  { behind: .264, height: .121, size: .78, seed: 3.5 },
]
const poses = computed(() => {
  const t = seconds.value
  const leg = ((t + 11.2) % 26) / 26
  return flock.map(({ behind, height, size, seed }) => {
    // The leading bird banks into a shared thermal. The others trail the turn,
    // then briefly fan out and rejoin the formation around a tap.
    const travel = leg - behind * .62
    const x = -.09 + 1.49 * leg - behind + .012 * Math.sin(t * .5 + seed)
    const elapsed = Math.max(0, t - flutter - behind * .76)
    const lift = elapsed * 6 * Math.exp(-elapsed * 2.25) * Math.exp(-Math.abs(contact - x) * 1.9)
    const y = .48 + height - .108 * Math.sin(travel * 4.1) + .035 * Math.sin(t * .55 + seed)
      - lift * (.098 + .055 * Math.sin(seed))
    const bank = -5 - 7 * Math.cos(travel * 5.2) + 6 * Math.sin(t * .48 + seed) - lift * 14
    // Shoulders lead the softer wing tips by a fraction of a beat.
    const cadence = t * (10.8 + seed * .36) + seed + lift
    const effort = Math.max(.13, Math.min(1, .28 + .95 * Math.sin(t * .83 + seed) + lift))
    const elbow = effort * Math.sin(cadence)
    const tip = effort * Math.sin(cadence - .64)
    const near = -4.7 - 7 * tip
    const far = -4.2 - 5.8 * tip
    const joint = -3.4 - 2.65 * elbow
    const wings = `M-1 1 Q-4 ${joint} -8 ${joint - 1} L-15 ${near}
      Q-10 ${near + 2.2} -7 ${joint + 2} L-3 1.8 Q0 3 2 1
      Q6 ${joint + 1.2} 14 ${far} Q10 ${far - 1} 7 ${joint - 1.3} Q3 ${joint - .7} -1 1Z`
    return {
      wings, opacity: .33 + size * .48,
      transform: `translate(${(x * 100).toFixed(2)}cqw,${(y * 100).toFixed(2)}cqh) rotate(${bank.toFixed(1)}deg) scale(${size})`,
    }
  })
})
</script>

<template>
  <div ref="sky" class="day-flock" aria-hidden="true">
    <svg v-for="(pose, i) in poses" :key="i" class="day-bird" viewBox="-16 -13 32 26" focusable="false"
      :style="{ transform: pose.transform, opacity: pose.opacity }">
      <path :d="pose.wings" />
      <path d="M-7 3.8 -4.5 1.3 -6.7 .8 -2.3 .45 Q.3 .5 2.4 -1.35 Q4.15 -3 5.25 -1.15 L7.3 -.85 5.1 .0 Q3.9 1.7 1.1 2 L-2.1 2.2Z" />
    </svg>
  </div>
</template>

<style scoped>
.day-flock {
  display: none; position: absolute; inset: 8% 0 50% 43%; overflow: hidden; container-type: size; pointer-events: none;
  mask-image: linear-gradient(90deg, transparent, #000 12%);
  opacity: clamp(0, calc((var(--daylight, 1) - .25) * 1.5), 1);
}
:root[data-theme='light'] .day-flock { display: block; }
.day-bird { position: absolute; top: 0; left: 0; width: clamp(24px, 2.55vw, 40px); height: auto; fill: #31535d; }
@media (max-width: 720px) {
  .day-flock { inset: 8% 0 58%; mask-image: none; }
}
</style>
