<script setup lang="ts">
import DeskHeading from '../desk/DeskHeading.vue'
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { aiService, parseEvaluationCases, type AgentRun, type AiStatus, type DocumentInput, type EvaluationReport, type KnowledgeDocument } from '@/services/ai'
import { useAuthStore } from '@/store/useAuthStore'
import { getRoleLabel } from '@/lib/access'
import { notify } from '@/lib/notify'
import { downloadJson, errorText } from './helpers'

const auth = useAuthStore()
const canUse = computed(() => (auth.user?.roleLevel ?? 0) >= 1)
const canManage = computed(() => (auth.user?.roleLevel ?? 0) >= 3)
const levels = computed(() => [1, 2, 3, 4, 99].filter(level => level <= (auth.user?.roleLevel ?? 0)))
const tab = ref<'ask' | 'knowledge' | 'evaluation'>('ask')
const status = ref<AiStatus | null>(null), documents = ref<KnowledgeDocument[]>([])
const loading = ref(false), loadError = ref('')
const question = ref(''), asking = ref(false), askError = ref('')
const run = ref<(AgentRun & { scopeLabel: string; scopeId?: string }) | null>(null)
const selectedDocument = ref<KnowledgeDocument | null>(null)
watch([question, selectedDocument], () => { askError.value = '' })
const previousAnswer = computed(() => run.value && (asking.value || !!askError.value ||
  run.value.scopeId !== selectedDocument.value?.id || run.value.question !== question.value.trim()))
