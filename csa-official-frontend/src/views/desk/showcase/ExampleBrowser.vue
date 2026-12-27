<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import Icon from '../../editors/StudioIcon.vue'
import { catalog, sections, type Kind } from './catalog'

const props = defineProps<{ kind:Kind; active:boolean; busy?:boolean; realCount?:number }>()
const emit = defineEmits<{ select:[value:boolean]; refresh:[] }>()
const meta = computed(() => sections[props.kind])
const rows = computed(() => catalog[props.kind])
const categories = computed(() => [...new Set(rows.value.map(item=>item.category))])
const query = ref('')
const category = ref('')
const currentKey = ref('')
const sorted = ref(false)
const preview = ref<HTMLElement | null>(null)
const picks = ref<HTMLElement | null>(null)
const matches = computed(() => {
  const search = query.value.trim().toLowerCase()
  const result = rows.value.filter(item => (!category.value || item.category === category.value) &&
    (!search || [item.title,item.subtitle,item.category,item.summary,...item.facts.flat(),...item.lines.flat()].join(' ').toLowerCase().includes(search)))
  if (sorted.value) {
    if (props.kind==='credits') return result.sort((a,b)=>(b.score ?? 0)-(a.score ?? 0))
    if (props.kind==='teams') return result.sort((a,b)=>b.lines.length-a.lines.length)
    return result.reverse()
  }
  return result
})
const current = computed(() => matches.value.find(item => item.title===currentKey.value) ?? matches.value[0])
const index = computed(()=>current.value ? matches.value.indexOf(current.value) : -1)
const voteTotal = computed(()=>current.value?.votes?.reduce((n,t)=>n+t,0) ?? 0)
const sortLabel = computed(()=> props.kind==='credits'?'积分从高到低':props.kind==='teams'?'人数从多到少':'倒序查看')
const searching = computed(()=>!!query.value.trim()||!!category.value)
function resetFilters(){ query.value=''; category.value=''; currentKey.value=''; sorted.value=false }
function stacked() {
  return preview.value && picks.value &&
    preview.value.getBoundingClientRect().top>=picks.value.getBoundingClientRect().bottom-1
}
async function pick(title:string, fromList=true) {
  currentKey.value=title
  await nextTick()
  if (stacked() && fromList) {
    preview.value?.focus({preventScroll:true})
    preview.value?.scrollIntoView({block:'start'})
  } else if (!fromList) {
    if (stacked()) preview.value?.scrollIntoView({block:'start'})
    else picks.value?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  }
}
function back() {
  const button=picks.value?.querySelector<HTMLButtonElement>('[aria-pressed=true]')
  button?.focus({preventScroll:true})
  button?.scrollIntoView({block:'center'})
}
function step(dir:number) {
  const total=matches.value.length
  const next=matches.value[(index.value+dir+total)%total]
  if (next) void pick(next.title,false)
}
function switchSource(value:boolean) {
  if (!props.busy) emit('select',value)
}
</script>

