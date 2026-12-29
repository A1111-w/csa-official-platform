<script setup lang="ts">
import Surface from '@/art/Surface.vue'
</script>

<template>
  <!-- Keep the ridge crop, antenna silhouettes and signal lights registered
       to the same 1584 × 528 coordinates as the workspace observatory. -->
  <svg class="horizon-station" viewBox="0 0 1584 528" focusable="false" aria-hidden="true">
    <defs>
      <clipPath id="home-ridge">
        <path d="M0 478l102 -16 35 5 45 -3 36 3 34 -7 36 -14 41 0 53 -10 42 -12 39 -2
          22 -6 30 2 17 -6 31 10 18 -2 22 3 28 4 30 9 18 -4 19 7 20 -3 39 -11 28 -5 33 -14
          21 -2 20 -10 47 -9 17 -4 14 -8 8 -1 4 -4 29 -2 6 -3H1002V326l-4 -2v-12l5 -2
          v-7l-2 -2 3 -5C1005 253 1036 213 1082 212l11 -1 7 3 13 1Q1176 228 1175 298
          l3 3v8l-4 2v6l30 4 12 5 39 12 22 5 -4 17 22 2 15 -4 15 -13 15 -2 8 -5 24 -3
          3 -10 -7 -5c-19 4 3 -18 26 -32q15 -8 4 11l-4 9 -9 9 5 17 22 -1 16 2 11 5 24 -4
          3 -7q-23 1 8 -17 10 -4 -4 11l2 11 16 4 20 -6 25 -11 19 -2 19 -6 36 -18V528H0Z" />
      </clipPath>
      <linearGradient id="home-silhouette" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#40566b" />
        <stop offset="1" stop-color="#11263a" />
      </linearGradient>
      <linearGradient id="home-alpenglow" x1=".55" y1=".22" x2=".76" y2="1">
        <stop stop-color="#f6e0c5" stop-opacity=".7" />
        <stop offset=".47" stop-color="#e5cca5" stop-opacity=".4" />
        <stop offset="1" stop-color="#3b707d" stop-opacity=".35" />
      </linearGradient>
      <radialGradient id="home-signal">
        <stop stop-color="#fffbd3" />
        <stop offset=".22" stop-color="#ffbc72" stop-opacity=".86" />
        <stop offset="1" stop-color="#ff9451" stop-opacity="0" />
      </radialGradient>
    </defs>
    <g clip-path="url(#home-ridge)">
      <rect width="1584" height="528" fill="url(#home-silhouette)" />
      <foreignObject width="1584" height="528">
        <Surface class="ridge" name="member-sky/overview-1584" />
      </foreignObject>
      <path class="dawn" fill="url(#home-alpenglow)" d="M0 0H1584V528H0Z" />
    </g>
    <g fill="url(#home-signal)">
      <circle class="beacon" cx="1061" cy="288" r="14" />
      <circle class="beacon" cx="1095" cy="370" r="6" />
      <circle class="beacon" cx="1386" cy="332" r="5" />
    </g>
  </svg>
</template>

<style scoped>
.horizon-station {
  position: absolute;
  bottom: 0;
  right: -1%;
  width: min(113cqw, 231cqh);
  height: auto;
  pointer-events: none;
  mask-image: linear-gradient(90deg, transparent 6%, #000 55%);
}
.ridge { display: block; width: 100%; height: 100%; filter: brightness(calc(1 + var(--daylight) * .48)) saturate(calc(.94 - var(--daylight) * .35)); }
.dawn { opacity: calc(.71 * var(--daylight)); mix-blend-mode: screen; }
.beacon { animation: signal 6.4s ease-in-out infinite; animation-play-state: var(--lamp-motion, running); }
.beacon:nth-child(2) { animation-delay: -2s; }
.beacon:nth-child(3) { animation-delay: -1s; }
@keyframes signal { 0%, 25%, 65%, 100% { opacity: .2; } 46% { opacity: 1; } }
@media (max-width: 1100px) {
  .horizon-station { width: min(122cqw, 231cqh); right: -5%; }
}
@media (max-width: 720px) {
  .horizon-station {
    width: min(150cqw, 93cqh);
    bottom: 50%;
    right: -5%;
    mask-image: linear-gradient(to bottom, #000 68%, transparent);
  }
}
@media (prefers-reduced-motion: reduce) {
  .beacon { animation: none; }
}
</style>
