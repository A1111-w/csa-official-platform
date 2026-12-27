<script setup lang="ts">
import { pointerPreferences } from '@/lib/pointer-preferences'
</script>

<template>
  <fieldset class="pointer-options">
    <legend class="sr-only">鼠标动效</legend>
    <label><span>鼠标跟随</span><input v-model="pointerPreferences.follow" type="checkbox" /></label>
    <label><span>点击特效</span><input v-model="pointerPreferences.burst" type="checkbox" /></label>
    <p class="pointer-reduced">系统已开启减少动态效果。</p>
  </fieldset>
</template>

<style scoped>
.pointer-options { display: grid; gap: .65rem; min-width: 0; margin: 0; padding: 0; border: 0; }
.pointer-options label { display: flex; align-items: center; justify-content: space-between; gap: 1rem; color: inherit; cursor: pointer; font-size: .85rem; }
.pointer-options input { width: 1rem; height: 1rem; margin: 0; accent-color: var(--accent); cursor: pointer; }
.pointer-options input:focus-visible { outline: 2px solid var(--metal); outline-offset: 3px; }
.pointer-reduced { display: none; margin: 0; color: var(--muted); font-size: .72rem; }
@media (prefers-reduced-motion: reduce) { .pointer-reduced { display: block; } }
</style>
