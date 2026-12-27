<script setup lang="ts">
import { ref } from 'vue'
const steps = [
  { command:'git status', hint:'能看出哪些文件改过了。不过你还站在项目根目录，再想想。' },
  { command:'cd web', hint:'对了。进入 web 再装依赖，后面的命令才能找到项目清单。' },
  { command:'cd docs', hint:'你进了文档目录。要启动的前端和它并排，再找找看。' },
]
const index = ref(-1)
</script>

<template>
  <h2>README 少了一行</h2>
  <p>你刚进入项目根目录，里面有 docs 和 web。唯一的 package.json 在 web 里。</p>
  <div class="sample manual digits">
    <span>01 &nbsp;{{ steps[index]?.command || '________' }}</span>
    <span>02 &nbsp;npm ci</span><span>03 &nbsp;npm run dev</span>
  </div>
  <div class="options" role="group" aria-label="补写第一行">
    <button v-for="(item,i) in steps" :key="item.command" type="button" class="digits"
      :aria-pressed="index===i" @click="index=i">{{ item.command }}</button>
  </div>
  <p class="result" role="status">{{ steps[index]?.hint || '你会把哪一步补在最前面？点一下预览，不会运行命令。' }}</p>
</template>

<style scoped>
.manual { display:grid; gap:.36rem; color:#fff; background:#0e3561; border-color:#34618c; border-radius:.25rem; }
.manual span:first-child { color:#ffdf8c; }
</style>
