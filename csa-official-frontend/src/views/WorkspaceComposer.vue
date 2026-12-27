<script setup lang="ts">
import { nextTick, ref } from 'vue'
import WorkspaceIcon from './WorkspaceIcon.vue'
defineProps<{ title: string }>()
const disclosure = ref<HTMLDetailsElement | null>(null)

async function openEditor() {
  if (!disclosure.value) return
  disclosure.value.open = true
  await nextTick()
  disclosure.value.querySelector<HTMLElement>('input:not(:disabled), textarea:not(:disabled), select:not(:disabled)')?.focus()
}
function closeEditor() {
  if (!disclosure.value?.open) return
  disclosure.value.open = false
  disclosure.value.querySelector('summary')?.focus()
}
defineExpose({ openEditor, closeEditor })
</script>

<template>
  <details ref="disclosure" class="workspace-composer">
    <summary><span>{{ title }}</span><WorkspaceIcon name="next" /></summary>
    <slot />
  </details>
</template>
