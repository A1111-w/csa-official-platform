<script setup lang="ts">
import Icon from '../editors/StudioIcon.vue'
import type { Starter } from './starters'

defineProps<{
  heading: string
  intro: string
  rows: Starter[]
  action?: string
  locked?: boolean
}>()
const emit = defineEmits<{ pick: [index: number] }>()
</script>

<template>
  <section class="starter-shelf" :aria-label="heading">
    <div class="starter-lead">
      <h2>{{ heading }}</h2>
      <p>{{ intro }}</p>
    </div>
    <div class="starter-items">
      <section v-for="(row, i) in rows" :key="row.title" class="starter-item">
        <div class="starter-top"><span><Icon :name="row.icon" /></span><small>{{ row.label }}</small></div>
        <h3>{{ row.title }}</h3>
        <p>{{ row.summary }}</p>
        <button v-if="action" class="secondary" type="button" :aria-label="action + '，' + row.title"
          :disabled="locked" @click="emit('pick', i)">{{ action }}<Icon name="external"/></button>
      </section>
    </div>
  </section>
</template>
