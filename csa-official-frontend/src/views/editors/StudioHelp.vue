<script setup lang="ts">
import { useDeskChat } from '../desk/useDeskChat'
import StudioIcon from './StudioIcon.vue'

const { ask, connected, expanded } = useDeskChat()
</script>

<template>
  <button v-if="connected" type="button" class="studio-help" aria-label="问问小栈"
    aria-controls="stack-chat" :aria-expanded="expanded" title="问问小栈" @click="ask">
    <StudioIcon name="spark"/><span>问问小栈</span>
  </button>
</template>
