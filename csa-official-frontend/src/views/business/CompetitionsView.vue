<script setup lang="ts">
import ExampleBrowser from '../desk/showcase/ExampleBrowser.vue'
import { useShowcase } from '../desk/showcase/useShowcase'
import StarterShelf from '../desk/StarterShelf.vue'
import { events, collaboration } from '../desk/starters'
import DeskHeading from '../desk/DeskHeading.vue'
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/store/useAuthStore'
import { competitionService, type CompetitionItem, type CompetitionDetailItem } from '@/services/competition'
import { userService, type UserDirectoryItem } from '@/services/user'
import { fileService } from '@/services/file'
import { activityDate, activityPhase, activityPhaseLabels, activityTime } from '@/views/public/activity'
import ActivityCover from '@/views/public/ActivityCover.vue'
import { sanitizeHtml } from '@/lib/sanitize-html'
import { notify } from '@/lib/notify'
import { ApiError } from '@/types/api'
import PublicSkyHeading from '@/views/public/PublicSkyHeading.vue'
import WorkspaceComposer from '@/views/WorkspaceComposer.vue'
import WorkspaceIcon from '@/views/WorkspaceIcon.vue'

const route = useRoute()
const { ready, samples, receive, composerToggled, editing, resetSource } = useShowcase()
const auth = useAuthStore()
const dashboard = computed(() => route.path.startsWith('/dashboard'))
const collaborations = computed(() => route.path === '/dashboard/collaborations')
const canManage = computed(() => dashboard.value && !collaborations.value && (auth.user?.roleLevel ?? -1) >= 3)
const recordTotal = ref(0)
const items = ref<CompetitionItem[]>([]), members = ref<UserDirectoryItem[]>([])
const page = ref(1), pages = ref(1), loading = ref(false), saving = ref(false), uploading = ref(false), granting = ref(false), error = ref(''), needsLogin = ref(false)
const empty = () => ({ id: undefined as number | undefined, title: '', content: '', coverImg: '', startTime: '', endTime: '', status: 1 })
const composer = ref<InstanceType<typeof WorkspaceComposer> | null>(null)
const draft = ref(empty()), grantTarget = ref<CompetitionItem | null>(null), editorId = ref<number | null>(null), keyword = ref('')
const canEdit = computed(() => canManage.value || (collaborations.value && (auth.user?.roleLevel ?? 0) >= 1))
const canSave = computed(() => canManage.value || (canEdit.value && draft.value.id != null))
const detail = ref<CompetitionDetailItem | null>(null), detailBusy = ref(false)
const detailHeading = ref<HTMLElement | null>(null)
const presentation = ref<'cards' | 'schedule'>(dashboard.value ? 'schedule' : 'cards')
const schedule = computed(() => {
  function timestamp(item: CompetitionItem) {
    const value = activityTime(item.startTime)
    return Number.isFinite(value) ? value : Infinity
  }
  return [...items.value].sort((a, b) => timestamp(a) - timestamp(b))
})
const dayFormat = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' })
const agendaDays = computed(() => {
  const days = new Map<string, { item: CompetitionItem; time: string }[]>()
  for (const item of schedule.value) {
    const start = activityTime(item.startTime)
    const valid = Number.isFinite(start)
    const date = valid ? dayFormat.format(start) : '日期待定'
    const entry = { item, time: valid ? activityDate(item.startTime, 'time') : '待定' }
    const rows = days.get(date)
    if (rows) rows.push(entry)
    else days.set(date, [entry])
  }
  return [...days]
})
let editTrigger: HTMLElement | null = null
const filteredMembers = computed(() => members.value.filter(m => (m.roleLevel ?? 0) >= 1 && [m.realName, m.username, m.email, m.departmentName].some(v => v?.toLowerCase().includes(keyword.value.trim().toLowerCase()))))
const statuses = [{ value: 0, label: '未发布' }, { value: 1, label: '已发布' }, { value: 2, label: '已结束' }]
const now = ref(Date.now())
let clock: number | undefined
const hasEventDraft = computed(() => !!(draft.value.id || draft.value.title || draft.value.content || draft.value.coverImg
  || draft.value.startTime || draft.value.endTime || draft.value.status !== 1))
