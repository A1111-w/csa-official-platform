<script setup lang="ts">
import DeskMark from './DeskMark.vue'
import StudioHelp from '../editors/StudioHelp.vue'

defineProps<{ title?: string; lead: string; accent: string; intro?: string }>()
</script>

<template>
  <header class="folio-heading">
    <div class="folio-identity">
      <div class="folio-title">
        <slot name="title"><h1>{{ title }}</h1></slot>
        <DeskMark :lead="lead" :accent="accent" />
      </div>
      <slot name="intro"><p v-if="intro" class="muted">{{ intro }}</p></slot>
    </div>
    <div class="folio-actions">
      <StudioHelp/>
      <slot/>
    </div>
  </header>
</template>
