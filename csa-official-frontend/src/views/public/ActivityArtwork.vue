<script setup lang="ts">
import ActivityCover from './ActivityCover.vue'
import type { ActivityItem } from '@/services/competition'
import WorkspaceIcon from '@/views/WorkspaceIcon.vue'

defineProps<{ item: Pick<ActivityItem, 'coverImg' | 'problems'>; eager?: boolean; carousel?: boolean }>()
</script>

<template>
  <figure v-if="item.problems?.length" class="activity-artwork problem-artwork" aria-label="活动题单">
    <figcaption><span><WorkspaceIcon name="resources" />训练题单</span><small>{{ item.problems.length }} 题</small></figcaption>
    <ol>
      <li v-for="problem in item.problems" :key="problem.number">
        <span>{{ problem.number }}</span><strong>{{ problem.title }}</strong>
        <small :data-difficulty="problem.difficulty">{{ problem.difficulty }}</small>
      </li>
    </ol>
  </figure>
  <figure v-else class="activity-artwork">
    <ActivityCover :src="item.coverImg" :eager="eager" :carousel="carousel" />
  </figure>
</template>

<style scoped>
.activity-artwork { margin: 0; min-width: 0; height: 100%; min-height: 12rem; overflow: hidden; background: #142938; }
.activity-artwork :deep(:is(img,canvas)) { width: 100%; height: 100%; min-height: inherit; object-fit: cover; display: block; }
.problem-artwork { display: grid; align-content: center; gap: .75rem; padding: clamp(.9rem, 2.7vw, 1.65rem); color: #eaf3f2; background: radial-gradient(ellipse at 95% 0%, #234e56, transparent 70%), #102431; }
.problem-artwork figcaption, .problem-artwork figcaption > span { display: flex; justify-content: space-between; align-items: center; gap: .5rem; }
.problem-artwork figcaption { font-size: .94rem; font-weight: 700; }
.problem-artwork figcaption > small { color: #c4d8da; font-weight: 500; }
.problem-artwork figcaption svg { width: 1rem; height: 1rem; color: #a7e5da; }
.problem-artwork ol { display: grid; gap: .35rem; list-style: none; margin: 0; padding: 0; }
.problem-artwork li { display: grid; grid-template-columns: 2.45rem minmax(0, 1fr) auto; gap: .5rem; align-items: center; border: 1px solid #a1d2d22f; border-radius: .46rem; background: #0b1c27aa; padding: .5rem .55rem; font-size: .83rem; }
.problem-artwork li > span { color: #b0c5cb; font-variant-numeric: tabular-nums; }
.problem-artwork strong { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.problem-artwork li small { padding: .1rem .35rem; color: #a7e5da; background: #174346; border-radius: .25rem; }
.problem-artwork li small[data-difficulty="中等"] { color: #ffe4ab; background: #584027; }
</style>