async function startEvent(index: number) {
  const template = events[index]
  if (!canManage.value || !template || saving.value || uploading.value || detailBusy.value || hasEventDraft.value) return
  draft.value = { ...empty(), title: template.title, content: template.text, status: 0 }
  await composer.value?.openEditor()
}
function refreshClock() {
  window.clearTimeout(clock)
  now.value = Date.now()
  if (document.hidden) return
  // Refresh the visible schedule at the next start/end boundary without reloading the form.
  const upcoming = [...items.value, draft.value]
    .flatMap(item => [activityTime(item.startTime), activityTime(item.endTime)])
    .filter(time => time > now.value)
  if (upcoming.length) clock = window.setTimeout(refreshClock, Math.min(60000, Math.min(...upcoming) - now.value))
}
watch([items, () => draft.value.startTime, () => draft.value.endTime], refreshClock)
document.addEventListener('visibilitychange', refreshClock)
onUnmounted(() => {
  window.clearTimeout(clock)
  document.removeEventListener('visibilitychange', refreshClock)
})
function statusLabel(item: Pick<CompetitionItem, 'status' | 'startTime' | 'endTime'>) {
  if (item.status == null || item.status === '') return '状态待确认'
  const status = statuses.find(s => s.value === Number(item.status))
  if (status?.value !== 1) return status?.label ?? '状态待确认'
  const phase = activityPhase(item, now.value)
  return status.label + ' · ' + (phase === 'upcoming' ? '未开始' : activityPhaseLabels[phase])
}
function dateInput(value: string | null) {
  const time = activityTime(value)
  // The API expects China Standard Time without an offset, even for editors abroad.
  return Number.isFinite(time) ? new Date(time + 8 * 3600000).toISOString().slice(0, 16) : ''
}
let request = 0
async function load(nextPage = page.value) {
  const id = ++request; loading.value = true; error.value = ''; needsLogin.value = false
  const list = collaborations.value ? competitionService.assigned : dashboard.value ? competitionService.list : competitionService.listPublic
  try {
    let response = await list({ page: nextPage, size: 6 })
    if (nextPage > Math.max(response.pages || 1, 1)) { nextPage = Math.max(response.pages || 1, 1); response = await list({ page: nextPage, size: 6 }) }
    if (id !== request) return
    items.value = response.records
    recordTotal.value = response.total
    if (canManage.value) receive(Math.max(recordTotal.value, items.value.length))
    pages.value = Math.max(response.pages || 1, 1)
    page.value = nextPage
  } catch (e) {
    if (id !== request) return
    items.value = []
    if (!dashboard.value && e instanceof ApiError && (e.status === 401 || e.code === 401)) needsLogin.value = true
    else error.value = e instanceof Error ? e.message : '比赛加载失败'
  } finally { if (id === request) loading.value = false }
}
watch(() => route.path, () => { resetSource(); draft.value = empty(); items.value = []; grantTarget.value = null; detail.value = null; void load(1) }, { immediate: true })
watch(canManage, async allowed => { if (allowed) { try { members.value = await userService.list({ minRoleLevel: 1, size: 120 }) } catch (e) { notify.error(e instanceof Error ? e.message : '成员加载失败') } } }, { immediate: true })
async function openDetail(item: CompetitionItem, edit = false, event?: Event) {
  if (detailBusy.value || (edit && (saving.value || uploading.value))) return
  const source = event?.currentTarget instanceof HTMLElement ? event.currentTarget : document.activeElement
  const trigger = source instanceof HTMLElement ? source : null
  if (edit) editTrigger = trigger
  const batch = request
  const origin = route.path
  const fromDashboard = dashboard.value
  detailBusy.value = true
  let editing = false
  try {
    const result = await (fromDashboard ? competitionService.detail(item.id) : competitionService.detailPublic(item.id))
    if (origin !== route.path || batch !== request) return
    // 列表只有摘要；编辑必须读取全文并再次核对当前权限。
    if (edit) {
      if (result.canEdit !== true) throw new Error('你已无权编辑此比赛，请刷新列表')
      if (result.status == null || ![0, 1, 2, '0', '1', '2'].includes(result.status)) throw new Error('比赛状态未知，请刷新后重试')
      draft.value = { id: result.id, title: result.title, content: result.content || '', coverImg: result.coverImg || '', startTime: dateInput(result.startTime), endTime: dateInput(result.endTime), status: Number(result.status) }
      editing = true
    }
    else {
      detail.value = result
      await nextTick()
      detailHeading.value?.focus()
    }
  } catch (e) { notify.error(e instanceof Error ? e.message : '详情加载失败') }
  finally { detailBusy.value = false }
  if (editing) {
    await nextTick()
    await composer.value?.openEditor()
  }
}
async function closeDetail() {
  const id = detail.value?.id
  detail.value = null
  await nextTick()
  // Switching between the agenda and posters recreates the button.
  const target = document.getElementById('competition-detail-' + id) ?? listHeading.value ?? pageHeading.value
  target?.focus()
}
async function cancelEdit() {
  draft.value = empty()
  composer.value?.closeEditor()
  await nextTick()
  if (editTrigger?.isConnected) editTrigger.focus()
  else if (collaborations.value) listHeading.value?.focus()
  editTrigger = null
}
async function upload(event: Event) {
  const input = event.target as HTMLInputElement; const file = input.files?.[0]; input.value = ''
  if (!file || !canSave.value || saving.value || uploading.value || detailBusy.value) return
  uploading.value = true
  try { draft.value.coverImg = await fileService.uploadCompetitionCover(file, draft.value.id); notify.success('封面已上传') }
  catch (e) { notify.error(e instanceof Error ? e.message : '上传失败') }
  finally { uploading.value = false }
}
const endField = ref<HTMLInputElement | null>(null)
const invalidDates = computed(() => !!draft.value.startTime && !!draft.value.endTime && draft.value.endTime < draft.value.startTime)
async function save() {
  if (!canSave.value || saving.value || uploading.value || detailBusy.value) return
  if (!draft.value.title.trim() || !draft.value.content.trim()) { notify.error('请填写比赛标题与正文'); return }
  if (invalidDates.value) { endField.value?.focus(); return }
  saving.value = true
  try {
    await competitionService.save({
      ...draft.value,
      title: draft.value.title.trim(),
      content: draft.value.content.trim(),
      startTime: draft.value.startTime || null,
      endTime: draft.value.endTime || null,
      coverImg: draft.value.coverImg.trim() || null,
    })
    if (detail.value?.id === draft.value.id) detail.value = null
    draft.value = empty()
    composer.value?.closeEditor()
    editTrigger = null
    notify.success('比赛已保存')
    await load(1)
    if (collaborations.value) {
      await nextTick()
      listHeading.value?.focus()
    }
  }
  catch (e) { notify.error(e instanceof Error ? e.message : '保存失败') }
  finally { saving.value = false }
}
const grantInput = ref<HTMLInputElement | null>(null)
const listHeading = ref<HTMLElement | null>(null)
const pageHeading = ref<HTMLElement | null>(null)
async function chooseCollaborator(item: CompetitionItem) {
  grantTarget.value = item
  editorId.value = null
  keyword.value = ''
  await nextTick()
  grantInput.value?.focus()
}
async function closeGrant() {
  const competitionId = grantTarget.value?.id
  grantTarget.value = null
  await nextTick()
  const trigger = document.getElementById('competition-grant-' + competitionId)
  const destination = trigger ?? listHeading.value ?? pageHeading.value
  destination?.focus()
}
async function grant() {
  if (!grantTarget.value?.canGrant || !editorId.value || granting.value) return
  granting.value = true
  try { await competitionService.grantEditor({ compId: grantTarget.value.id, targetUserId: editorId.value }); editorId.value = null; closeGrant(); notify.success('协作者已授权') }
  catch (e) { notify.error(e instanceof Error ? e.message : '授权失败') }
  finally { granting.value = false }
}
const canBrowse = computed(() => canManage.value && ready.value && !error.value && !loading.value && !needsLogin.value
  && !detail.value && !grantTarget.value && !editing.value)
