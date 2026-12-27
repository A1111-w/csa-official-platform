<script setup lang="ts">
import type { EditorialSlug } from './collection'

defineProps<{ slug: EditorialSlug }>()

const strokes: Record<EditorialSlug, string> = {
  'wang-yuwei': 'M4 20 9 15M5 11l8 8M8 14 18 4l3-1-1 4-10 10M3 18l3 3',
  'lin-zhiyuan': 'M12 20v-5C12 9 5 12 5 5m14 0c0 7-7 4-7 10M2 7l3-3 3 3m8 0 3-3 3 3',
  'chen-yingxue': 'M8 2.5h8q2 0 2 2v15q0 2-2 2H8q-2 0-2-2v-15q0-2 2-2ZM10 5h4M11 18.6h2',
  'zhou-baichuan': 'M3 20 10 6l7 14H3Zm12-12 3-4 4 8m-9 2-3 1-3-1',
  'xu-peining': 'M2 12h5l3-8 4 16 3-8h5',
  'he-yishan': 'm4 8 1 13 14-1-1-13L4 8Zm4-4 13-1 .5 11M8 12l6-.4M8 16l4-.3',
  'luo-yuhang': 'M5 3h10l4 4v14H5V3Zm9 0v5h5m-11 4h7m-7 4h5',
  'gu-mingche': 'M4 16a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5ZM7 18.5h10a3.5 3.5 0 0 0 0-7H8A3.5 3.5 0 0 1 8 4.5h8M13 2l3 2.5L13 7',
  'shen-jiahe': 'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM6 9h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M8 15h8',
  'tang-yuqing': 'M5 3h14M5 21h14M7 3v3c0 3 5 4 5 6s-5 3-5 6v3m10 0v-3c0-3-5-4-5-6s5-3 5-6V3M9 17h6',
  'jiang-shuning': 'M3 4h8v8H3zM15 12l3-8 4 8zM12 18a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm3 0h6m-3-3v6',
  'cheng-siyuan': 'M3 7h18M3 17h18M7 4v6m9 4v6M13 4l3 3-3 3m-2 4-3 3 3 3',
}
</script>

<template>
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">
    <path :d="strokes[slug]" />
  </svg>
</template>
