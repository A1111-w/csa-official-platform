<script setup lang="ts">
import { preset } from '@/art/preset'
import PaintedScene from '@/art/PaintedScene.vue'
import { computed, ref, watch } from 'vue'
import { resolveAssetUrl } from '@/lib/format'

const props = defineProps<{ src?: string | null; carousel?: boolean; preview?: boolean; eager?: boolean }>()
const failed = ref(false)
const background = computed(()=>preset(props.src))
const source = computed(() => {
  const path = props.src?.trim() || ''
  // An older competition may point at a private attachment. Never request it from a public card.
  if (!props.carousel && /^\/?files\//.test(path) && !/^\/files\/\d+\/competition-cover-[0-9a-f-]{36}\.(?:jpg|jpeg|png|gif)$/.test(path)) return ''
  return resolveAssetUrl(path)
})
watch(source, () => { failed.value = false })
</script>

<template>
  <p v-if="preview && (!source || failed)" class="cover-warning" role="status">
    {{ source ? '图片暂时无法加载，请检查地址或重新上传。' : '这是普通附件，请通过“上传封面”重新选择图片。' }} 公众页面将使用默认封面。
  </p>
  <PaintedScene v-else-if="background || !source || failed" :name="background || 'compute-bridge'" :current="eager"/>
  <img v-else :src="source" :alt="preview ? '比赛封面预览' : ''"
       :loading="eager ? 'eager' : 'lazy'" width="1120" height="747" @error="failed = true" />
</template>

<style scoped>
.cover-warning { font-size: .9rem; line-height: 1.65; margin: 0; overflow-wrap: anywhere; }
</style>