</script>

<template>
  <section :class="dashboard ? 'page stack folio' : 'atlas-route'">
    <DeskHeading v-if="dashboard" :lead="collaborations ? 'Team' : 'Event'" :accent="collaborations ? 'Events' : 'Board'"
      :intro="collaborations ? '管理受邀协作的比赛。保存后会同步更新已发布的活动。' : '发布赛事、管理比赛日程，邀请成员共同编辑。'">
      <template #title><h1 ref="pageHeading" tabindex="-1">{{ collaborations ? '协作比赛' : '比赛看板' }}</h1></template>
    </DeskHeading>
    <PublicSkyHeading v-else motif="meteors" title="比赛与活动" description="发现比赛、参与训练，在真实项目中共同成长。" />
    <div :class="dashboard ? 'workspace-flow' : 'page atlas-body stack'">
    <WorkspaceComposer @toggle="composerToggled" v-if="canSave" ref="composer" :title="draft.id ? '编辑比赛' : '发布比赛'">
      <form class="stack" @submit.prevent="save"><div class="form-grid"><label class="field">比赛标题<input v-model="draft.title" maxlength="128" :disabled="saving || uploading || detailBusy" required /></label><label class="field">状态<select v-model.number="draft.status" :disabled="saving || uploading || detailBusy"><option v-for="s in statuses" :key="s.value" :value="s.value">{{ s.label }}</option></select></label></div><label class="field">比赛详情<textarea v-model="draft.content" :disabled="saving || uploading || detailBusy" rows="7" required /></label><p class="muted">赛程使用北京时间，发布后会按时间自动更新进度。</p><div class="form-grid"><label class="field">开始时间<input v-model="draft.startTime" :disabled="saving || uploading || detailBusy" type="datetime-local" /></label><label class="field">结束时间<input ref="endField" v-model="draft.endTime" :min="draft.startTime || undefined" :aria-invalid="invalidDates" :aria-describedby="invalidDates ? 'competition-date-error' : undefined" :disabled="saving || uploading || detailBusy" type="datetime-local" /></label></div><p v-if="invalidDates" id="competition-date-error" class="error" role="alert">结束时间不能早于开始时间。</p><label class="field">封面地址<input v-model="draft.coverImg" maxlength="500" :disabled="saving || uploading || detailBusy" /></label><label class="field">上传封面<input type="file" accept="image/jpeg,image/png,image/gif" aria-describedby="cover-hint" :disabled="uploading || saving || detailBusy" @change="upload" /></label><p id="cover-hint" class="muted">支持 JPG、PNG 或 GIF 图片。比赛发布后，访客也能看到封面。</p><ActivityCover v-if="draft.coverImg.trim()" :src="draft.coverImg" class="cover" preview eager /><div class="actions"><button :disabled="saving || uploading || detailBusy">{{ saving ? '保存中…' : draft.id ? '保存修改' : draft.status === 0 ? '保存草稿' : draft.status === 1 ? '发布比赛' : '保存比赛' }}</button><button type="button" class="secondary" :disabled="saving || uploading || detailBusy" @click="cancelEdit">取消 / 清空</button></div></form>
      <details class="draft-preview"><summary>预览当前比赛草稿</summary><div class="draft-body">
      <span class="event-status" :data-status="draft.status">{{ statusLabel(draft) }}</span>
      <h3>{{ draft.title || '尚未填写比赛标题' }}</h3><p>{{ activityDate(draft.startTime) }} 至 {{ activityDate(draft.endTime) }}</p>
      <div v-if="draft.content" class="prose" v-html="sanitizeHtml(draft.content)" /><p v-else>填写比赛详情后可在此预览。</p>
    </div></details>
    </WorkspaceComposer>
    <form v-if="canManage && grantTarget" class="panel stack" @submit.prevent="grant"><h2>协作者授权：{{ grantTarget.title }}</h2><label class="field">搜索成员<input ref="grantInput" v-model="keyword" placeholder="姓名、账号、邮箱或部门" /></label><label class="field">选择协作者<select v-model.number="editorId" required><option :value="null" disabled>请选择</option><option v-for="m in filteredMembers" :key="m.id" :value="m.id">{{ m.realName || m.username }} · @{{ m.username }} · {{ m.departmentName || '未分配部门' }}</option></select></label><p v-if="!filteredMembers.length" class="muted">没有匹配的成员。</p><div class="actions"><button :disabled="granting || !editorId">确认授权</button><button type="button" class="secondary" :disabled="granting" @click="closeGrant">取消</button></div></form>

    <ExampleBrowser v-if="canBrowse" kind="events" :active="samples" :real-count="recordTotal" :busy="saving || uploading || detailBusy"
      @select="samples = $event" @refresh="load(1)" />
    <template v-if="!canBrowse || !samples || !items.length">
    <div v-if="!needsLogin && !error && items.length" class="schedule-bar">
      <h2 ref="listHeading" tabindex="-1">{{ collaborations ? '已获授权' : dashboard ? '已录入的比赛' : '活动安排' }}</h2>
      <div role="group" aria-label="活动展示方式"><button class="secondary" :aria-pressed="presentation === 'cards'" @click="presentation = 'cards'">活动海报</button>
        <button class="secondary" :aria-pressed="presentation === 'schedule'" @click="presentation = 'schedule'">时间表</button></div>
    </div>
    <p v-if="error" class="error" role="alert">{{ error }} <button class="secondary" @click="load()">重试</button></p>
    <div v-if="needsLogin" class="panel"><p>当前服务要求登录后查看比赛。</p><RouterLink class="button" to="/login?redirect=%2Fcompetitions">登录后查看</RouterLink></div>
    <p v-else-if="loading" role="status">正在加载比赛…</p>
    <div v-else-if="!items.length && !error" :class="dashboard ? 'event-empty' : 'panel empty'">
      <template v-if="collaborations">
        <div class="no-assignments panel">
          <WorkspaceIcon name="competitions" />
          <h2>暂时没有协作比赛</h2>
          <p>主办人授权后，你可以在这里编辑活动详情、封面和时间。</p>
          <div class="actions">
            <button class="secondary" @click="load(1)">刷新列表</button>
            <RouterLink class="button" to="/competitions">浏览公开活动</RouterLink>
          </div>
        </div>
        <StarterShelf heading="协作流程" intro="获得授权后，可在这里维护比赛内容。" :rows="collaboration" />
      </template>
      <StarterShelf v-else-if="canManage" heading="比赛与活动模板" :rows="events" action="使用模板"
        :intro="hasEventDraft ? '当前编辑器中已有内容，模板不会覆盖草稿。' : '暂无比赛与活动。选用模板会填入标题和详情，初始状态为未发布。'"
        :locked="saving || uploading || detailBusy || hasEventDraft" @pick="startEvent" />
      <template v-else>暂无比赛与活动。</template>
    </div>
    <section v-else-if="dashboard && presentation === 'schedule' && items.length" class="agenda-days" aria-label="本页活动时间表">
      <section v-for="[date, rows] in agendaDays" :key="date" class="agenda-day">
        <h3>{{ date }}</h3>
        <article v-for="{ item, time } in rows" :key="item.id" class="agenda-entry">
          <strong class="agenda-time">{{ time }}</strong>
          <div class="agenda-copy"><span class="event-status" :data-status="item.status">{{ statusLabel(item) }}</span><h2>{{ item.title }}</h2><p v-if="item.summary">{{ item.summary }}</p></div>
          <div class="actions">
            <button :id="'competition-detail-' + item.id" class="secondary" :disabled="detailBusy" :aria-label="'查看详情：' + item.title" @click="openDetail(item, false, $event)">查看详情</button>
            <button v-if="canEdit && item.canEdit" class="secondary" :disabled="detailBusy || saving || uploading" @click="openDetail(item, true, $event)">编辑</button>
            <button v-if="canManage && item.canGrant" :id="'competition-grant-' + item.id" class="secondary" :disabled="granting" @click="chooseCollaborator(item)">授权协作</button>
          </div>
        </article>
      </section>
    </section>
    <section v-else-if="presentation === 'schedule' && items.length" class="schedule" aria-label="本页活动时间表">
      <p>按本页活动开始时间排列，未定时间置于末尾。</p>
      <ol><li v-for="item in schedule" :key="item.id">
        <p>{{ activityDate(item.startTime) }}</p>
        <div><strong>{{ item.title }}</strong><p>{{ statusLabel(item) }}<template v-if="item.endTime"> · {{ activityDate(item.endTime) }} 结束</template></p></div>
        <button :id="'competition-detail-' + item.id" class="secondary" :disabled="detailBusy" :aria-label="'查看详情：' + item.title" @click="openDetail(item, false, $event)">查看详情</button>
      </li></ol>
    </section>
    <div v-else class="competition-grid">
      <article v-for="item in items" :key="item.id" class="event" :class="{ 'with-cover': item.coverImg }">
        <ActivityCover v-if="item.coverImg" :src="item.coverImg" class="cover" />
        <div class="event-copy">
          <span class="event-status" :data-status="item.status">{{ statusLabel(item) }}</span>
          <h2>{{ item.title }}</h2><p>{{ item.summary || '暂无活动简介' }}</p>
          <dl class="event-dates">
            <div><dt>开始</dt><dd>{{ activityDate(item.startTime) }}</dd></div>
            <div><dt>结束</dt><dd>{{ activityDate(item.endTime) }}</dd></div>
          </dl>
          <div class="actions">
            <button :id="'competition-detail-' + item.id" class="secondary" :disabled="detailBusy" @click="openDetail(item, false, $event)">查看详情</button>
            <button v-if="canEdit && item.canEdit" :disabled="detailBusy || saving || uploading" @click="openDetail(item, true, $event)">编辑</button>
            <button v-if="canManage && item.canGrant" :id="'competition-grant-' + item.id" class="secondary" :disabled="granting" @click="chooseCollaborator(item)">授权协作</button>
          </div>
        </div>
      </article>
    </div>
    <nav v-if="!needsLogin && pages > 1" class="toolbar collection-pagination" aria-label="比赛分页"><button class="secondary" :disabled="page <= 1 || loading" @click="load(page - 1)">上一页</button><span>第 {{ page }} / {{ pages }} 页</span><button class="secondary" :disabled="page >= pages || loading" @click="load(page + 1)">下一页</button></nav>
    <section v-if="detail" class="event-detail" aria-label="比赛详情">
      <div class="section-rule">
        <h2 ref="detailHeading" tabindex="-1">{{ detail.title }}</h2>
        <button class="secondary" @click="closeDetail">关闭详情</button>
      </div>
      <p v-if="detail.startTime || detail.endTime" class="event-period">
        <span v-if="detail.startTime">开始 {{ activityDate(detail.startTime) }}</span>
        <span v-if="detail.endTime">结束 {{ activityDate(detail.endTime) }}</span>
      </p>
      <div class="prose" v-html="sanitizeHtml(detail.content)" />
    </section>
    </template>
    </div>
  </section>
