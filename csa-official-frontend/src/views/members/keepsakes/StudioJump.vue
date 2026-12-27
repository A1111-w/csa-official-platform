<script setup lang="ts">
import type { EditorialSlug } from '../collection'
import { catalogue } from './catalogue'
defineProps<{slug:EditorialSlug}>()
</script>
<template>
  <button class="side-trip" type="button" aria-controls="after-hours" :title="catalogue[slug].title" :aria-label="'去玩'+catalogue[slug].title">
    <svg width="23" height="23" viewBox="0 0 48 48" aria-hidden="true">
      <path :d="catalogue[slug].path" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    <span>{{catalogue[slug].title}} ↓</span>
  </button>
</template>
