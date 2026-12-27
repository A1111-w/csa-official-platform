<script setup lang="ts">
import type { EditorialSlug } from '../collection'
defineProps<{ slug: Exclude<EditorialSlug,'wang-yuwei'> }>()
</script>

<template>
  <svg class="scene-badge" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <defs>
      <linearGradient id="tag-gilt" x2=".5" y2="1"><stop stop-color="#fff8bc"/><stop offset=".56" stop-color="#ffbc53"/><stop offset="1" stop-color="#bd662d"/></linearGradient>
      <linearGradient id="tag-blue" x2="1" y2="1"><stop stop-color="#8ceafa"/><stop offset=".65" stop-color="#3268d3"/><stop offset="1" stop-color="#25428c"/></linearGradient>
    </defs>
    <g v-if="slug==='lin-zhiyuan'" stroke="#ffca62" stroke-width="1.6">
      <path d="M22 16Q32-3 42 16M32 48v11m-4-6v5m8-5v5"/>
      <rect x="12" y="14" width="40" height="34" rx="15" fill="#d93818"/>
      <ellipse cx="32" cy="31" rx="13" ry="17" fill="#ff6820"/><ellipse cx="32" cy="31" rx="7" ry="17" fill="url(#tag-gilt)"/>
      <path d="M21 14h22m-22 34h22" stroke-width="5"/><path d="M16 26q16-7 32 0m-32 10q16 7 32 0" opacity=".5"/>
    </g>
    <g v-else-if="slug==='chen-yingxue'" transform="rotate(12 32 32)" stroke="white" stroke-width="3">
      <path fill="#fc88bf" d="M32 14C37 0 57 9 51 22C66 26 59 46 47 42C49 57 28 63 26 49C11 59 2 40 15 34C1 24 17 9 26 19Z"/>
      <circle cx="32" cy="32" r="11" fill="#ffda55" stroke="#fdf8ec" stroke-width="2"/>
      <path d="M28 30h.2m7.7 0h.2m-6 5q2 3 4 0" stroke="#57223d" stroke-width="2"/>
    </g>
    <g v-else-if="slug==='zhou-baichuan'" stroke="#732e1c" stroke-width="2">
      <path d="M26 15v-4q6-7 12 0v4M13 28l-5 7 2 15 7 1m34-23 5 7-2 15-7 1" fill="#ffc26c"/>
      <rect x="14" y="13" width="36" height="43" rx="10" fill="#df501c"/>
      <path d="M14 28V19q0-6 7-6h22q7 0 7 6v9l-18 4Z" fill="#ff9254"/>
      <path d="M22 17v19m20-19v19" stroke="#5a3d35" stroke-width="4"/>
      <rect x="20" y="38" width="24" height="13" rx="3" fill="#ffb967"/><path d="m26 47 4-5 3 3 3-2 3 4" stroke="white"/>
    </g>
    <g v-else-if="slug==='xu-peining'" transform="rotate(-7 32 32)" stroke="#47311d" stroke-width="1.6">
      <path d="m42 20 9-16M19 19v-5q0-3 4-3h16q4 0 4 3v5" stroke="#ebb275" stroke-width="3"/>
      <rect x="6" y="18" width="52" height="34" rx="6" fill="url(#tag-gilt)"/>
      <rect x="10" y="22" width="44" height="11" rx="2" fill="#133836"/><path stroke="#9dffb9" d="M14 28h9l3-5 4 9 4-5h15"/>
      <path d="M14 38h16m-16 4h16m-16 4h16"/><circle cx="45" cy="42" r="6" fill="#6b4330"/><path d="m45 42 2-4" stroke="#ffd879"/>
    </g>
    <g v-else-if="slug==='he-yishan'" stroke="#f8fff8" stroke-width="1.3">
      <path fill="#f89a6c" d="M5 31 34 36 47 15 58 18 50 21 42 42 24 47Z"/>
      <path fill="#fff1c7" d="m34 36-7-29 16 22Z"/><path fill="#ffca9b" d="m24 47 10-11-22-18Z"/>
      <path fill="#fff1d8" d="M42 42 34 36 14 57Z"/><path fill="#ffb87e" d="M42 42 14 57 33 43Z"/>
    </g>
    <g v-else-if="slug==='luo-yuhang'" stroke="#f4d297" stroke-width="1.7">
      <path d="m32 31-11 26m11-26v26m0-26 13 26" stroke-width="3"/>
      <g transform="rotate(-27 32 27)">
        <path d="M10 25h10v6H8v-6m9-4h24v14H17Z" fill="#19538a"/>
        <path d="M29 18h22v20H29Z" fill="url(#tag-blue)"/><path d="M44 17h9v22h-9Z" fill="url(#tag-gilt)"/>
        <ellipse cx="52" cy="28" rx="5" ry="11" fill="#163460"/><path d="m52 20-2 4" stroke="#fff"/>
      </g>
    </g>
    <g v-else-if="slug==='gu-mingche'" transform="rotate(13 32 32)">
      <path d="M32 8v42c0 10-11 8-11 1" stroke="#ffe7a4" stroke-width="3"/>
      <path d="M4 34a28 22 0 0 1 56 0q-5-6-14 0-14-7-28 0-9-6-14 0" fill="#d93136" stroke="#ffd89a" stroke-width="1.4"/>
      <path d="M18 34Q20 17 32 12q11 6 14 22-14-7-28 0" fill="#ff7158"/>
      <path d="M16 20q4-4 8-4" stroke="#ffc49d" stroke-width="2"/>
    </g>
    <g v-else-if="slug==='shen-jiahe'" transform="rotate(-10 32 32)" stroke="#fff" stroke-width="1.5">
      <path d="M9 27q0-5 6-6h33q5 0 6 6l5 19-5 7H10L5 46Z" fill="url(#tag-blue)"/>
      <rect x="11" y="21" width="42" height="24" rx="6" fill="#4a80ff"/>
      <path d="M37 8v21q-10-3-10 4c0 6 12 4 12-2V16l9 4v-8Z" fill="#ffe372"/>
    </g>
    <g v-else-if="slug==='tang-yuqing'" transform="rotate(9 32 32)" stroke="#ffd37a" stroke-width="1.7">
      <path d="M16 10q0 12 14 22-14 10-14 22h32q0-12-14-22 14-10 14-22Z" fill="#7f2945"/>
      <path d="M21 19h22L32 31ZM18 52l14-10 14 10Z" fill="url(#tag-gilt)"/>
      <path d="M32 32v8m-20-30v44m40-44v44"/><path d="M11 9h42M11 55h42" stroke-width="6"/>
    </g>
    <g v-else-if="slug==='jiang-shuning'" stroke="#fff1b6" stroke-width="2">
      <path d="M45 26h5q14 0 5 11l-11 3" stroke-width="4"/>
      <path d="M9 22h39l-3 19q-4 10-15 10-14 0-18-10Z" fill="#ff7955"/>
      <ellipse cx="28.5" cy="22" rx="19.5" ry="5" fill="#9d4e28"/>
      <path d="M6 52q21 6 46 0M24 14Q18 12 24 5m9 9q6-3 1-8"/><path d="M28 44q-15-11-5-12l5 3 5-3q10 1-5 12" fill="#fff1b6"/>
    </g>
    <g v-else transform="rotate(-12 32 32)" stroke="#fff0e2" stroke-width="2">
      <rect x="6" y="12" width="52" height="40" rx="6" fill="#55205c" stroke="#ffa2cf" stroke-width="4"/>
      <path d="M6 25h52M6 39h52"/><g v-for="i in 3" :key="i">
        <ellipse :cx="6+i*10" cy="25" rx="4.5" ry="8" fill="#ff76b5"/>
        <ellipse :cx="58-i*10" cy="39" rx="4.5" ry="8" fill="#56cedf"/>
      </g>
    </g>
    <path d="M9 5Q9 12 16 12Q9 12 9 19Q9 12 2 12Q9 12 9 5M53 39q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9" fill="#fffce3" class="twinkle"/>
  </svg>
</template>
