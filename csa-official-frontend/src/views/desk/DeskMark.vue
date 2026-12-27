<script setup lang="ts">
import { onMounted, ref } from 'vue'
import DeskMusic from './music/DeskMusic.vue'
import './theme.css'

const hasToolbar=ref(false)
onMounted(()=>{hasToolbar.value=!!document.querySelector('.desk-bar .desk-tools')})

defineProps<{ lead: string; accent: string }>()
</script>

<template>
  <span class="desk-mark" lang="en" aria-hidden="true">{{ lead }} <em>{{ accent }}</em></span>
  <DeskMusic v-if="hasToolbar"/>
</template>
