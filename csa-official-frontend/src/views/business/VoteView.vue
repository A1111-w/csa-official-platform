<script setup lang="ts">
import ExampleBrowser from '../desk/showcase/ExampleBrowser.vue'
import { useShowcase } from '../desk/showcase/useShowcase'
import StarterShelf from '../desk/StarterShelf.vue'
import { proposals as proposalExamples } from '../desk/starters'
import DeskHeading from '../desk/DeskHeading.vue'
import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/store/useAuthStore'
import { voteService, type ProposalItem } from '@/services/vote'
import { formatDateTime, parseVoteResult } from '@/lib/format'
import WorkspaceComposer from '@/views/WorkspaceComposer.vue'
import { notify } from '@/lib/notify'

const route = useRoute()
const composer = ref<InstanceType<typeof WorkspaceComposer> | null>(null)
const { ready, samples, receive, composerToggled, editing } = useShowcase()
const auth = useAuthStore(), canUse = computed(() => (auth.user?.roleLevel ?? -1) >= 3)
const proposals = ref<ProposalItem[]>([]), loading = ref(false), creating = ref(false), voting = ref<number | null>(null), error = ref('')
const comments = reactive<Record<number, string>>({}), voted = reactive(new Set<number>())
const empty = () => ({ type: 'CODE_DEPLOY', title: '', reason: '' })
const draft = ref(empty())
const types = [{ value: 'CODE_DEPLOY', label: '代码发布' }, { value: 'ACTIVITY', label: '活动决策' }, { value: 'RULE_UPDATE', label: '规则调整' }]
const sorted = computed(() => [...proposals.value].sort((a, b) => String(b.createTime || '').localeCompare(String(a.createTime || ''))))
const issue = ref('')
const phase = ref<'all' | 'open' | 'closed'>('all')
const phases = [{ key: 'all', text: '全部' }, { key: 'open', text: '投票中' }, { key: 'closed', text: '已结束' }] as const
const visibleProposals = computed(() => sorted.value.filter(item => (!issue.value || item.type === issue.value) && (phase.value === 'all' || (phase.value === 'open') === open(item))))
function agreementShare(item: ProposalItem) {
  const tally = parseVoteResult(item.finalResultJson)
  if (!tally) return null
  const total = Number(tally.agree) + Number(tally.reject)
  return total > 0 ? Math.min(100, Math.max(0, 100 * Number(tally.agree) / total)) : null
}
const statusLabel = (status: number) => ['投票中', '已通过', '已否决'][status] || '已结束'
const currentTime = ref(Date.now())
const deadline = (item: ProposalItem) => item.expireTime ? new Date(item.expireTime).getTime() : Infinity
const open = (item: ProposalItem, now = currentTime.value) => item.status === 0 && deadline(item) > now
watch(proposals, (items, _previous, onCleanup) => {
  let timer: ReturnType<typeof setTimeout> | undefined
  function updateTime() {
    clearTimeout(timer)
    const now = Date.now()
    currentTime.value = now
    let next = Infinity
    for (const item of items) {
      const end = deadline(item)
      if (item.status === 0 && end > now && end < next) next = end
    }
    if (Number.isFinite(next)) timer = setTimeout(updateTime, Math.min(next - now, 2147483647))
  }
  updateTime()
  document.addEventListener('visibilitychange', updateTime)
  onCleanup(() => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', updateTime)
  })
}, { immediate: true })
async function load() {
  if (!canUse.value) return
  loading.value = true; error.value = ''
  try { proposals.value = await voteService.list(); receive(proposals.value.length) }
  catch (e) {
    proposals.value = []
    error.value = e instanceof Error ? e.message : '提案加载失败'
  }
  finally { loading.value = false }
}
watch(canUse, allowed => { if (allowed) void load() }, { immediate: true })
watch([loading, () => route?.query?.proposal], ([busy, selected]) => {
  if (!busy && selected) document.querySelector<HTMLElement>('.vote-ledger article[data-focused]')?.focus()
}, { flush: 'post' })
const hasProposalDraft = computed(() => !!(draft.value.title || draft.value.reason || draft.value.type !== 'CODE_DEPLOY'))
function startProposal(index: number) {
  const example = proposalExamples[index]
  if (!example || !canUse.value || creating.value || hasProposalDraft.value) return
  draft.value = { type: example.key, title: example.title, reason: example.text }
  void composer.value?.openEditor()
}
async function create() {
  if (!canUse.value || creating.value) return
  if (!draft.value.title.trim() || !draft.value.reason.trim()) { notify.error('请补全提案标题和理由'); return }
  creating.value = true
  try { await voteService.create({ type: draft.value.type, title: draft.value.title.trim(), reason: draft.value.reason.trim() }); issue.value = ''; phase.value = 'all'; draft.value = empty(); composer.value?.closeEditor(); notify.success('提案已创建'); await load() }
  catch (e) { notify.error(e instanceof Error ? e.message : '提案创建失败') }
  finally { creating.value = false }
}
async function vote(item: ProposalItem, agree: boolean) {
  if (!canUse.value || voting.value !== null || voted.has(item.id) || !open(item, Date.now())) return
  voting.value = item.id
  try { await voteService.submit({ proposalId: item.id, agree, comment: comments[item.id]?.trim() || undefined }); voted.add(item.id); notify.success(agree ? '已提交赞成票' : '已提交反对票'); await load() }
  catch (e) { notify.error(e instanceof Error ? e.message : '投票失败'); await load() }
  finally { voting.value = null }
}
const canBrowse = computed(() => ready.value && !error.value && !loading.value && !editing.value)
</script>

