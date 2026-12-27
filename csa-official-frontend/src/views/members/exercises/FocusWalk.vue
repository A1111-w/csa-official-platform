<script setup lang="ts">
import { ref } from 'vue'
const stops = [
  { label:'看活动', detail:'你到了第一站。亮边标出了现在的位置，下一站是时间。' },
  { label:'看时间', detail:'第二站在中间。再按一次 Tab，就能到达地点。' },
  { label:'看地点', detail:'第三站到了。用 Shift + Tab 可以折返，继续按 Tab 可以离开这里。' },
]
const position = ref(-1)
const opened = ref(-1)
</script>

<template>
  <h2>亮边现在在哪儿？</h2>
  <p>按 Tab 让亮边往前走，按回车打开信息。用手机也可以直接点。</p>
  <div class="options" role="group" aria-label="键盘路线">
    <button v-for="(stop,i) in stops" :key="stop.label" type="button"
      :aria-pressed="opened===i" @focus="position=i" @click="position=i; opened=i">
      {{ stop.label }}
    </button>
  </div>
  <div class="sample" role="status" aria-atomic="true">
    <strong>{{ ['活动清单工坊', '周六下午两点', '图书馆一楼'][opened] || '一张示例活动卡' }}</strong>
    <p>{{ stops[position]?.detail || '从「看活动」开始，试试能不能猜对下一步。' }}</p>
  </div>
  <small>再把网页放大到 200%，看看按钮还能不能完整显示。</small>
</template>

<style scoped>
.options { gap:.82rem; }
.options button:focus { outline:3px solid var(--pen); outline-offset:3px; }
.sample p { margin-top:.5rem; }
</style>
