<script setup lang="ts">
import type { WorkspaceIconName } from '@/config/menu'

type IconName = WorkspaceIconName | 'search' | 'next' | 'home' | 'apps'
defineProps<{ name: IconName }>()
const paths: Record<IconName, string> = {
  home: 'M3.5 10 12 3l8.5 7v9a2 2 0 0 1-2 2H15v-7H9v7H5.5a2 2 0 0 1-2-2z',
  apps: 'M5 3h3q2 0 2 2v3q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Zm11 0h3q2 0 2 2v3q0 2-2 2h-3q-2 0-2-2V5q0-2 2-2ZM5 14h3q2 0 2 2v3q0 2-2 2H5q-2 0-2-2v-3q0-2 2-2Zm11 0h3q2 0 2 2v3q0 2-2 2h-3q-2 0-2-2v-3q0-2 2-2Z',
  overview: 'M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z',
  profile: 'M20 21v-2a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  resources: 'M3 5c4-1.2 6-.7 9 1.2 3-1.9 5-2.4 9-1.2v14c-4-1.1-6-.7-9 1.3-3-2-5-2.4-9-1.3Z M12 6.2v14',
  ai: 'M8 3h8 M10 3v6l-6 9a2 2 0 0 0 1.7 3h12.6a2 2 0 0 0 1.7-3l-6-9V3 M7.8 15h8.4',
  resume: 'M6 2.8h8L19 8v13H6z M14 3v5h5 M9 12h7 M9 16h5',
  reviews: 'M14 20H5V4h13v6 M8 8h7 M8 12h3 M13 16l3 3 5-6',
  competitions: 'M7 3h10v5a5 5 0 0 1-10 0z M7 5H3v2a4 4 0 0 0 5 4 M17 5h4v2a4 4 0 0 1-5 4 M12 13v6 M8 21h8 M10 19h4',
  vote: 'M3 14l3-4h2 M17 10h1l3 4v6H3v-6h18 M9 7l5-5 4 4-5 5z',
  departments: 'M9 3h6v5H9z M12 8v4 M5 16v-4h14v4 M2 16h6v5H2z M16 16h6v5h-6z',
  audit: 'M11 3 4 6v5c0 4 2.4 7.2 7 9.4 1-.5 2-1.1 2.8-1.7 M11 3l7 3v3 M18.5 14a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z M18 17l3 4',
  contributions: 'M3 19h18 M5 16v-4 M11 16V9 M17 16V6 M4 8l6-4 4 1 5-3',
  export: 'M12 3v12 M7.5 10.5 12 15l4.5-4.5 M4 15v5h16v-5',
  carousels: 'M3 6h18v13H3z M7 3h10 M3 16l5-5 4 4 3-3 6 5 M15 9h.01',
  settings: 'M3 6h8m4 0h6 M3 12h2m4 0h12 M3 18h11m4 0h3 M15 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z M9 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z M18 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  search: 'M16.5 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z M15 15l5.5 5.5',
  next: 'm9 5 7 7-7 7',
}
</script>
<template>
  <svg class="workspace-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path :d="paths[name]" /></svg>
</template>
