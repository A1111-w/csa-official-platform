<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ content: string }>()
type Block = { kind: 'title' | 'subtitle' | 'text' | 'ul' | 'ol' | 'code'; lines: string[] }
const blocks = computed(() => {
  const out: Block[] = []
  let current: Block | undefined
  let fenced = false
  function push(kind: Block['kind'], text: string) {
    if (!current || current.kind !== kind || kind === 'title' || kind === 'subtitle') {
      current = { kind, lines: [] }
      out.push(current)
    }
    current.lines.push(text)
  }
  for (const line of props.content.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) { fenced = !fenced; current = undefined; continue }
    if (fenced) { push('code', line); continue }
    const value = line.trim()
    if (!value) { current = undefined; continue }
    const heading = /^(#{1,6})\s+(.+)$/.exec(value)
    if (heading) { push(heading[1]!.length < 3 ? 'title' : 'subtitle', heading[2]!); continue }
    if (/^[-*+]\s+/.test(value)) { push('ul', value.replace(/^[-*+]\s+/, '')); continue }
    if (/^\d+[.)]\s+/.test(value)) { push('ol', value.replace(/^\d+[.)]\s+/, '')); continue }
    push('text', line)
  }
  return out
})
</script>
<template>
  <div class="resume-reading">
    <template v-for="(block, i) in blocks" :key="i">
      <h3 v-if="block.kind === 'title'">{{ block.lines[0] }}</h3>
      <h4 v-else-if="block.kind === 'subtitle'">{{ block.lines[0] }}</h4>
      <component :is="block.kind" v-else-if="block.kind === 'ul' || block.kind === 'ol'"><li v-for="(line,n) in block.lines" :key="n">{{ line }}</li></component>
      <pre v-else-if="block.kind === 'code'">{{ block.lines.join('\n') }}</pre>
      <p v-else>{{ block.lines.join('\n') }}</p>
    </template>
  </div>
</template>