</template>

<style scoped>
.workspace-flow { display: contents; }
.no-assignments { max-width: 26rem; margin: auto; display: grid; justify-items: center; gap: .7rem; }
.no-assignments > svg { width: 3.2rem; height: 3.2rem; padding: .8rem; background: var(--surface); color: var(--gold); border-radius: 50%; }
.no-assignments h2, .no-assignments p { margin: 0; }
.no-assignments p { color: var(--muted); line-height: 1.75; text-wrap: balance; }
.no-assignments .actions { justify-content: center; margin-top: .4rem; }
.schedule-bar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: .8rem; border-bottom: 1px solid var(--border); padding-block: .4rem .9rem; }
.schedule-bar [role=group] { display: flex; gap: .4rem; }
.schedule-bar button[aria-pressed=true] { color: var(--accent); border-color: var(--accent); }
.schedule ol { padding: 0; margin: .5rem 0; list-style: none; }
.schedule li { padding: 1rem .25rem; border-block-start: 1px solid var(--border); display: grid; grid-template-columns: minmax(9rem, .5fr) minmax(0, 1.5fr) auto; gap: .6rem 1rem; align-items: center; overflow-wrap: anywhere; }
.schedule li > p { font-variant-numeric: tabular-nums; color: var(--metal); }
.schedule li div p, .schedule > p { font-size: .85rem; }
.draft-preview { border-block: 1px solid var(--border); padding: .7rem .2rem; }
.draft-preview summary { color: var(--accent); cursor: pointer; }
.draft-body { padding: 1rem; background: var(--surface); display: grid; gap: .45rem; margin-top: .7rem; overflow-wrap: anywhere; }
@media(max-width: 600px) { .schedule li { grid-template-columns: minmax(0,1fr) auto; } .schedule li > p { grid-column: 1/-1; } }
.competition-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 25rem), 1fr)); gap: clamp(1rem, 3vw, 2.5rem); }
.event { display: flex; flex-direction: column; min-width: 0; overflow-wrap: anywhere; border-block: 1px solid var(--border); }
.event-copy { display: grid; gap: .6rem; align-content: center; justify-items: start; padding: 1.1rem .2rem; }
img.cover { width: 100%; height: auto; aspect-ratio: 2 / 1; object-fit: cover; display: block; }
.event-status { display: inline-flex; align-items: center; gap: .45rem; font-size: .8rem; color: var(--muted); }
.event-status::before { content: ''; width: .42rem; height: .42rem; background: currentColor; border-radius: 50%; }
.event-status[data-status='1'] { color: var(--accent); }
.event h2 { font-size: clamp(1.2rem, 2.4vw, 2rem); }
.event h2 + p { margin: 0; }
.event-dates { display: flex; flex-wrap: wrap; gap: .75rem clamp(1rem, 3vw, 3rem); margin: .5rem 0 0; }
.event-dates div { display: grid; gap: .2rem; }
.event-dates dt { font-size: .78rem; color: var(--muted); }
.event-dates dd { margin: 0; font-size: .92rem; font-variant-numeric: tabular-nums; }
.event .actions { margin-top: .6rem; }
.atlas-body .event-detail { border-block: 1px solid var(--border); padding-block: 1.25rem; }
.agenda-copy, .event-detail, .draft-body { min-width: 0; overflow-wrap: anywhere; }
.event-detail .section-rule { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: .75rem; }
.event-detail h2 { min-width: 0; flex: 1 1 10rem; margin: 0; scroll-margin-top: 7rem; }
.event-detail .section-rule button { flex: none; }
.event-period { display: flex; flex-wrap: wrap; gap: .24rem 1.35rem; margin: .65rem 0 0; font-size: .83rem; font-variant-numeric: tabular-nums; color: var(--muted); }
.prose { max-width: 65ch; min-width: 0; margin: 1rem 0 0; line-height: 1.8; overflow-wrap: anywhere; }
.prose :deep(pre) { white-space: pre-wrap; overflow-wrap: anywhere; }
.prose :deep(> :first-child) { margin-top: 0; }
.prose :deep(> :last-child) { margin-bottom: 0; }
@media (min-width: 800px) {
  .event.with-cover:only-child { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); align-items: stretch; }
  .event.with-cover:only-child .cover { height: 100%; min-height: 16rem; max-height: 24rem; }
  .event.with-cover:only-child .event-copy { padding: clamp(1.5rem, 3.25vw, 3.8rem); }
}
</style>
