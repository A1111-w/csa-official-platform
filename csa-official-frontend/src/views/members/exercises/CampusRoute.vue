<script setup lang="ts">
import { ref } from 'vue'
const rain = ref(false)
</script>

<template>
  <h2>从宿舍走去教学楼</h2>
  <p>在这张示意图上，晴天比总路程，雨天比露天路程。</p>
  <div class="options" role="group" aria-label="校园天气">
    <button type="button" :aria-pressed="!rain" @click="rain=false">晴天</button>
    <button type="button" :aria-pressed="rain" @click="rain=true">下雨了</button>
  </div>
  <svg class="map" viewBox="0 0 360 156" aria-hidden="true">
    <defs>
      <pattern id="blocks" width="28" height="28" patternUnits="userSpaceOnUse">
        <path d="M0 28V0H28" fill="none" stroke="#98ccb7" stroke-opacity=".21"/>
      </pattern>
    </defs>
    <rect width="360" height="156" fill="url(#blocks)"/>
    <path d="M142 105Q128 86 151 65T209 61Q235 95 205 113T142 105" fill="#27606b"/>
    <path d="M160 86h27m-16 9h21" fill="none" stroke="#5798a0" stroke-linecap="round" />
    <g fill="none" stroke="#91b6ad" stroke-width="3" stroke-dasharray="4 7" stroke-linecap="round">
      <path class="road" :class="{ lit:!rain }" d="M51 87Q109 8 180 41T309 87"/>
      <path class="road" :class="{ lit:rain }" d="M51 87L89 119H278L309 87"/>
    </g>
    <g fill="#fff0ba" stroke="#122f35" stroke-width="2.5">
      <circle cx="51" cy="87" r="6"/><circle cx="309" cy="87" r="6"/>
      <rect x="172" y="111" width="16" height="16" rx="3"/>
    </g>
    <g fill="white" font-size="15" text-anchor="middle" font-weight="600">
      <text x="180" y="22">广场 · 240 米</text>
      <text x="180" y="146">图书馆连廊 · 320 米</text>
      <text x="36" y="72">宿舍</text><text x="316" y="72">教学楼</text>
    </g>
  </svg>
  <p class="result" role="status" aria-atomic="true">
    <strong>{{ rain ? '走连廊，淋雨 40 米。' : '穿广场，全程 240 米。' }}</strong>
    {{ rain ? '比走广场多绕 80 米，换来少淋 200 米的雨。' : '走连廊要 320 米。太阳出来了，省下 80 米，穿过广场吧。' }}
  </p>
</template>

<style scoped>
.map { display:block; width:100%; background:#133f3c; border-radius:.75rem; }
.lit { stroke:#ffce6a; stroke-width:5; stroke-dasharray:none; }
</style>