const generatedReference = ref('')
const draft = reactive<DocumentInput>({ title: '', source: '', content: '', minRoleLevel: 1 })
const saving = ref(false), deleting = ref<string | null>(null), readingFile = ref(false)
const dataset = ref('[]'), evaluating = ref(false), evaluationError = ref('')
const report = ref<EvaluationReport | null>(null)
const evaluatedDataset = ref('[]')
const sampleQuestions = ['Java 学习路径有哪些步骤？', '近期活动的时间和地点？', '怎么找比赛和队友？', '资源库里有什么？']
const seconds = ref(0)
let ticker: ReturnType<typeof setInterval> | undefined
watch(asking, busy => {
  clearInterval(ticker)
  seconds.value = 0
  if (busy) {
    const started = Date.now()
    ticker = setInterval(() => { seconds.value = Math.floor((Date.now()-started)/1000) }, 1000)
  }
})
onUnmounted(() => clearInterval(ticker))
const isLocal = computed(() => status.value?.mode === 'live' && status.value.model.endsWith('本机'))
const sourceRoutes = computed(() => {
  const steps = run.value?.steps.filter(step => step.status === 'success').map(step => step.name) || []
  const links = []
  if (steps.includes('search_competitions')) links.push({path:'/competitions',label:'查看竞赛活动'})
  if (steps.includes('search_resources')) links.push({path:'/dashboard/resources',label:'打开资源库'})
  // These destinations are site-owned. Model output can never set a target URL.
  if (!run.value?.scopeId && steps.includes('workspace_guide')) {
    const q = run.value?.question || ''
    if (/搭建|个人主页|发布主页|作品集/.test(q)) links.push({path:'/members/studio',label:'搭建我的主页'})
    if (/队友|伙伴|组队|搭档/.test(q)) links.push({path:'/members',label:'寻找项目伙伴'})
    if (/加入.*协会|入会|招新|了解协会/.test(q)) links.push({path:'/about',label:'了解怎样参与协会'})
    if (canManage.value && /提案|投票/.test(q)) links.push({path:'/dashboard/vote',label:'查看提案'})
    if (canManage.value && /审核/.test(q)) links.push({path:'/dashboard/resume-reviews',label:'打开审核队列'})
    else if ((auth.user?.roleLevel ?? 0) >= 2 && /简历/.test(q)) links.push({path:'/dashboard/resume',label:'编辑我的简历'})
    if (/功能|工作台|搜索入口/.test(q)) links.push({path:'/dashboard/apps',label:'全部功能'})
  }
  return links
})
const percent = (value: number | null | undefined) => value == null ? 'N/A' : `${(value * 100).toFixed(0)}%`
const modeLabels: Record<string, string> = { offline: '离线摘录', live: '在线模型', unknown: '未知', mixed: '混合模式' }
const modeLabel = (mode: string) => modeLabels[mode] || mode
const reportMetrics = computed(() => report.value ? [
  ['严格通过率', percent(report.value.passRate)], ['文档召回率', percent(report.value.meanRecallAtK)],
  ['MRR', report.value.meanReciprocalRank == null ? 'N/A' : report.value.meanReciprocalRank.toFixed(3)],
  ['工具召回率', percent(report.value.meanToolRecall)], ['关键词覆盖率', percent(report.value.meanAnswerTermCoverage)],
  ['平均耗时', `${report.value.averageLatencyMs.toFixed(0)} ms`],
] : [])
async function load() {
  if (!canUse.value || loading.value) return
  loading.value = true; loadError.value = ''
  try {
    const [nextStatus, nextDocuments] = await Promise.all([aiService.status(), aiService.documents()])
    status.value = nextStatus; documents.value = nextDocuments
  } catch (e) { loadError.value = errorText(e) }
  finally { loading.value = false }
}
async function ask() {
  if (!canUse.value || asking.value || !question.value.trim()) return
  const sender = document.activeElement
  const submittedQuestion = question.value.trim()
  const doc = selectedDocument.value
  const scopeId = doc?.id
  const scopeLabel = doc ? `《${doc.title}》 · ${doc.source || '未标注来源'}` : '普通问答'
  asking.value = true
  askError.value = ''
  try {
    const result = await aiService.run(submittedQuestion, scopeId)
    run.value = { ...result, question: submittedQuestion, scopeId, scopeLabel }
  } catch (e) {
    askError.value = `${scopeLabel}提问失败：${errorText(e)}`
    return
  } finally {
    asking.value = false
  }
  await nextTick()
  const focus = document.activeElement
  if (tab.value === 'ask' && (focus === sender || (sender instanceof HTMLButtonElement && focus === document.body))) answerHeading.value?.focus()
}
const fileError = ref('')
function fillSample() {
  fileError.value = ''
  Object.assign(draft, {
    title: 'Java 学习路径（演示资料）', source: '人工编写的演示资料', minRoleLevel: 1,
    content: 'Java 学习路径：先学习 Java 基础、集合与异常处理，再完成 Spring Boot REST API。数据库阶段学习 MySQL 索引与事务，缓存阶段学习 Redis。最后练习 JUnit 测试、权限控制与 Docker 部署。建议用协会资源管理项目串联这些知识。此文档为演示样例，不代表协会正式教学安排。',
  })
}
async function saveDocument() {
  if (!canManage.value || saving.value || readingFile.value) return
  const payload = { ...draft, title: draft.title.trim(), source: draft.source.trim(), content: draft.content.trim() }
  if (!payload.title || !payload.source || !payload.content) { notify.error('请填写标题、来源和正文'); return }
  saving.value = true
  try {
    const added = await aiService.addDocument(payload)
    documents.value = [added, ...documents.value.filter(doc => doc.id !== added.id)]
    Object.assign(draft, { title: '', source: '', content: '', minRoleLevel: 1 })
    fileError.value = ''
    notify.success('资料已加入知识库')
  } catch (e) { notify.error(errorText(e)) }
  finally { saving.value = false }
}
async function removeDocument(doc: KnowledgeDocument) {
  if (!canManage.value || deleting.value || !window.confirm(`删除“${doc.title}”及其检索分片？`)) return
  deleting.value = doc.id
  try {
    await aiService.removeDocument(doc.id)
    documents.value = documents.value.filter(item => item.id !== doc.id)
    notify.success('资料已删除')
  } catch (e) { notify.error(errorText(e)) }
  finally { deleting.value = null }
}
async function readFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]; input.value = ''
  if (!file || saving.value || readingFile.value) return
  fileError.value = ''
  if (!/\.(md|txt)$/i.test(file.name)) { fileError.value = '请选择扩展名为 .md 或 .txt 的文本文件。'; return }
  if (file.size > 150000) { fileError.value = '文件超过 150 KB，请缩小后重新选择。'; return }
  readingFile.value = true
  try {
    const content = await file.text()
    if (content.length > 30000) throw new Error('文档不能超过 30,000 个字符。')
    draft.title ||= file.name; draft.source ||= file.name; draft.content = content
  } catch (e) { fileError.value = errorText(e) }
  finally { readingFile.value = false }
}
function useExample() {
  const doc = documents.value[0]
  if (!doc) return
  dataset.value = JSON.stringify([{ question: `请介绍${doc.title}`, expectedDocumentIds: [doc.id], expectedTools: ['search_knowledge'], expectedAnswerTerms: [] }], null, 2)
  evaluationError.value = ''
}
async function evaluate() {
  if (!canManage.value || evaluating.value) return
  evaluationError.value = ''
  try {
    const cases = parseEvaluationCases(dataset.value)
    evaluating.value = true; report.value = null
    report.value = await aiService.evaluate(cases)
    evaluatedDataset.value = JSON.stringify(cases)
  } catch (e) { evaluationError.value = errorText(e) }
  finally { evaluating.value = false }
}
function downloadReport() {
  if (report.value) downloadJson({ dataset: JSON.parse(evaluatedDataset.value), report: report.value }, `agent-evaluation-${report.value.id}.json`)
}
const questionField = ref<HTMLTextAreaElement | null>(null)
const answerHeading = ref<HTMLElement | null>(null)
const docQuery = ref('')
const visibleDocuments = computed(() => {
  const term = docQuery.value.trim().toLocaleLowerCase()
  return term ? documents.value.filter(doc => [doc.title, doc.source].some(text => text?.toLocaleLowerCase().includes(term))) : documents.value
})

