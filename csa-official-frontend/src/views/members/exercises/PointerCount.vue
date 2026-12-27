<script setup lang="ts">
import { computed, ref } from 'vue'

// Use a half-open window. Each forward move corresponds to one row of the trace.
const nums = [2, 1, 3, 2]
function walk() {
  let left = 0, right = 0, sum = 0
  const rows = [{ left, right, sum, note:'窗口还是空的，先把第一个数放进来。' }]
  while (right < nums.length) {
    sum += nums[right++]
    rows.push({ left, right, sum, note:'右指针向前，加入 ' + nums[right-1] + '。' + (sum >= 5 ? '和达到 5，轮到左指针。' : '和还不到 5。') })
    while (sum >= 5) {
      sum -= nums[left++]
      rows.push({ left, right, sum, note:'左指针向前，移出 ' + nums[left-1] + '。' + (sum >= 5 ? '还能继续缩。' : '停止收缩。') })
    }
  }
  return rows
}
const rows = walk()
const step = ref(0)
const row = computed(() => rows[step.value])
const end = computed(() => step.value===rows.length-1)
</script>

<template>
  <h2>两层循环，一共走几步？</h2>
  <p>右边每次加入一个数。只要窗口里的和达到 5，就从左边依次移出，直到和小于 5。</p>
  <ol class="cells" aria-label="数组与当前窗口">
    <li v-for="(n,i) in nums" :key="i" :class="{ chosen:i>=row.left && i<row.right, past:i<row.left }">{{ n }}</li>
  </ol>
  <div role="status" aria-atomic="true">
    <div class="totals"><span>左移出 {{ row.left }} 次</span><span>右加入 {{ row.right }} 次</span><strong>和为 {{ row.sum }}</strong></div>
    <p class="result">{{ row.note }}<strong v-if="end">共 {{ step }} 步。两个指针各走至多 n 步，总共不超过 2n 步，所以是 O(n)。</strong></p>
  </div>
  <div class="options">
    <button class="primary" type="button" @click="step=(step+1)%rows.length">{{ end ? '从头走一遍' : '下一步' }}</button>
    <button type="button" :disabled="!step" @click="step--">上一步</button>
    <button v-if="!end" type="button" @click="step=rows.length-1">看总数</button>
  </div>
</template>

<style scoped>
.past { opacity:.64; text-decoration:line-through; }
.totals { display:flex; align-items:center; flex-wrap:wrap; gap:.45rem 1rem; font-size:.9rem; }
.totals strong { color:var(--pen); }
</style>
