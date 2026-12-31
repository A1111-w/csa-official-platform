<script setup lang="ts">
import DeskHeading from '../desk/DeskHeading.vue'
import ReviewSamples from '../desk/ReviewSamples.vue'
import { portfolios } from '../desk/portfolios'
import Icon from '../editors/StudioIcon.vue'
import { computed, nextTick, ref, watch } from 'vue'
import { useAuthStore } from '@/store/useAuthStore'
import { resumeService, RESUME_STATUS, isPendingResumeReview, type ResumeReviewListItem, type ResumeReviewDetail, type ResumeReviewStatus } from '@/services/resume'
import { formatDateTime } from '@/lib/format'
import DeskJourney from '../members/journey/DeskJourney.vue'
import ResumeReading from '@/views/ResumeReading.vue'
import MemberAvatar from '@/views/MemberAvatar.vue'
import { notify } from '@/lib/notify'

const auth = useAuthStore(), canReview = computed(() => (auth.user?.roleLevel ?? -1) >= 3)
const status = ref<ResumeReviewStatus>(RESUME_STATUS.PENDING), page = ref(1), pages = ref(1), total = ref(0)
const items = ref<ResumeReviewListItem[]>([]), detail = ref<ResumeReviewDetail | null>(null), reason = ref('')
const loading = ref(false), detailLoading = ref(false), reviewing = ref(false), error = ref('')
// The sample browser has its own data model. It never passes a row to the review service.
const source = ref<'auto' | 'members' | 'samples'>('auto')
const loaded = ref(false)
const showSamples = computed(() => canReview.value && loaded.value && !error.value && !loading.value && !detail.value
  && (source.value === 'samples' || (source.value === 'auto' && status.value === RESUME_STATUS.PENDING && total.value === 0 && !items.value.length)))
function refreshQueue() {
  if (showSamples.value) source.value = 'auto'
  void load()
}
const queueFilter = ref<HTMLSelectElement | null>(null)
const feedbackInput = ref<HTMLTextAreaElement | null>(null)
const rejectionAttempted = ref(false)
const feedbackError = computed(() => {
  if (!rejectionAttempted.value) return ''
  if (!reason.value.trim()) return '驳回时必须填写原因。'
  return reason.value.trim().length > 500 ? '驳回原因不能超过 500 个字符。' : ''
})
const detailTitle = ref<HTMLElement | null>(null)
let detailTrigger: HTMLElement | null = null
function closeDetail() {
  detail.value = null
  void nextTick(() => detailTrigger?.focus())
}
const query = ref('')
const reviewOrder = ref('server')
const orderedItems = computed(() => {
  if (reviewOrder.value === 'server') return items.value
  return [...items.value].sort((a, b) => {
    if (!a.updateTime) return b.updateTime ? 1 : 0
    if (!b.updateTime) return -1
    return a.updateTime.localeCompare(b.updateTime)
  })
})
const visibleReviews = computed(() => {
  const text = query.value.trim().toLocaleLowerCase()
  if (!text) return orderedItems.value
  return orderedItems.value.filter(item =>
    [item.realName, item.username, item.departmentName].some(field => field?.toLocaleLowerCase().includes(text)))
})
const filters: { value: ResumeReviewStatus; label: string }[] = [{ value: RESUME_STATUS.PENDING, label: '待审核' }, { value: RESUME_STATUS.APPROVED, label: '已通过' }, { value: RESUME_STATUS.REJECTED, label: '已驳回' }]
const label = (value: number) => filters.find(f => f.value === value)?.label || '未知'
const name = (item: ResumeReviewListItem) => item.realName || item.username || '未命名成员'
function safeRepository(value: string | null) { try { const url = new URL(value || ''); return url.protocol === 'https:' && !url.username && !url.password ? url.href : '' } catch { return '' } }
let request = 0
let failedPage: number | undefined
async function load(nextPage = failedPage ?? page.value) {
  if (!canReview.value) return
  const id = ++request; loading.value = true; error.value = ''
  try {
    let response = await resumeService.listReviews({ page: nextPage, size: 12, status: status.value })
    if (id !== request) return
    if (nextPage > Math.max(response.pages || 1, 1)) { nextPage = Math.max(response.pages || 1, 1); response = await resumeService.listReviews({ page: nextPage, size: 12, status: status.value }) }
    if (id !== request) return
    failedPage = undefined
    loaded.value = true
    // Stay in the live queue after the reviewer processes the last real record.
    if (source.value === 'auto' && (response.total > 0 || response.records.length)) source.value = 'members'
    items.value = response.records; pages.value = Math.max(response.pages || 1, 1); total.value = response.total; page.value = nextPage
  } catch (e) {
    if (id !== request) return
    // Retry the failed selection, even if the last successful page belonged to another status.
    failedPage = nextPage
    items.value = []
    total.value = 0
    pages.value = 1
    error.value = e instanceof Error && e.message ? e.message : '审核队列加载失败'
  } finally { if (id === request) loading.value = false }
}
watch(canReview, allowed => { if (allowed) void load(1) }, { immediate: true })
async function openDetail(item: ResumeReviewListItem) {
  if (!canReview.value || showSamples.value || detailLoading.value || reviewing.value || !items.value.includes(item)) return
  detailTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null
  detailLoading.value = true; detail.value = null; reason.value = ''; rejectionAttempted.value = false
  try { detail.value = await resumeService.reviewDetail(item.id); reason.value = detail.value.rejectReason || ''; await nextTick(); detailTitle.value?.focus() }
  catch (e) { notify.error(e instanceof Error ? e.message : '详情加载失败') }
  finally { detailLoading.value = false }
}
async function decide(pass: boolean) {
  if (!canReview.value || !detail.value || !isPendingResumeReview(detail.value.status) || reviewing.value) return
  rejectionAttempted.value = !pass
  if (feedbackError.value) {
    void nextTick(() => feedbackInput.value?.focus())
    return
  }
  reviewing.value = true
  try {
    await resumeService.audit({ resumeId: detail.value.id, pass, reason: pass ? undefined : reason.value.trim() })
    detail.value = null; notify.success(pass ? '简历已通过' : '简历已驳回'); await load()
  } catch (e) {
    notify.error(e instanceof Error ? e.message : '审核失败，请刷新详情确认最新状态')
    // Another reviewer may have handled this resume; reload the authoritative state.
    const id = detail.value?.id
    if (id) { try { detail.value = await resumeService.reviewDetail(id) } catch { detail.value = null } }
    await load()
  } finally {
    reviewing.value = false
    if (!detail.value) { await nextTick(); queueFilter.value?.focus() }
  }
}
</script>

