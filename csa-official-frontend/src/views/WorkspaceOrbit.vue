<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { dashboardMenu } from '@/config/menu'

const route = useRoute()
const index = computed(() => Math.max(0, dashboardMenu.findIndex(item => item.href === route.path)))
const stars = computed(() => Array.from({ length: 36 }, (_, i) => ({
  x: (i * 173 + index.value * 26) % 505,
  y: (i * i * 13 + index.value * 23 + 8) % 103,
  radius: i % 5 === 0 ? 1.7 : .9,
})))
</script>
<template>
  <svg class="admin-orbit" aria-hidden="true" viewBox="0 0 510 112" fill="none" stroke="currentColor" stroke-width=".85">
    <g opacity=".28">
      <circle v-for="star in stars" :key="star.x" :cx="star.x" :cy="star.y" :r="star.radius" fill="currentColor" stroke="none"/>
      <path d="M0 108Q217 9 510 35M0 76Q247 97 510 2" stroke-dasharray="2 6"/>
      <path d="M0 102 Q240 1 510 23 M50 93 Q262 106 510 7"/>
    </g>
    <g :transform="'translate(' + (282 + index % 3 * 22) + ' 54) rotate(' + (-23 + index % 4 * 5) + ')'">
      <circle r="46" opacity=".34" stroke-dasharray="2 4"/>
      <circle r="36" opacity=".32"/>
      <circle r="30" stroke="none" fill="currentColor" opacity=".085"/>
      <path d="M-21 -22A30 30 0 0 1 30 0M19 23A30 30 0 0 1 -30 0" stroke-width="1.5" opacity=".6"/>
      <ellipse rx="96" ry="15" opacity=".55"/><ellipse rx="124" ry="19" opacity=".3" />
      <g class="orbit-needle"><circle cx="46" r="3" fill="var(--gold)" stroke="none"/></g>
      <path d="M-95 -28v14m-7-7h14M77 19v10m-5-5h10" stroke="var(--gold)"/>
    </g>
  </svg>
</template>
