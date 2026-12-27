<script setup lang="ts">
import { ref } from 'vue'

const steps = [
  { queue:['A'], note:'A 在队首。翻到背面，看看它能把谁带进队列。' },
  { queue:['B','C'], note:'取出 A，先发现 B，再发现 C。两张便签按顺序排在队尾。' },
  { queue:['C','D'], note:'轮到 B。它发现 D，可是 C 已经在等了。所以 D 得排到 C 后面。' },
  { queue:['D'], note:'取出 C。这条分支没有新点，队里只剩 D。' },
  { queue:[], note:'最后取出 D。队列空了，顺序是 A → B → C → D。先排队的先走。' },
]
const step = ref(0)
</script>

<template>
  <h2>谁排在 D 前面？</h2>
  <p>沿着 A → B、A → C、B → D 三条线做广度优先搜索，先看 B 再看 C。</p>
  <div class="note">
    <small>队首 → 队尾</small>
    <div class="queue" aria-hidden="true">
      <b v-for="item in steps[step].queue" :key="item">{{ item }}</b>
      <span v-if="!steps[step].queue.length">队列已空</span>
    </div>
    <div role="status" aria-atomic="true">
      <span class="sr-only">当前队列 {{ steps[step].queue.join('、') || '为空' }}。</span>
      {{ steps[step].note }}
    </div>
  </div>
  <div class="options">
    <button class="primary" type="button" @click="step=(step+1)%steps.length">{{ step===0 ? '翻到背面' : step===steps.length-1 ? '再排一次' : '取出 ' + steps[step].queue[0] }}</button>
    <button v-if="step>0" type="button" @click="step--">上一步</button>
  </div>
</template>

<style scoped>
.note { padding:1rem 1.2rem; border:1px solid #d9b882; border-radius:.5rem; margin-top:1rem; color:#4c3529; background:repeating-linear-gradient(0deg,#fff8e9 0,#fff8e9 27px,#e9decd 28px); font-size:.94rem; line-height:1.8; }
.note small { color:#75492b; }
.queue { margin:.65rem 0 .78rem; display:flex; align-items:center; gap:.65rem; min-height:3.1rem; }
.queue b { display:grid; place-items:center; width:3.25rem; height:3rem; background:#ffe07e; font:700 1.6rem Georgia,serif; transform:rotate(-4deg); box-shadow:0 3px 5px #72491626; }
.queue b:nth-child(even) { background:#ffb8ae; transform:rotate(3deg); }
</style>