<template>
  <section class="page stack folio review-desk">
    <DeskHeading title="简历审核" lead="Résumé" accent="Review" intro="核对项目经历、个人贡献与仓库信息，向成员提供反馈。">
      <button v-if="canReview && !detail" class="secondary" :disabled="loading || detailLoading || reviewing" @click="refreshQueue"><Icon name="refresh"/>刷新队列</button>
    </DeskHeading>
    <div v-if="!canReview" class="panel">该页面仅对部长及以上角色开放。</div>
    <template v-else>
      <div v-if="loaded && !error && !loading && !detail" class="review-source">
        <div role="group" aria-label="简历来源">
          <button type="button" :disabled="detailLoading" :aria-pressed="!showSamples" @click="source = 'members'">
            {{ label(status) }}队列 <b>{{ total }}</b>
          </button>
          <button type="button" :disabled="detailLoading" :aria-pressed="showSamples" @click="source = 'samples'">
            示例简历 <b>{{ portfolios.length }}</b>
          </button>
        </div>
        <p v-if="showSamples" class="review-hint">
          <Icon name="eye"/><span>{{ status === 1 && !total ? '待审核队列为空。' : '' }}以下为虚构示例，仅供预览，不计入审核。</span>
        </p>
      </div>
      <ReviewSamples v-if="showSamples" />
      <div v-show="!detail && !showSamples" class="stack review-queue">
        <div class="panel review-filters">
          <label class="field review-query">搜索本页<input v-model="query" type="search" placeholder="姓名、账号或部门" /></label>
          <label class="field">审核状态 <select ref="queueFilter" v-model.number="status" :disabled="loading || detailLoading || reviewing" @change="detail = null; query = ''; load(1)"><option v-for="filter in filters" :key="filter.value" :value="filter.value">{{ filter.label }}</option></select></label>
          <label class="field">本页审核顺序
          <select v-model="reviewOrder"><option value="server">按队列原序</option><option value="oldest">较早更新优先</option></select>
        </label>
          <div class="actions">
            <span v-if="!loading && !error" class="muted">{{ query.trim() ? '本页匹配 ' + visibleReviews.length + ' 份' : '共 ' + total + ' 份' }}</span>
            <button v-if="query" type="button" class="button-link" @click="query = ''">重置</button>
          </div>
        </div>
        <p v-if="error" class="error" role="alert">{{ error }}</p><p v-if="loading" role="status">正在加载审核队列…</p><div v-else-if="!items.length && !error" class="panel empty">{{ status === RESUME_STATUS.PENDING ? '待审核队列为空。成员提交后，可在这里核对项目经历和仓库，并填写反馈。' : '当前状态下没有简历。' }}</div>
        <div v-else-if="!visibleReviews.length && !error" class="panel empty">本页没有匹配的简历。<button class="button-link" @click="query = ''">清空搜索</button></div>
        <div v-else-if="!error" class="review-inbox">
          <article v-for="item in visibleReviews" :key="item.id" class="review-row">
            <MemberAvatar :name="item.username || name(item)" />
            <div class="row-primary"><h2>{{ name(item) }}</h2><small>{{ item.departmentName || '未分配部门' }}<template v-if="item.updateTime"> · {{ formatDateTime(item.updateTime) }}</template></small><p v-if="item.contentSummary">{{ item.contentSummary }}</p></div>
            <span class="badge review-state" :data-state="item.status">{{ label(item.status) }}</span>
            <button class="secondary" :disabled="detailLoading || reviewing" @click="openDetail(item)">查看详情</button>
          </article>
        </div>
        <nav v-if="!error && !loading && pages > 1" class="toolbar" aria-label="简历分页">
          <button class="secondary" :disabled="page <= 1 || detailLoading || reviewing" @click="load(page - 1)">上一页</button>
          <span>第 {{ page }} / {{ pages }} 页</span>
          <button class="secondary" :disabled="page >= pages || detailLoading || reviewing" @click="load(page + 1)">下一页</button>
        </nav>
        <p v-if="detailLoading" role="status">正在读取完整简历…</p>
      </div>
      <section v-if="detail" class="panel stack review-detail" aria-label="简历详情"><div class="toolbar"><h2 ref="detailTitle" tabindex="-1">{{ name(detail) }} 的简历</h2><button class="secondary" :disabled="reviewing" @click="closeDetail">关闭详情</button></div><span class="badge review-state" :data-state="detail.status">{{ label(detail.status) }}</span><dl class="form-grid"><div><dt>邮箱</dt><dd>{{ detail.email || '—' }}</dd></div><div><dt>学号</dt><dd>{{ detail.studentId || '—' }}</dd></div><div><dt>学院 / 班级</dt><dd>{{ detail.college || '—' }} / {{ detail.className || '—' }}</dd></div><div><dt>部门</dt><dd>{{ detail.departmentName || '—' }}</dd></div></dl>
        <DeskJourney v-if="canReview" :key="detail.id" :owner="detail.applicantId" :name="name(detail)" :content="detail.content || ''"
          :status="label(detail.status)" :repository="detail.gitRepoUrl || ''"/>
        <div class="detail-columns"><section class="reading-body"><h3>简历正文</h3><ResumeReading v-if="detail.content" :content="detail.content" /><p v-else class="muted">未填写正文</p></section><section class="detail-repository"><h3>仓库信息</h3><a v-if="safeRepository(detail.gitRepoUrl)" :href="safeRepository(detail.gitRepoUrl)" target="_blank" rel="noopener noreferrer">打开仓库 ↗</a><p v-else class="muted">未提供有效的 HTTPS 仓库链接。</p><dl class="form-grid"><div><dt>同步状态</dt><dd>{{ detail.gitSyncStatus || 'NOT_SYNCED' }}</dd></div><div><dt>同步分支</dt><dd>{{ detail.gitSyncBranch || '—' }}</dd></div><div><dt>提交版本</dt><dd class="commit">{{ detail.gitSyncCommit || '—' }}</dd></div><div><dt>仓库大小</dt><dd>{{ detail.gitSyncSizeBytes == null ? '—' : `${detail.gitSyncSizeBytes} B` }}</dd></div><div><dt>同步完成</dt><dd>{{ formatDateTime(detail.gitSyncCompletedAt) }}</dd></div></dl><p v-if="detail.gitSyncErrorCode" class="error">仓库同步错误：{{ detail.gitSyncErrorCode }}</p></section></div>
        <template v-if="isPendingResumeReview(detail.status)">
          <label class="field">驳回原因（仅驳回时发送）
            <textarea ref="feedbackInput" v-model="reason" :aria-invalid="!!feedbackError" :aria-describedby="feedbackError ? 'review-feedback-error' : undefined" rows="4" maxlength="500" :disabled="reviewing" placeholder="驳回时必填，请说明需要补充的内容及改进建议" />
          </label>
          <p v-if="feedbackError" id="review-feedback-error" class="error" role="alert">{{ feedbackError }}</p>
          <div class="actions">
            <button :disabled="reviewing" @click="decide(true)">通过审核</button>
            <button class="danger" :disabled="reviewing" @click="decide(false)">驳回并反馈</button>
          </div>
        </template>
        <template v-else><p>审核人：{{ detail.auditorName || detail.auditBy || '—' }} · {{ formatDateTime(detail.auditTime) }}</p><p v-if="detail.rejectReason">驳回原因：{{ detail.rejectReason }}</p></template>
      </section>
    </template>
  </section>
</template>
<style scoped>.commit{overflow-wrap:anywhere}</style>