function questionWithoutGeneratedReference() {
  if (!generatedReference.value) return question.value
  const lines = question.value.split('\n')
  const index = lines.indexOf(generatedReference.value)
  if (index >= 0) lines.splice(index, 1)
  return lines.join('\n')
}
function suggestedText(item: string) {
  const text = questionWithoutGeneratedReference().trimEnd()
  return !text || sampleQuestions.includes(text) ? item : text + '\n' + item
}
async function useSuggestion(item: string) {
  const next = suggestedText(item)
  if (asking.value || next.length > 2000) return
  generatedReference.value = ''
  question.value = next
  await nextTick()
  const field = questionField.value
  field?.focus()
  field?.setSelectionRange(next.length, next.length)
}
function submitFromKeyboard(event: KeyboardEvent) {
  if (event.key !== 'Enter' || (!event.ctrlKey && !event.metaKey) || event.isComposing || event.keyCode === 229) return
  event.preventDefault()
  if (!event.repeat) void ask()
}
function questionFor(doc: KnowledgeDocument) {
  const reference = '《' + doc.title + '》'
  const current = questionWithoutGeneratedReference().trimEnd()
  let line = ''
  if (!current) line = '请结合' + reference + '整理主要内容，并给出相关来源。'
  else if (!current.includes(reference)) line = '请结合' + reference + '回答。'
  return { line, text: [current, line].filter(Boolean).join('\n') }
}
function clearDocument() {
  question.value = questionWithoutGeneratedReference()
  generatedReference.value = ''
  selectedDocument.value = null
  void nextTick(() => questionField.value?.focus())
}
async function useDocument(doc: KnowledgeDocument) {
  const next = questionFor(doc)
  if (asking.value || next.text.length > 2000) return
  selectedDocument.value = doc
  generatedReference.value = next.line
  question.value = next.text
  tab.value = 'ask'
  await nextTick()
  questionField.value?.focus()
}
function chooseTab(value: 'ask' | 'knowledge' | 'evaluation') { tab.value = value }
function tabKey(event: KeyboardEvent) {
  const tabs: ('ask' | 'knowledge' | 'evaluation')[] = canManage.value ? ['ask', 'knowledge', 'evaluation'] : ['ask', 'knowledge']
  const current = tabs.indexOf(tab.value)
  const next = event.key === 'ArrowRight' ? (current + 1) % tabs.length : event.key === 'ArrowLeft' ? (current - 1 + tabs.length) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1
  if (next < 0) return
  event.preventDefault()
  tab.value = tabs[next]!
  document.getElementById(`tab-${tab.value}`)?.focus()
}
onMounted(load)
</script>

