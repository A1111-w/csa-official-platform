<script setup lang="ts">
defineProps<{item:number}>()
</script>
<template>
  <svg class="relic" viewBox="0 0 72 72" aria-hidden="true" stroke-linejoin="round">
    <g v-if="item===3">
      <path d="M7 33Q9 15 20 14H53Q65 17 66 33V56L50 63 8 56Z" fill="#bd481c" stroke="#ffc556" stroke-width="3"/>
      <path d="M8 32L49 36 66 32 64 52 49 60 9 54Z" fill="#842312"/>
      <path d="M12 33L50 36 63 31M50 36V61M16 17L16 55M41 16L42 59" fill="none" stroke="#ffc457" stroke-width="4"/>
      <path d="M14 23L52 24 59 20" stroke="#ffee86" stroke-width="2"/>
      <rect x="25" y="31" width="10" height="12" fill="#ffe164" stroke="#57221e"/>
      <path d="M29 6L32 16 41 17 32 21 29 28 27 20 18 17 27 14Z" fill="#fff3a4"/>
    </g>
    <g v-else>
      <rect width="72" height="72" rx="9" :fill="['#0a5751','#154476','#542575'][item]"/>
      <circle cx="36" cy="36" r="27" stroke="#efd797" stroke-width="1" fill="#08163088"/>
      <g v-if="item===0" fill="#63e7b5">
        <path d="M12 19H26L36 35 46 19H60L36 59Z"/>
        <path d="M26 19H33L36 24 39 19H46L36 36Z" fill="#fff0af"/>
      </g>
      <g v-else-if="item===2" stroke="#ffcf8b" stroke-width="2">
        <rect x="17" y="22" width="38" height="30" fill="#70317b"/>
        <ellipse v-for="n in 4" :key="n" cx="36" :cy="13+n*10" rx="19" ry="6" :fill="n===1?'#ec9bd4':'none'"/>
      </g>
      <g v-else transform="rotate(-24 36 36)">
        <path d="M20 14H51V57H20Z" fill="#f1ae51" stroke="#693f37" stroke-width="2"/>
        <path d="M23 16H48V54H23Z" fill="#ffefae"/>
        <path d="M17 13H54M17 57H54" stroke="#f58932" stroke-width="6"/>
        <path d="M26 25H42M26 32H45M26 39H36" stroke="#90502e" stroke-width="2.3"/>
        <path d="M38 42H46V50H38Z" fill="#b63c1e"/>
      </g>
      <path d="M50 5L53 14 63 17 53 19 50 29 47 19 38 17 47 14Z" fill="#fffbd2"/>
    </g>
  </svg>
</template>
<style scoped>
svg.relic { display:block; width:100%; height:100%; stroke:none; }
</style>
