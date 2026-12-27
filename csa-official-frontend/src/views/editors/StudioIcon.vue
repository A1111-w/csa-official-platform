<script setup lang="ts">
const paths = {
  document: 'M6 3h8l5 5v13H5V3h1m8 0v6h5M9 13h6m-6 4h4',
  link: 'M10 13a5 5 0 0 0 7.3.3l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7M14 11a5 5 0 0 0-7.3-.3l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7',
  save: 'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v6h7V3M7 21v-7h10v7',
  send: 'm21 3-7.5 18-3.4-7.1L3 10.5 21 3ZM10.1 13.9 21 3',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  edit: 'm15.6 5.4 3 3M4 20l4.6-1 11.8-11.8a2 2 0 0 0 0-2.8l-.8-.8a2 2 0 0 0-2.8 0L5 15.4 4 20ZM13 20h8',
  git: 'M6 3v12m12-7a8 8 0 0 1-8 8H8m0 2a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM20.5 5.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  plus: 'M5 12h14M12 5v14',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  notes: 'M5 5h15v16H5zM8 2h9m-8 8h7m-7 4h7m-7 4h4',
  person: 'M4 21v-3a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v3M16 6.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  code: 'm7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  trophy: 'M7 3h10v5a5 5 0 1 1-10 0V3Zm0 2H3a6 6 0 0 0 6 6m8-6h4a6 6 0 0 1-6 6m-3 2v5m-4 3h8m-6-3h4',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.6M3 12h.6M3 18h.6',
  number: 'M10 6h11M10 12h11M10 18h11M3 5l2-1v5m-2 0h4m-4 6a2 2 0 1 1 3.4 1.4L3 20h4',
  refresh: 'M4 10a8 8 0 0 1 13.8-3.8L20 8m0-5v5h-5m5 6a8 8 0 0 1-13.8 3.8L4 16m0 5v-5h5',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  check: 'M20 6 9 17l-5-5',
  spark: 'M10 4Q11 11 18 12 11 13 10 20 9 13 2 12 9 11 10 4ZM19 2v5m-2.5-2.5h5M19 16v5m-2.5-2.5h5',
  external: 'M6 18 18 6M8 6h10v10',
  upload: 'M6 17a5 5 0 0 1-.8-9.8A7 7 0 0 1 18.5 8 4.5 4.5 0 0 1 19 17m-7 4V10m-4 4 4-4 4 4',
  image: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm-2 13 5-5 4 4 4-4 5 5M16 8a1.3 1.3 0 1 1-2.6 0A1.3 1.3 0 0 1 16 8Z',
  screen: 'M4 4h16a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 17H4a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4 4Zm8 13v4m-4 0h8',
  phone: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm3 17h2',
  shelf: 'M3 6h18v14H3zM7 3h10M7 11h10m-10 4h7',
  alert: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-9-4v5m0 3v.2',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7',
}
defineProps<{ name: keyof typeof paths }>()
</script>

<template>
  <svg class="studio-icon" viewBox="0 0 24 24" width="18" height="18" fill="none"
    stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true" focusable="false"><path :d="paths[name]"/></svg>
</template>