<template>
  <section class="page stack folio agent-lab">
    <DeskHeading title="Agent 实验室" lead="Agent" accent="Studio" intro="向小栈提问，查阅协会资料和活动信息。" />
    <p v-if="!canUse" class="panel">会员及以上可使用知识库问答。</p>
    <template v-else>
      <p v-if="loadError" class="error" role="alert">连接失败：{{ loadError }} <button type="button" class="secondary" :disabled="loading" @click="load">重试连接</button></p>
      <nav class="tabs" role="tablist" aria-label="Agent 实验室功能" @keydown="tabKey">
        <button id="tab-ask" role="tab" :aria-selected="tab === 'ask'" aria-controls="panel-ask" :tabindex="tab === 'ask' ? 0 : -1" @click="chooseTab('ask')">问答</button>
        <button id="tab-knowledge" role="tab" :aria-selected="tab === 'knowledge'" aria-controls="panel-knowledge" :tabindex="tab === 'knowledge' ? 0 : -1" @click="chooseTab('knowledge')">知识库</button>
        <button v-if="canManage" id="tab-evaluation" role="tab" :aria-selected="tab === 'evaluation'" aria-controls="panel-evaluation" :tabindex="tab === 'evaluation' ? 0 : -1" @click="chooseTab('evaluation')">评测</button>
      </nav>


      <section v-show="tab === 'ask'" id="panel-ask" role="tabpanel" aria-labelledby="tab-ask" class="stack">
        <article v-if="run" class="panel result-sheet" aria-labelledby="agent-answer-heading">
          <div class="toolbar">
            <div>
              <h2 id="agent-answer-heading" ref="answerHeading" tabindex="-1">{{ previousAnswer ? '上次成功的回答' : '回答' }}</h2>
              <p class="answer-scope muted">{{ run.scopeId ? '限定资料：' : '' }}{{ run.scopeLabel }}</p>
            </div>
            <button class="secondary" type="button" :disabled="asking" @click="questionField?.focus()">编辑问题</button>
          </div>
          <p v-if="run.question" class="muted">{{ run.question }}</p>
          <p class="answer answer-body">{{ run.answer }}</p>
          <div v-if="sourceRoutes.length" class="assistant-links">
            <RouterLink v-for="link in sourceRoutes" :key="link.path" :to="link.path">{{ link.label }} ↗</RouterLink>
          </div>
          <div class="result-notes">
            <details v-if="run.citations.length"><summary>参考来源（{{ run.citations.length }}）</summary>
              <details v-for="(citation, index) in run.citations" :key="`${citation.chunkId}-${index}`"><summary>[{{ index + 1 }}] {{ citation.title }}</summary><p class="answer">{{ citation.text }}</p><p class="muted break-all">{{ citation.source || '未标注来源' }} · 分数 {{ citation.score.toFixed(4) }}</p><small class="break-all">{{ citation.chunkId }}</small></details>
            </details>
            <details><summary>执行轨迹 · {{ run.mode === 'offline' ? '离线摘录' : run.model }} · {{ (run.durationMs / 1000).toFixed(2) }} 秒</summary>
              <ol class="trace"><li v-for="(step, index) in run.steps" :key="index"><div class="toolbar"><strong>{{ step.name }}</strong><small>{{ step.status }} · {{ step.durationMs }} ms</small></div><p class="muted">{{ step.detail }}</p></li></ol><p class="muted">Token 用量：输入 {{ run.promptTokens }} / 输出 {{ run.completionTokens }}</p>
              <small class="muted break-all">Run {{ run.id }}</small>
            </details>
          </div>
        </article>
        <div class="ask-workbench">
          <form class="panel question-desk" @submit.prevent="ask">
            <div class="assistant-title">
              <label for="agent-question"><strong>今天想了解什么？</strong></label>
              <span v-if="status" class="assistant-mode" :class="{ offline:status.mode === 'offline' }">
                {{ isLocal ? status.model : modeLabel(status.mode) }}
              </span>
            </div>
            <div v-if="selectedDocument" class="toolbar selected-source">
              <span>限定资料：{{ selectedDocument.title }} · {{ selectedDocument.source || '未标注来源' }}</span>
              <button type="button" class="secondary" :disabled="asking" @click="clearDocument">取消限定</button>
            </div>
            <textarea ref="questionField" id="agent-question" v-model="question" rows="3" required maxlength="2000"
              :readonly="asking" aria-describedby="ask-help" aria-keyshortcuts="Control+Enter Meta+Enter"
              placeholder="输入问题，例如：初学 Java 可以先看哪份资料？" @keydown="submitFromKeyboard" />
            <p v-if="askError" role="alert" class="error">{{ askError }}</p>
            <div class="ask-submit">
              <small id="ask-help" class="muted">独立单轮问答 <span class="key-hint">· Ctrl / ⌘ + Enter 发送</span></small>
              <small class="muted ask-count">{{ question.length }}/2000</small>
              <button :disabled="asking || !question.trim()">{{ asking ? '正在检索…' : '发送问题' }}</button>
            </div>
            <div v-if="asking" class="assistant-progress"><span role="status">{{ seconds < 3 ? '正在检索资料并整理回答…' : isLocal ? '小栈正在本机整理回答…' : '正在整理回答…' }}</span><small aria-hidden="true">{{ seconds }} 秒</small></div>
          </form>
          <aside class="ask-examples" aria-labelledby="sample-questions-heading">
            <h2 id="sample-questions-heading">示例问题</h2>
            <button v-for="item in sampleQuestions" :key="item" type="button" :disabled="asking || suggestedText(item).length > 2000" @click="useSuggestion(item)">
              <span>{{ item }}</span><span aria-hidden="true">↗</span>
            </button>
          </aside>
        </div>
      </section>
      <section v-show="tab === 'knowledge'" id="panel-knowledge" role="tabpanel" aria-labelledby="tab-knowledge" class="grid">
        <section class="panel stack"><h2>知识资料</h2><p class="muted">仅显示当前身份可以访问的内容。</p><p v-if="loading" role="status">正在加载资料…</p><p v-else-if="!documents.length" class="empty">知识库暂无资料。部长及以上可添加 Markdown 或纯文本。</p><template v-else>
          <label class="field knowledge-search">查找资料<input type="search" v-model="docQuery" placeholder="按标题或来源搜索" /></label>
          <p v-if="!visibleDocuments.length" class="muted" role="status">没有匹配的知识资料。 <button type="button" class="secondary" @click="docQuery = ''">清除搜索</button></p>
          <ul class="document-list stack"><li v-for="doc in visibleDocuments" :key="doc.id"><div class="toolbar"><h3>{{ doc.title }}</h3><button v-if="canManage" class="danger" :disabled="deleting !== null || saving" :aria-label="`删除 ${doc.title}`" @click="removeDocument(doc)">{{ deleting === doc.id ? '删除中…' : '删除' }}</button></div><p class="muted">{{ doc.source || '未标注来源' }} · {{ doc.chunkCount }} 个分片 · Level {{ doc.minRoleLevel }} 起</p><small class="break-all">文档 ID：{{ doc.id }}</small><div><button type="button" class="secondary" :disabled="asking || questionFor(doc).text.length > 2000" @click="useDocument(doc)">围绕这份资料提问</button></div></li></ul></template></section>
        <form v-if="canManage" class="panel stack" @submit.prevent="saveDocument"><div class="toolbar"><h2>添加资料</h2><button type="button" class="secondary" :disabled="saving || readingFile" @click="fillSample">填入演示资料</button></div><p class="muted">保存后自动切片并建立检索索引。演示资料明确标注来源。</p><fieldset class="stack" :disabled="saving || readingFile">
          <label class="field">标题<input id="doc-title" v-model="draft.title" required maxlength="200" /></label><label class="field">来源标注<input id="doc-source" v-model="draft.source" required maxlength="500" placeholder="例如：协会手册 / 文档地址" /></label><label class="field">最低可访问等级<select id="doc-role" v-model.number="draft.minRoleLevel"><option v-for="level in levels" :key="level" :value="level">{{ getRoleLabel(level) }}及以上</option></select></label><label class="field">从本地文本文件填入<input id="doc-file" type="file" accept=".md,.txt" :aria-invalid="!!fileError" :aria-describedby="fileError ? 'doc-file-error' : undefined" @change="readFile" /></label><p v-if="fileError" id="doc-file-error" class="error" role="alert">{{ fileError }}</p><label class="field">正文<textarea id="doc-content" v-model="draft.content" required maxlength="30000" rows="8" /></label><small class="muted">{{ draft.content.length }}/30000</small><button :disabled="!draft.content.trim() || !draft.title.trim() || !draft.source.trim()">{{ saving ? '正在建立索引…' : '加入知识库' }}</button>
        </fieldset></form><div v-else class="panel"><h2>资料维护</h2><p class="muted">部长及以上可添加和删除资料。你可以在问答页检索现有知识。</p></div>
      </section>
      <section v-if="canManage" v-show="tab === 'evaluation'" id="panel-evaluation" role="tabpanel" aria-labelledby="tab-evaluation" class="stack">
        <form class="panel stack" @submit.prevent="evaluate"><div class="toolbar"><h2>让回答接受检验</h2><button type="button" class="secondary" :disabled="evaluating || !documents.length" @click="useExample">生成示例数据集</button></div><p>输入 1–5 条带标注的用例。每条至少填写一项期望文档、工具或答案关键词。</p><p v-if="!documents.length" class="muted">先到知识库添加演示资料，再生成带真实文档 ID 的示例。</p><label class="field">评测数据集 JSON<textarea id="evaluation-dataset" v-model="dataset" class="code-editor" rows="12" spellcheck="false" :disabled="evaluating" /></label><p class="muted">文档召回、MRR、工具召回和关键词覆盖均为规则指标，不代表语义正确性或真实性。未标注的维度显示 N/A，不计入均值。</p><button :disabled="evaluating">{{ evaluating ? '正在执行评测…' : '运行评测' }}</button></form>
        <p v-if="evaluationError" class="error" role="alert">{{ evaluationError }}</p><p v-if="evaluating" class="panel" role="status">正在逐条执行 Agent 并计算规则指标，请等待完成。</p>
        <section v-if="report" class="panel stack" aria-live="polite"><div class="toolbar"><div><h2>评测报告</h2><p class="muted">{{ report.passed }}/{{ report.total }} 条通过 · {{ modeLabel(report.mode) }} · {{ report.evaluatorVersion }}</p></div><button class="secondary" @click="downloadReport">导出 JSON 报告</button></div><div class="metrics"><div v-for="[label, value] in reportMetrics" :key="label"><small>{{ label }}</small><strong>{{ value }}</strong></div></div><div class="table-wrap" role="region" aria-label="评测结果表" tabindex="0"><table><thead><tr><th>问题 / 运行</th><th>结果</th><th>文档召回</th><th>MRR</th><th>工具召回</th><th>关键词覆盖</th><th>耗时</th></tr></thead><tbody><tr v-for="(result, index) in report.results" :key="index"><td>{{ result.question }}<small class="break-all">{{ result.runId || '未产生运行记录' }}</small><p v-if="result.error" class="error">{{ result.error }}</p></td><td>{{ result.passed ? '通过' : '未通过' }}</td><td>{{ percent(result.recallAtK) }}</td><td>{{ result.reciprocalRank == null ? 'N/A' : result.reciprocalRank.toFixed(3) }}</td><td>{{ percent(result.toolRecall) }}</td><td>{{ percent(result.answerTermCoverage) }}</td><td>{{ result.latencyMs }} ms</td></tr></tbody></table></div><small class="break-all">Report {{ report.id }}</small></section>
      </section>
    <details class="lab-readout"><summary>运行详情</summary>
      <div class="metrics"><div><small>运行模式</small><strong>{{ isLocal ? '本机模型' : status ? modeLabel(status.mode) : '待连接' }}</strong></div><div><small>可访问资料</small><strong>{{ loading ? '…' : documents.length }}</strong></div><div><small>检索方式</small><strong>{{ status?.embeddingMode || '待连接' }}</strong></div></div>
      <button class="secondary" type="button" :disabled="loading" @click="load">{{ loading ? '正在刷新…' : '刷新运行状态' }}</button>
      <p v-if="isLocal" class="muted">小栈在协会服务器上运行。模型繁忙时会显示站内检索结果。活动安排请以详情页为准。</p>
      <p v-if="status?.mode === 'offline'" class="muted">当前使用真实知识库检索与原文摘录，不产生模型调用费用。在线模式由后端配置启用。</p>
    </details>
    </template>
  </section>
