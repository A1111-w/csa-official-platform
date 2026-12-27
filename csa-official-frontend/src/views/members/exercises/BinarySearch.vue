<script setup lang="ts">
import { computed, ref } from 'vue'

const values = [1, 3, 5, 5, 5, 8, 9]
const first = ref(false)
const trace = computed(() => {
  let low = 0, high = values.length - 1, answer = -1
  const visits: number[] = []
  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    visits.push(mid)
    if (values[mid] === 5) {
      answer = mid
      if (!first.value) break
    }
    if (values[mid] < 5) low = mid + 1
    else high = mid - 1
  }
  return { answer, visits }
})
</script>

<template>
  <h2>找到了 5，能停吗？</h2>
  <p>同一排数，给二分查找换一个要求。</p>
  <div class="options" role="group" aria-label="查找条件">
    <button type="button" :aria-pressed="!first" @click="first=false">任意一个 5</button>
    <button type="button" :aria-pressed="first" @click="first=true">第一个 5</button>
  </div>
  <ol class="cells" aria-label="有序数组">
    <li v-for="(v, i) in values" :key="i" :class="{ chosen: i===trace.answer }">
      {{ v }}<span v-if="trace.visits.includes(i)" class="probe" aria-hidden="true"></span>
    </li>
  </ol>
  <div role="status" aria-atomic="true">
    <small>依次检查的位置 · {{ trace.visits.map(i=>i+1).join(' → ') }}</small>
    <p class="result"><strong>停在第 {{ trace.answer + 1 }} 格。</strong>
      {{ first ? '先记下中间的 5，再向左找。第 2 格是 3，还能往右挪一格。' : '第一次就猜中间。这就够了，左右还有几个 5 都不影响答案。' }}
    </p>
  </div>
</template>

<style scoped>
.probe { position:absolute; width:.4rem; height:.4rem; border-radius:50%; background:var(--pen); top:calc(100% + .38rem); }
</style>
