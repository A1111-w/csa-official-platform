<script setup lang="ts">
import { nextTick, ref } from 'vue'
import type { EditorialStory } from './collection'

defineProps<{ story: EditorialStory, name: string }>()
const picked = ref(-1)
const answer = ref<HTMLElement>()
async function toggle(index: number) {
  picked.value = picked.value === index ? -1 : index
  await nextTick()
  if (picked.value >= 0 && answer.value && answer.value.getBoundingClientRect().bottom > window.innerHeight) {
    answer.value.scrollIntoView({block:'nearest',behavior:'instant'})
  }
}
</script>

<template>
  <section class="aside-chat" :aria-label="'问问' + name" data-pointer-effects-ignore @keydown.esc.stop="picked=-1">
    <h3>
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
        <path d="M20.5 11c0 5-4 8-9 8a10 10 0 0 1-3-.45L3 21l1.55-5.2A7.4 7.4 0 0 1 2.5 11c0-4.8 4.3-8 9-8s9 3.2 9 8Z"/>
        <path d="M7.5 10.9h.01m4 0h.01m4 0h.01" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
      问我点别的
    </h3>
    <div class="topics">
      <button v-for="([question], i) in story.chat" :key="question" type="button"
        :aria-expanded="picked===i" aria-controls="aside-answer" @click="toggle(i)">
        {{ question }}
      </button>
    </div>
    <div id="aside-answer" ref="answer" aria-live="polite" aria-atomic="true">
      <p v-if="picked>=0" :key="picked"><b>{{ name }}</b>{{ story.chat[picked][1] }}</p>
    </div>
  </section>
</template>

<style scoped>
.aside-chat { margin-top:1.55rem; color:var(--pen); }
.aside-chat h3 { display:flex; align-items:center; gap:.55rem; font:650 1rem/1.6 system-ui,sans-serif; color:inherit; margin:0 0 .6rem; }
.topics { display:flex; gap:.45rem .55rem; flex-wrap:wrap; }
.topics button { font:500 .9rem/1.52 system-ui,sans-serif; color:var(--text); min-height:46px; padding:.48rem .8rem; border-radius:var(--round,1.5rem); border:1px solid var(--line); background:transparent; text-align:left; }
.topics button:hover,.topics button[aria-expanded=true] { background:var(--tint); color:var(--pen); border-color:var(--pen); }
.topics button:focus-visible { outline:2px solid var(--pen); }
.aside-chat p { background:var(--tint); border-radius:.2rem .95rem .95rem .95rem; color:var(--text); line-height:1.82; padding:.8rem 1rem; margin:.78rem 0 0; font-size:.97rem; }
.aside-chat b { display:block; font-size:.8rem; margin-bottom:.15rem; color:var(--pen); }
</style>
