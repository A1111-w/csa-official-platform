<script setup lang="ts">
import { ref } from 'vue'
const modes = [
  { name:'有结果', response:'200 OK  ·  2 条记录', display:'活动清单工坊 / 算法周练', advice:'收到两条活动，就把两条都列出来。' },
  { name:'空列表', response:'200 OK  ·  []', display:'没有符合条件的活动，换个筛选条件试试。', advice:'服务端查过了。这里该给你一个清空筛选的入口。' },
  { name:'超时', response:'未收到响应  ·  5 s', display:'暂时没连上，未能读取活动列表。', advice:'结果还不知道。保留原来的条件，再问一次。' },
]
const mode = ref(1)
</script>

<template>
  <h2>同一张列表，三种回音</h2>
  <p>在这个模拟接口上换个结果，看看页面该怎么说。</p>
  <div class="options" role="group" aria-label="接口状态">
    <button v-for="(item,i) in modes" :key="item.name" type="button"
      :aria-pressed="mode===i" @click="mode=i">{{ item.name }}</button>
  </div>
  <div class="wire">
    <div class="digits"><i :class="{ waiting:mode===2 }"></i>{{ modes[mode].response }}</div>
    <p>{{ modes[mode].display }}</p>
    <button v-if="mode!==0" type="button" @click="mode=0">{{ mode===2 ? '模拟重试成功' : '清空筛选' }}</button>
  </div>
  <p class="result" role="status"><strong>{{ modes[mode].name }}。</strong>{{ modes[mode].advice }}</p>
</template>

<style scoped>
.wire { padding:1rem 1.1rem; background:#082528; border-radius:.55rem; color:#90f0cd; line-height:1.8; font-size:.94rem; }
.wire p { color:#e8f9f1; margin-top:.35rem; }
.wire i { display:inline-block; width:.55rem; height:.55rem; margin-right:.6rem; border-radius:50%; background:#81ffb6; box-shadow:0 0 .55rem #81ffb673; }
.wire .waiting { background:#ffa349; box-shadow:0 0 .55rem #ffa34973; }
.wire button { margin-top:.8rem; background:#143b3b; border-color:#708d8c; color:white; }
.wire button:focus-visible { outline-color:#f6ca87; }
</style>
