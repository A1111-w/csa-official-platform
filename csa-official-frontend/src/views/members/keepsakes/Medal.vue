<script setup lang="ts">
import type { EditorialSlug } from '../collection'
import { catalogue } from './catalogue'
defineProps<{slug:EditorialSlug}>()
</script>
<template>
  <svg class="seal-art" viewBox="0 0 64 64" fill="none" stroke="currentColor" aria-hidden="true">
    <circle cx="32" cy="32" r="30" stroke-width="1.8"/>
    <circle cx="32" cy="32" r="26.5" stroke-dasharray="1.2 2.6" stroke-width="2.2"/>
    <path :d="catalogue[slug].path" transform="translate(8 8)" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.15"/>
  </svg>
</template>
