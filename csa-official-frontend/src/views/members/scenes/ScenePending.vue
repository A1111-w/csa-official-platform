<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ error?: { assets?: string[] } }>()
const retrying = ref(false)
const offline = ref(false)
const button = ref<HTMLButtonElement>()
let request: AbortController | undefined
onBeforeUnmount(() => request?.abort())

async function reload() {
  if (retrying.value) return
  retrying.value = true
  offline.value = false
  const current = request = new AbortController()
  const limit = setTimeout(() => current.abort(), 6500)
  try {
    await Promise.all((props.error?.assets ?? []).map(async url => {
      const res = await fetch(url, { mode:'same-origin', cache:'reload', signal:current.signal })
      if (res.status >= 500) throw new Error()
      await res.arrayBuffer()
    }))
    if (button.value?.getClientRects().length) window.location.reload()
  } catch {
    offline.value = true
  } finally {
    clearTimeout(limit)
    retrying.value = false
  }
}
</script>

<template>
  <div class="scene-pending">
    <p role="status">{{ offline ? '还是没连上，等网络恢复后再试试。' : error ? '这次没能打开互动。可以刷新重试，也可以先往下翻。' : '正在打开互动…' }}</p>
    <button v-if="error" ref="button" class="go" type="button" :disabled="retrying" @click="reload">{{ retrying ? '正在重试…' : '刷新重试' }}</button>
  </div>
</template>

<style scoped>
.portrait:not(.playing) .scene-pending { display:none; }
.scene-pending .go { margin-top:1rem; padding:.66rem 1.1rem; border:0; border-radius:var(--round,1.55rem); min-height:44px; background:var(--spot); color:var(--paper); }
</style>