<template>
  <div class="example-browser" :data-kind="kind">
    <div class="example-strip">
      <div class="example-tabs" role="group" :aria-label="meta.title + '来源'">
        <button type="button" :aria-pressed="!active" :disabled="busy" @click="switchSource(false)">{{ meta.real }}<b v-if="realCount != null">{{ realCount }}</b></button>
        <button type="button" :aria-pressed="active" :disabled="busy" @click="switchSource(true)">{{ meta.sample }}<b>{{ rows.length }}</b></button>
      </div>
      <div v-if="active" class="example-notice">
        <Icon name="eye"/><span>虚构示例，仅供预览，{{ kind==='credits' ? '不计入成员积分' : '不影响正式记录' }}。</span>
        <button type="button" class="example-refresh" :disabled="busy" :aria-label="'刷新'+meta.real" title="刷新正式数据" @click="emit('refresh')"><Icon name="refresh"/>刷新</button>
      </div>
    </div>
    <section v-if="active" class="example-body" :aria-label="meta.sample+'浏览'">
      <div class="example-controls">
        <label class="example-search">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          <input v-model="query" :aria-label="'搜索'+meta.sample" :placeholder="meta.hint" type="search" maxlength="120"/>
        </label>
        <div class="example-filters" role="group" :aria-label="meta.sample+'分类'">
          <button type="button" :aria-pressed="!category" @click="category=''">全部</button>
          <button v-for="tag in categories" :key="tag" type="button" :aria-pressed="category===tag" @click="category=tag">{{ tag }}</button>
        </div>
        <button class="example-sort" type="button" :aria-pressed="sorted" :title="sorted?'恢复默认排序':sortLabel" @click="sorted=!sorted">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h10M4 11h7M4 17h4M17 5v14m-4-4 4 4 4-4"/></svg>
          {{ sorted?'默认顺序':sortLabel }}
        </button>
      </div>
      <div v-if="current" class="example-layout">
        <div ref="picks" class="example-list panel">
          <div class="example-list-heading"><h2><Icon :name="kind==='events'?'trophy':kind==='teams'?'person':kind==='proposals'?'notes':'spark'"/>{{ meta.list }}</h2><span aria-live="polite">{{ matches.length }} 条示例</span></div>
          <div class="example-options">
            <button v-for="row in matches" :key="row.title" :data-tone="row.tone" type="button" :title="'查看详情 · ' + row.title"
              :aria-label="'查看示例详情，'+row.title+'，'+row.subtitle" aria-controls="example-detail"
              :aria-pressed="current.title===row.title" @click="pick(row.title)">
              <span class="example-tile"><Icon :name="row.icon"/></span>
              <span class="example-label"><strong>{{ row.title }}</strong><small>{{ row.subtitle }}</small></span>
              <span class="example-hint">
                <b v-if="kind==='credits'" class="example-score">+{{ row.score }}</b>
                <span v-else class="example-badge">{{ row.category }}</span>
                <small>{{ row.stamp }}</small>
              </span>
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>
            </button>
          </div>
        </div>
        <article id="example-detail" ref="preview" class="example-detail panel" :data-tone="current.tone"
          aria-labelledby="example-detail-name" tabindex="-1">
          <header class="example-mast">
            <span class="example-tile"><Icon :name="current.icon"/></span>
            <div class="example-identity"><div><span class="example-badge">{{ current.category }}</span><span>示例详情</span></div>
              <h2 id="example-detail-name" aria-live="polite">{{ current.title }}</h2></div>
            <div class="example-engraving" lang="en" aria-hidden="true">{{ meta.lead }} <em>{{ meta.accent }}</em></div>
          </header>
          <div class="example-content">
            <dl class="example-facts"><div v-for="[key,value] in current.facts" :key="key"><dt>{{ key }}</dt><dd>{{ value }}</dd></div></dl>
            <section v-if="current.progress" class="example-meter">
              <div><h3>报名情况</h3><span><strong>{{ current.progress[0] }}</strong> / {{ current.progress[1] }} {{ current.progress[2] }}</span></div>
              <progress :value="current.progress[0]" :max="current.progress[1]" aria-label="示例报名进度"/>
            </section>
            <section v-if="current.votes" class="example-meter">
              <div><h3>表决情况</h3><span>共 <strong>{{ voteTotal }}</strong> 票</span></div>
              <div class="example-votes" aria-hidden="true"><i v-for="(n,i) in current.votes" :key="i" :style="{flexGrow:n}"></i></div>
              <div class="example-legend"><span v-for="(n,i) in current.votes" :key="i">{{ ['赞成','反对','弃权'][i] }} {{ n }} 票</span></div>
            </section>
            <div v-if="current.score != null" class="example-points"><Icon name="spark"/><div><strong>示例积分</strong><p>用于展示积分明细，不写入账户。</p></div><b>+{{ current.score }} <small>分</small></b></div>
            <section class="example-story"><h3>{{ meta.body }}</h3><p>{{ current.summary }}</p></section>
            <section class="example-lines"><h3>{{ meta.breakdown }}</h3>
              <dl><div v-for="[key,value] in current.lines" :key="key">
                <dt><span v-if="kind==='teams'" class="example-initial" aria-hidden="true">{{ key[0] }}</span>{{ key }}</dt><dd>{{ value }}</dd>
              </div></dl>
            </section>
            <footer class="example-foot">
              <button type="button" class="example-back" @click="back">返回列表</button>
              <span>{{ index+1 }} / {{ matches.length }}</span>
              <button type="button" :disabled="matches.length<2" @click="step(-1)">上一条</button>
              <button type="button" :disabled="matches.length<2" @click="step(1)">下一条</button>
            </footer>
          </div>
        </article>
      </div>
      <div v-else-if="searching" class="panel empty">没有匹配的示例。<button type="button" class="button-link" @click="resetFilters">清除筛选</button></div>
    </section>
  </div>
</template>