</template>

<style scoped>
.assistant-title, .assistant-progress, .assistant-links { display:flex; align-items:center; flex-wrap:wrap; justify-content:space-between; gap:.5rem; }
.assistant-mode { display:inline-flex; align-items:center; gap:.45rem; padding:.26rem .7rem; font-size:.76rem; font-weight:560; color:var(--teal); background:var(--wash); border-radius:1rem; }
.assistant-mode::before { content:''; width:.45rem; height:.45rem; background:var(--op-mint,#1cbb93); border-radius:50%; }
.assistant-mode.offline::before { background:var(--quiet); }
.assistant-progress { color:var(--teal); font-size:.84rem; }
.assistant-links { justify-content:flex-start; font-size:.87rem; }
.assistant-links a { background:var(--wash); padding:.38rem .7rem; border-radius:.5rem; }

.answer-scope { margin: .25rem 0 0; font-size: .9rem; overflow-wrap: anywhere; }
.selected-source { gap: .45rem .8rem; flex-wrap: wrap; font-size: .9rem; }
.selected-source span { overflow-wrap: anywhere; }
.metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; margin: 20px 0; }
.metrics > div { border: 1px solid var(--border); background: var(--surface); padding: 14px; border-radius: 12px; }
.metrics small, .metrics strong { display: block; }.metrics strong { font-size: 1.25rem; margin-top: 6px; overflow-wrap: anywhere; }
.tabs { display: flex; flex-wrap: wrap; gap: 6px; }.tabs button { background: transparent; color: var(--text); border: 1px solid var(--border); }.tabs button[aria-selected="true"] { background: var(--accent); color: var(--surface); }
.answer { white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.9; }.break-all { overflow-wrap: anywhere; }
details, .document-list li { border: 1px solid var(--border); border-radius: 12px; padding: 14px; } summary { cursor: pointer; font-weight: 600; }
.trace { padding-left: 22px; }.trace li { padding: 10px 0; }.document-list { list-style: none; padding: 0; }.code-editor { font-family: ui-monospace, monospace; } td small { display: block; margin-top: 8px; }
</style>
