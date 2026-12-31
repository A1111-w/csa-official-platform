<script setup lang="ts">
import { computed, ref } from 'vue'
import { deskBook, type InternalText } from './desk-book'
import { initialRealm, landscapes } from './model'
import type { Realm } from './world'
import JourneyScene from './JourneyScene.vue'

const props = defineProps<InternalText & { owner?: number }>()
const realm = ref<Realm>(initialRealm(props.owner))
const model = computed(() => deskBook(props, realm.value))
</script>
<template>
  <div class="j-desk">
    <label class="j-choice">
      <span>选择场景</span>
      <select v-model="realm" aria-label="选择简历场景">
        <option v-for="(title, key) in landscapes" :key="key" :value="key">{{ title }}</option>
      </select>
      <small>仅在本次预览中生效</small>
    </label>
    <JourneyScene :book="model" :key="realm"/>
  </div>
</template>
<style scoped>
.j-desk { min-width:0; }
.j-choice { display:flex; gap:.5rem; flex-wrap:wrap; align-items:center; font-size:.86rem; margin-bottom:.7rem; }
.j-desk .j-choice select { width:auto; max-width:100%; padding:.5rem .7rem; font-weight:600; min-height:44px; }
.j-choice small { color:var(--muted); font-size:.8rem; }
.j-desk :deep(.journey:not(.j-expanded)) { padding-inline:clamp(.5rem,2vw,1.6rem); border-radius:.9rem; }
</style>
