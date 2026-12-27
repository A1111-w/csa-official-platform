<script setup lang="ts">
import { ref } from 'vue'

const plans = [
  { time:5, title:'只做三次预测', needs:'会辨认奇数和偶数', task:'3×5、3×4、2×4，先不算乘积。哪些结果是奇数？', tip:'只有 3×5。只要有一个因子是偶数，积就一定是偶数。' },
  { time:15, title:'写一句判断', needs:'会写 if 和取余', task:'读入两个正整数，不做乘法，判断它们的乘积是不是奇数。再用三组数试一遍。', tip:'两个数除以 2 的余数都为 1，乘积才是奇数。试试 3 和 5、3 和 4、2 和 4。' },
  { time:30, title:'替同伴补一个测试', needs:'会写条件分支', task:'同伴只试了「奇×奇」和「偶×偶」。如果程序只看第一个数，你会用哪组输入发现问题？', tip:'试试 3 和 4。只看 3 会猜奇数，结果 12 却是偶数。交换两数还能检查另一种疏漏。' },
]
const choice = ref(1)
const answer = ref(false)
function choose(i: number) {
  choice.value = i
  answer.value = false
}
</script>

<template>
  <h2>今天留几分钟给自己？</h2>
  <div class="options" role="group" aria-label="练习时长">
    <button v-for="(plan,i) in plans" :key="plan.time" type="button"
      :aria-pressed="choice===i" @click="choose(i)">{{ plan.time }} 分钟</button>
  </div>
  <div role="status" aria-atomic="true">
    <h3>{{ plans[choice].title }}</h3>
    <small>先修 · {{ plans[choice].needs }}</small>
    <p class="result">{{ plans[choice].task }}</p>
  </div>
  <button type="button" class="primary reveal" :aria-expanded="answer" aria-controls="practice-hint" @click="answer=!answer">{{ answer ? '收起思路' : '对一下思路' }}</button>
  <p v-show="answer" id="practice-hint" class="result">{{ plans[choice].tip }}</p>
</template>

<style scoped>
.reveal { margin-top:1rem; }
</style>
