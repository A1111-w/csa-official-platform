<script setup lang="ts">
import { ref } from 'vue'
const cases = ['找不到教室', '总忘带材料', '组队缺伙伴']
const forms = ['一张草图', '一页网页', '一次访谈']
const ideas = [
  ['画出从校门到教室的路线，只标三个最容易走错的岔口。', '给活动详情加一张楼层卡。把入口、楼梯和教室排成一条能照着走的路线。', '请新同学说说上一次迷路时看到了什么，记下第一个让人犹豫的路口。'],
  ['画一张出门前的材料清单，给最容易漏带的物件留一小幅图。', '把工坊材料分成「自带」和「现场提供」，让参与者逐项勾选。', '找一位参加过工坊的伙伴，问问打包时最想确认的三件事。'],
  ['画两张能配对的队友卡，一张写自己会什么，另一张写还想找谁。', '做一面组队留言墙，试着按方向和有空的时间筛选。', '请两位想组队的同学各说一个顾虑，找出双方都愿意接受的第一步。'],
]
const issue = ref(0)
const format = ref(0)
</script>

<template>
  <h2>给下一场工坊出题</h2>
  <p>从桌上各挑一张便签，看看你们组能做什么。</p>
  <div class="options" role="group" aria-label="校园里的麻烦">
    <button v-for="(item,i) in cases" :key="item" type="button"
      :aria-pressed="issue===i" @click="issue=i">{{ item }}</button>
  </div>
  <div class="options" role="group" aria-label="交付形式">
    <button v-for="(item,i) in forms" :key="item" type="button"
      :aria-pressed="format===i" @click="format=i">{{ item }}</button>
  </div>
  <div class="brief" role="status" aria-atomic="true">
    <strong>{{ cases[issue] }} × {{ forms[format] }}</strong>
    <p>{{ ideas[issue][format] }}</p>
  </div>
</template>

<style scoped>
.brief { position:relative; margin:1.65rem 0 .3rem; padding:1.4rem 1.1rem 1rem; color:#462a12; background:repeating-linear-gradient(0deg,#ffe6a2 0,#ffe6a2 27px,#f5d890 28px); box-shadow:2px 4px 0 #bf8d4470; }
.brief::before { content:''; position:absolute; width:4.6rem; height:1.2rem; left:calc(50% - 2.3rem); top:-.5rem; background:#ed8867d9; transform:rotate(-4deg); }
.brief p { color:inherit; margin:.44rem 0 0; }
</style>
