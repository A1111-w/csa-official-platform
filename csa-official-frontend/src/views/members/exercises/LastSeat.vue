<script setup lang="ts">
import { ref } from 'vue'
const compact = ref(true)
const full = ref(false)
</script>

<template>
  <h2>拇指下的最后一席</h2>
  <p>试一下报名时刚好满员的情形。这是页面预览，不会提交报名。</p>
  <div class="options" role="group" aria-label="布局宽度">
    <button type="button" :aria-pressed="compact" @click="compact=true">窄屏</button>
    <button type="button" :aria-pressed="!compact" @click="compact=false">宽屏</button>
  </div>
  <div class="sample preview" :class="{ compact }">
    <div><strong>活动清单工坊</strong><small>周六 14:00 · 示例教室</small></div>
    <button class="primary" type="button" @click="full=!full">{{ full ? '再试一次' : '模拟报名' }}</button>
    <p role="status">{{ full ? '刚刚满员，本次未报名。' : '还剩 1 个名额' }}</p>
  </div>
  <p class="result">{{ full ? '我把结果留在按钮旁边。即使提示弹窗消失，你也能确认这次没报上。' : '缩窄时，按钮挪到时间下面，活动名再长也有地方换行。' }}</p>
</template>

<style scoped>
.preview { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:.75rem; }
.preview.compact { max-width:16.5rem; margin-inline:auto; display:grid; }
.preview small { display:block; margin-top:.15rem; }
.preview p { width:100%; font-size:.9rem; color:var(--pen); font-weight:600; }
</style>