<template>
  <section class="page stack folio"><DeskHeading title="提案中心" lead="Member" accent="Proposals" intro="发起议题、参与投票，查看已结束提案的表决结果。" />
    <div v-if="!canUse" class="panel">提案中心仅向部长及以上角色开放。</div>
    <div v-else class="vote-board">
      <WorkspaceComposer @toggle="composerToggled" ref="composer" title="发起提案">
      <form class="stack" @submit.prevent="create"><div class="form-grid"><label class="field">提案类型<select v-model="draft.type" :disabled="creating"><option v-for="type in types" :key="type.value" :value="type.value">{{ type.label }}</option></select></label><label class="field">提案标题<input v-model="draft.title" :disabled="creating" required maxlength="128" /></label></div><label class="field">背景与理由<textarea v-model="draft.reason" :disabled="creating" maxlength="2000" required rows="4" placeholder="说明背景、风险和预期结果" /></label><div class="actions"><button :disabled="creating">{{ creating ? '提交中…' : '发起提案' }}</button></div></form>
      </WorkspaceComposer>

      <ExampleBrowser v-if="canBrowse" kind="proposals" :active="samples" :real-count="proposals.length"
        :busy="creating || voting !== null" @select="samples = $event" @refresh="load" />
      <section v-show="!canBrowse || !samples" class="vote-ledger stack"  aria-labelledby="vote-ledger-title">
      <div class="toolbar"><h2 id="vote-ledger-title">提案记录</h2><button class="secondary" :disabled="loading" @click="load">刷新</button></div><div class="proposal-controls">
        <div class="view-switch" role="group" aria-label="投票状态"><button v-for="choice in phases" :key="choice.key" class="secondary" :aria-pressed="phase === choice.key" @click="phase = choice.key">{{ choice.text }}</button></div>
        <label class="field">按议题查看<select v-model="issue"><option value="">全部议题（{{ proposals.length }}）</option><option v-for="type in types" :key="type.value" :value="type.value">{{ type.label }}（{{ proposals.filter(item => item.type === type.value).length }}）</option></select></label></div>
      <p v-if="error" class="error" role="alert">{{ error }}</p><p v-if="loading" role="status">正在加载提案…</p>      <div v-else-if="!visibleProposals.length && !error && (issue || phase !== 'all')" class="panel empty">当前筛选下没有提案。<button type="button" class="button-link" @click="issue = ''; phase = 'all'">清除筛选</button></div>
      <article v-for="item in visibleProposals" :data-open="open(item)" :key="item.id" class="panel stack" :data-focused="String(item.id) === route?.query?.proposal || undefined" tabindex="-1"><div class="toolbar"><span class="badge" :data-state="item.status">{{ item.status === 0 && !open(item) ? '已截止' : statusLabel(item.status) }}</span><span class="muted">{{ types.find(t => t.value === item.type)?.label || item.type }}</span></div><h2>{{ item.title }}</h2><p class="reason">{{ item.reason }}</p>
        <p class="muted proposal-time">
          <span>创建于 {{ formatDateTime(item.createTime) }}</span>
          <span v-if="item.expireTime">截止于 {{ formatDateTime(item.expireTime) }}</span>
        </p>
        <div v-if="parseVoteResult(item.finalResultJson)" class="vote-tally">
        <span>赞成 {{ parseVoteResult(item.finalResultJson)?.agree }} 票</span><span>反对 {{ parseVoteResult(item.finalResultJson)?.reject }} 票</span>
        <div v-if="agreementShare(item) != null" aria-hidden="true"><i :style="{ width: agreementShare(item) + '%' }"></i></div>
      </div><template v-if="open(item) && !voted.has(item.id)"><label class="field">投票说明（可选）<textarea v-model="comments[item.id]" maxlength="500" rows="2" :disabled="voting !== null" /></label><div class="actions"><button :disabled="voting !== null" @click="vote(item, true)">赞成</button><button class="secondary" :disabled="voting !== null" @click="vote(item, false)">反对</button></div></template><p v-else-if="voted.has(item.id)" class="success">你的投票已提交。</p><p v-else class="muted">本提案已结束或截止。</p></article>
      </section>
      <StarterShelf v-if="!loading && !error && !proposals.length && !issue && phase === 'all'" heading="提案模板"
        :intro="hasProposalDraft ? '已保留当前草稿，清空内容并恢复默认类型后可选择模板。' : '暂无提案。可从以下示例起草，修改后再发起投票。'"
        :rows="proposalExamples" action="用作草稿" :locked="creating || hasProposalDraft" @pick="startProposal" />
    </div>
  </section>
</template>
<style scoped>.reason{white-space:pre-wrap}</style>
