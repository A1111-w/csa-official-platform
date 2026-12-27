<script setup lang="ts">
import ExampleBrowser from '../desk/showcase/ExampleBrowser.vue'
import { useShowcase } from '../desk/showcase/useShowcase'
import StarterShelf from '../desk/StarterShelf.vue'
import { contributions as contributionExamples } from '../desk/starters'
import DeskHeading from '../desk/DeskHeading.vue'
import WorkspaceComposer from '@/views/WorkspaceComposer.vue'
import { computed, onMounted, reactive, ref } from 'vue'
import { contributionService, type ContributionAwardItem, type ContributionType, type ContributionSource } from '@/services/contribution'
import { userService, type UserDirectoryItem } from '@/services/user'
import { useAuthStore } from '@/store/useAuthStore'
import { formatDateTime } from '@/lib/format'
import { notify } from '@/lib/notify'
import { errorText } from './helpers'

const composer = ref<InstanceType<typeof WorkspaceComposer> | null>(null)
const { ready, samples, receive, composerToggled, editing } = useShowcase()
const auth = useAuthStore()
const canManage = computed(() => (auth.user?.roleLevel ?? 0) >= 4)
const types: { value: ContributionType; label: string; score: number }[] = [
  { value: 'DEV', label: '官网建设', score: 10 }, { value: 'RES', label: '资源贡献', score: 1 },
  { value: 'COMP', label: '发布比赛', score: 1 }, { value: 'OPS', label: '首页维护', score: 1 },
]
const memberKeyword = ref(''), memberLoading = ref(false), memberError = ref('')
const members = ref<UserDirectoryItem[]>([]), selected = ref<UserDirectoryItem | null>(null)
const award = reactive({ type: 'DEV' as ContributionType, score: 10, reason: '' })
const submitting = ref(false), loading = ref(false), error = ref('')
const items = ref<ContributionAwardItem[]>([]), page = ref(1), pages = ref(1), total = ref(0)
const filters = reactive({ keyword: '', type: '' as '' | ContributionType, source: 'MANUAL' as '' | ContributionSource })
const applied = ref({ ...filters })
const showSummary = ref(false)
const pageSummary = computed(() => {
  const totals = new Map<string, { label: string; count: number; cents: number }>()
  for (const item of items.value) {
    const entry = totals.get(item.type) ?? { label: item.typeLabel || item.type, count: 0, cents: 0 }
    entry.count++
    entry.cents += Math.round(Number(item.score) * 100)
    totals.set(item.type, entry)
  }
  return [...totals.values()].sort((a, b) => b.cents - a.cents)
})
async function load(requestedPage = page.value) {
  if (!canManage.value) return
  loading.value = true; error.value = ''
  try {
    const params = { size: 20, keyword: applied.value.keyword || undefined, type: applied.value.type || undefined, source: applied.value.source || undefined }
    let response = await contributionService.listAwards({ ...params, page: requestedPage })
    const lastPage = Math.max(response.pages || 1, 1)
    if (requestedPage > lastPage) response = await contributionService.listAwards({ ...params, page: lastPage })
    receive(Math.max(response.total, response.records.length))
    items.value = response.records; total.value = response.total; pages.value = lastPage; page.value = Math.min(lastPage, requestedPage)
  } catch (e) { error.value = errorText(e); items.value = []; total.value = 0; pages.value = 1 }
  finally { loading.value = false }
}
const memberInput = ref<HTMLInputElement | null>(null)
let memberSearchVersion = 0
function clearSearchResults() {
  memberSearchVersion++
  members.value = []
  memberError.value = ''
  memberLoading.value = false
}
async function searchMembers() {
  if (!canManage.value || memberLoading.value) return
  clearSearchResults()
  const keyword = memberKeyword.value.trim()
  if (!keyword) {
    memberError.value = '请输入姓名、账号或邮箱。'
    memberInput.value?.focus()
    return
  }
  const version = memberSearchVersion
  memberLoading.value = true
  try {
    const results = await userService.list({ keyword, size: 50 })
    if (version !== memberSearchVersion) return
    members.value = results
    if (!results.length) memberError.value = '没有找到匹配成员'
  } catch (e) {
    if (version === memberSearchVersion) memberError.value = errorText(e)
  } finally {
    if (version === memberSearchVersion) memberLoading.value = false
  }
}
function changeType() { award.score = types.find(t => t.value === award.type)?.score || 1 }
async function submitAward() {
  if (!canManage.value || submitting.value) return
  if (!selected.value) { notify.error('请先选择成员'); return }
  if (!Number.isFinite(Number(award.score)) || Number(award.score) <= 0) { notify.error('贡献分值必须大于 0'); return }
  if (!award.reason.trim()) { notify.error('请填写贡献说明'); return }
  if (!window.confirm(`确认给 ${selected.value.realName || selected.value.username} 记录 ${award.score} 分${types.find(t => t.value === award.type)?.label}吗？`)) return
  submitting.value = true
  try {
    await contributionService.award({ userId: selected.value.id, type: award.type, score: Number(award.score), reason: award.reason.trim() })
    award.reason = ''; composer.value?.closeEditor(); notify.success('贡献记录已写入'); await load(1)
  } catch (e) { notify.error(errorText(e)) }
  finally { submitting.value = false }
}
function search() { applied.value = { ...filters, keyword: filters.keyword.trim() }; void load(1) }
function reset() { Object.assign(filters, { keyword: '', type: '', source: 'MANUAL' }); search() }
onMounted(() => load())
const canBrowse = computed(() => ready.value && !error.value && !loading.value && !editing.value)
</script>

