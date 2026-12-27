<script setup lang="ts">
import { computed } from 'vue'
interface Guide {
  category: string
  title: string
  steps: string[]
  outcome: string
  href: string
  source: string
}
const props = defineProps<{ guides: Guide[]; open?: boolean }>()
const selection = defineModel<number>({ required: true })
const current = computed(() => props.guides[selection.value] || props.guides[0])
</script>

<template>
    <details v-if="current" class="public-guide" :open="open"><summary>公开学习指南</summary>
      <section class="public-shelves" aria-labelledby="shelf-title">
      <div><h2 id="shelf-title">选一个入门练习</h2><p>用开放文档独立完成一项小任务。</p><div class="shelf-picker" role="group" aria-label="资料方向">
        <button v-for="(guide, i) in guides" :key="guide.category" class="secondary" :aria-pressed="selection === i" @click="selection = i">{{ guide.category }}</button>
      </div></div>
      <article class="shelf-guide" aria-live="polite"><h3>{{ current.title }}</h3>
        <ol><li v-for="step in current.steps" :key="step">{{ step }}</li></ol>
        <p><strong>完成标志</strong> {{ current.outcome }}</p>
        <a :href="current.href" target="_blank" rel="noopener noreferrer">{{ current.source }} ↗</a>
      </article>
      </section>
    </details>
</template>

<style scoped>
.public-guide > summary { cursor: pointer; color: var(--accent); font-weight: 650; padding-block: .55rem; }
.public-shelves { display: grid; grid-template-columns: minmax(0,.8fr) minmax(0,1.2fr); gap: 1.4rem 3rem; padding-block: 1.2rem; border-top: 1px solid var(--border); }
.shelf-picker { display: flex; gap: .5rem; flex-wrap: wrap; margin-top: 1rem; }
.shelf-picker button[aria-pressed=true] { border-color: var(--accent); color: var(--accent); }
.shelf-guide { padding: 1.3rem; border-left: 3px solid var(--accent); background: var(--surface); align-self: start; }
.shelf-guide p { margin-top: .35rem; }
.shelf-guide ol { color: var(--muted); padding-left: 1.4em; display: grid; gap: .55rem; }
.shelf-guide p strong { color: var(--text); font-size: .85rem; }
.shelf-guide a { display: inline-block; margin-top: .7rem; }
@media(max-width: 660px) { .public-shelves { grid-template-columns: 1fr; } }
</style>
