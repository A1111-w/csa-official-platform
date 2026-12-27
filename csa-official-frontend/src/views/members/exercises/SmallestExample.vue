<script setup lang="ts">
import { ref } from 'vue'
const choices = [
  { value: '[2, 4]', detail: '4 比 2 大，确实严格递增。代码和预期一致，再试试相同的数。' },
  { value: '[3, 3, 5]', detail: '这个例子能让程序误判。去掉最后的 5 还能让它出错吗？' },
  { value: '[3, 3]', detail: '就是它。两个 3 相等，没变小也没变大。拒绝条件要写成 ≤，再少一个数就没有相邻项了。' },
]
const pick = ref(-1)
</script>

<template>
  <h2>给这条规则挑个刺</h2>
  <p>我想检查一列数是否严格递增，却只写了这条规则。</p>
  <div class="sample rule"><strong>只有后一个数比前一个小，才判失败。</strong></div>
  <p>哪组是能让它误判的最短输入？</p>
  <div class="options" role="group" aria-label="选择反例">
    <button v-for="(option, i) in choices" :key="option.value" type="button" class="digits"
      :aria-pressed="pick===i" @click="pick=i">{{ option.value }}</button>
  </div>
  <p class="result" role="status">{{ choices[pick]?.detail || '挑一组试试。要是能删掉一个数还保留错误，就再删一个。' }}</p>
</template>

<style scoped>
.rule { border-left:.24rem solid var(--pen); border-radius:.18rem; line-height:1.75; }
</style>