<template>
  <section class="page stack folio">
    <DeskHeading title="贡献记录管理" lead="Contribution" accent="Records">
      <template #intro><p class="muted">查询贡献来源，核对成员积分。<span v-if="!loading && !error && canManage && !samples">共 {{ total }} 条记录</span></p></template>

    </DeskHeading>
    <p v-if="!canManage" class="panel">该页面仅向会长及以上开放。</p>
    <template v-else>
      <WorkspaceComposer @toggle="composerToggled" ref="composer" title="补录成员贡献">
        <div class="grid award-composer">
        <section class="panel stack"><h2>选择成员</h2><form class="toolbar" @submit.prevent="searchMembers"><label class="field">姓名、账号或邮箱<input ref="memberInput" v-model="memberKeyword" maxlength="64" @input="clearSearchResults" :aria-invalid="!!memberError && !memberKeyword.trim()" :aria-describedby="memberError ? 'contribution-search-error' : undefined" /></label><button class="secondary" :disabled="memberLoading">{{ memberLoading ? '搜索中…' : '搜索成员' }}</button></form><p v-if="memberError" id="contribution-search-error" role="status">{{ memberError }}</p><div class="member-results stack"><button v-for="member in members" :key="member.id" class="secondary member-option" :aria-pressed="selected?.id === member.id" :disabled="submitting" @click="selected = member"><strong>{{ member.realName || member.username }}</strong> · {{ member.username }}<small>{{ member.email || '未留邮箱' }} · {{ member.departmentName || '未分配部门' }}</small></button></div></section>
        <form class="panel stack" @submit.prevent="submitAward"><div class="toolbar"><h2>记录贡献</h2><button v-if="selected" type="button" class="secondary" :disabled="submitting" @click="selected = null">清除选择</button></div><p v-if="selected">当前成员：<strong>{{ selected.realName || selected.username }}</strong>（ID {{ selected.id }}）</p><p v-else class="muted">先搜索并选择一名成员。</p><label class="field">贡献类型<select v-model="award.type" :disabled="submitting" @change="changeType"><option v-for="item in types" :key="item.value" :value="item.value">{{ item.label }}</option></select></label><label class="field">贡献分值<input v-model.number="award.score" type="number" min="0.01" max="99999999.99" step="0.01" required :disabled="submitting" /></label><label class="field">贡献说明<textarea v-model="award.reason" required maxlength="500" rows="3" :disabled="submitting" /></label><button :disabled="submitting || !selected">{{ submitting ? '提交中…' : '记录贡献' }}</button></form>
      </div>
      </WorkspaceComposer>
      <ExampleBrowser v-if="canBrowse" kind="credits" :active="samples" :real-count="total"
        :busy="submitting || memberLoading" @select="samples = $event" @refresh="load(1)" />
      <section v-show="!canBrowse || !samples" class="panel stack contribution-ledger"><div class="toolbar"><h2>贡献历史</h2><button class="secondary" :disabled="loading" @click="load()">刷新记录</button></div><form class="form-grid" @submit.prevent="search"><label class="field">成员或说明关键词<input v-model="filters.keyword" maxlength="64" /></label><label class="field">类型<select v-model="filters.type"><option value="">全部类型</option><option v-for="item in types" :key="item.value" :value="item.value">{{ item.label }}</option></select></label><label class="field">来源<select v-model="filters.source"><option value="">全部来源</option><option value="MANUAL">手动记录</option><option value="AUTO">自动记录</option><option value="LEGACY">历史记录</option></select></label><div class="actions"><button :disabled="loading">查询</button><button class="secondary" type="button" :disabled="loading" @click="reset">重置</button></div></form>
        <p v-if="error" class="error" role="alert">{{ error }}</p><p v-if="loading" role="status">正在加载记录…</p><div v-else-if="!error" class="stack">
          <button v-if="items.length" type="button" class="secondary summary-switch" :aria-expanded="showSummary" aria-controls="contribution-summary" @click="showSummary = !showSummary">本页按类型汇总</button>
          <section v-if="showSummary && items.length" id="contribution-summary" class="stack" aria-label="本页类型汇总">
            <p class="muted">第 {{ page }} 页共 {{ items.length }} 条，按当前筛选结果计算。</p>
            <dl class="type-summary"><div v-for="row in pageSummary" :key="row.label"><dt>{{ row.label }}</dt><dd>{{ row.count }} 条 · {{ (row.cents / 100).toLocaleString('zh-CN') }} 分</dd></div></dl>
          </section>
          <div class="table-wrap" role="region" aria-label="贡献历史表" tabindex="0"><table><thead><tr><th>成员与贡献</th><th>类型 / 来源</th><th class="score-cell">积分</th><th>记录人 / 时间</th></tr></thead><tbody><tr v-for="item in items" :key="item.id"><td data-label="成员与贡献">{{ item.realName || item.username || item.userId }}<small v-if="item.reason">{{ item.reason }}</small><small v-if="item.departmentName">{{ item.departmentName }}</small></td><td data-label="类型 / 来源">{{ item.typeLabel }}<small>{{ item.sourceLabel }}</small></td><td data-label="积分" class="score-cell"><strong :class="{ credit: Number(item.score) > 0 }">{{ Number(item.score) > 0 ? '+' : '' }}{{ item.score }}</strong></td><td data-label="记录人 / 时间">{{ item.awardedByUsername || '系统' }}<small>{{ formatDateTime(item.createTime) }}</small></td></tr><tr v-if="!items.length"><td colspan="4" class="empty">暂无符合条件的贡献记录。</td></tr></tbody></table></div></div>
        <nav v-if="pages > 1" class="toolbar" aria-label="贡献记录分页"><button class="secondary" :disabled="loading || page <= 1" @click="load(page - 1)">上一页</button><span>第 {{ page }} / {{ pages }} 页</span><button class="secondary" :disabled="loading || page >= pages" @click="load(page + 1)">下一页</button></nav>
      </section>
      <StarterShelf v-if="!samples && !error && !loading && !items.length && !applied.keyword && !applied.type && applied.source === 'MANUAL'"
        heading="贡献说明示例" intro="补录时请写明本人负责的工作和交付成果。以下示例不计入积分。" :rows="contributionExamples"/>
    </template>
  </section>
</template>
<style scoped>
.summary-switch { justify-self: start; }
.type-summary { display: flex; flex-wrap: wrap; gap: .8rem 2rem; margin: 0; }
.type-summary dt { color: var(--muted); font-size: .88rem; }
.type-summary dd { margin: 0; font-weight: 650; }
.member-results { max-height: 20rem; overflow-y: auto; } .member-option { text-align: left; } .member-option[aria-pressed="true"] { outline: 2px solid var(--accent); } small { display: block; }</style>
