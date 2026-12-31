<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import JourneyScene from '../members/journey/JourneyScene.vue'
import { sampleBook } from '../members/journey/desk-book'
import Icon from '../editors/StudioIcon.vue'
import { portfolios, type Portfolio } from './portfolios'

const query = ref('')
const stage = ref<Portfolio['status'] | 0>(1)
const order = ref('desc')
const focused = ref('')
const preview = ref<HTMLElement | null>(null)
const list = ref<HTMLElement | null>(null)
const states = ['全部状态', '待审核', '已通过', '已驳回']
const visible = computed(() => {
  const text = query.value.trim().toLowerCase()
  const found = portfolios.filter(row => (!stage.value || row.status === stage.value)
    && (!text || [row.name,row.group,row.alias,row.project,row.role,...row.skills].some(field => field.toLowerCase().includes(text))))
  return order.value === 'asc' ? found.reverse() : found
})
const selected = computed(() => visible.value.find(row => row.alias === focused.value) || visible.value[0])
const reading = computed(() => selected.value && sampleBook(selected.value))
function pick(person: Portfolio) {
  focused.value = person.alias
  void nextTick(() => {
    const el = preview.value
    if (el && list.value && el.getBoundingClientRect().top >= list.value.getBoundingClientRect().bottom - 1) {
      el.focus({ preventScroll:true })
      el.scrollIntoView({ block:'start' })
    }
  })
}
function back() {
  const btn = list.value?.querySelector<HTMLButtonElement>('button[aria-pressed=true]')
  btn?.focus({ preventScroll:true })
  btn?.scrollIntoView({ block:'center' })
}
function reset() { query.value = ''; stage.value = 0; order.value = 'desc'; focused.value = '' }
</script>

<template>
  <section class="sample-review" aria-label="示例简历预览">
    <div class="review-controls">
      <label class="field review-find">
        <span class="sr-only">搜索示例简历</span>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input v-model="query" type="search" placeholder="搜索姓名、方向、项目或技能"/>
      </label>
      <div class="stage-pills" role="group" aria-label="示例审核状态">
        <button v-for="(name,index) in states" :key="name" type="button" :aria-pressed="stage===index" @click="stage = index as 0|1|2|3">
          {{ name }} <b>{{ index ? portfolios.filter(row => row.status === index).length : portfolios.length }}</b>
        </button>
      </div>
      <label class="field review-sort">
        <span class="sr-only">示例更新顺序</span>
        <select v-model="order"><option value="desc">最近更新优先</option><option value="asc">较早更新优先</option></select>
      </label>
    </div>
    <div v-if="selected" class="portfolio-browser">
      <div ref="list" class="portfolio-picks panel">
        <div class="review-line"><h2><Icon name="document"/>简历列表</h2><small aria-live="polite">{{ visible.length }} 份示例</small></div>
        <div class="portfolio-options">
          <button v-for="item in visible" :key="item.alias" type="button" :aria-pressed="selected.alias === item.alias"
            :aria-label="'预览示例 ' + item.name + '，' + item.project" aria-controls="sample-preview" @click="pick(item)">
            <span class="letter-tile" :data-tone="item.tone">{{ item.name[0] }}</span>
            <span class="pick-text"><strong>{{ item.name }}<small>{{ item.group }}</small></strong><span>{{ item.project }}</span></span>
            <span class="pick-end"><span class="review-state" :data-state="item.status">{{ states[item.status] }}</span><time :datetime="item.date">{{ item.date.slice(5).replace('-', ' / ') }}</time></span>
          </button>
        </div>
      </div>
      <article id="sample-preview" ref="preview" tabindex="-1" class="panel portfolio-preview" :data-tone="selected.tone" aria-labelledby="sample-name">
        <div class="portfolio-mast">
          <span class="letter-tile" :data-tone="selected.tone">{{ selected.name[0] }}</span>
          <div><div class="review-line"><h2 id="sample-name" aria-live="polite">{{ selected.name }}</h2><span class="review-state" :data-state="selected.status">{{ states[selected.status] }}</span></div>
            <p>{{ selected.group }}<i/>{{ selected.role }}</p>
          </div>
          <div class="sample-stamp"><span lang="en">Port<em>folio</em></span><small>示例简历</small></div>
        </div>
        <JourneyScene v-if="reading" :key="selected.alias" :book="reading" class="sample-trip"/>
        <div class="portfolio-body">
          <div class="sample-skills"><span v-for="skill in selected.skills" :key="skill">{{ skill }}</span></div>
          <p>{{ selected.profile }}</p>
          <section class="sample-project">
            <h3><Icon name="code"/>{{ selected.project }}</h3>
            <ul><li v-for="task in selected.work" :key="task">{{ task }}</li></ul>
          </section>
          <div class="sample-role"><h3>个人贡献</h3><p>{{ selected.contribution }}</p></div>
          <div class="sample-repo"><Icon name="git"/><span>{{ selected.repo }}</span><small>main</small><time :datetime="selected.date">更新于 {{ selected.date }}</time></div>
          <div class="sample-note"><Icon name="notes"/><div><strong>{{ selected.status === 1 ? '审核参考' : selected.status === 2 ? '通过说明' : '驳回反馈' }}</strong><p>{{ selected.note }}</p></div></div>
          <button type="button" class="secondary samples-back" @click="back">返回简历列表</button>
        </div>
      </article>
    </div>
    <div v-else class="panel empty">没有匹配的示例简历。<button type="button" class="button-link" @click="reset">清除筛选</button></div>
  </section>
</template>

<style scoped>
.portfolio-preview :deep(.sample-trip:not(.j-expanded)) { padding-inline:clamp(.62rem,1.65vw,1.4rem); }
</style>
