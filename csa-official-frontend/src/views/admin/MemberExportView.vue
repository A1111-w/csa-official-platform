<script setup lang="ts">
import DeskHeading from '../desk/DeskHeading.vue'
import { computed, reactive, ref } from 'vue'
import { userService } from '@/services/user'
import { useAuthStore } from '@/store/useAuthStore'
import { getRoleLabel } from '@/lib/access'
import { notify } from '@/lib/notify'
import { downloadBlob, errorText } from './helpers'

const auth = useAuthStore()
const canExport = computed(() => (auth.user?.roleLevel ?? 0) >= 4)
const availableColumns = [
  ['realName', '姓名'], ['studentId', '学号'], ['college', '学院'], ['className', '班级'],
  ['phone', '手机号'], ['roleLevel', '角色等级'], ['username', '系统账号'], ['contact', '其他联系方式'],
  ['usedInviteCode', '已用邀请码'], ['createTime', '注册时间'], ['merchantNo', '支付单号'],
] as const
const defaultColumns = () => availableColumns.slice(0, 6).map(([key]) => key) as string[]
const columns = ref(defaultColumns())
const presets = [
  { name: '联络名单', keys: ['realName', 'username', 'phone', 'contact'] },
  { name: '学籍核对', keys: ['college', 'className', 'realName', 'studentId'] },
]
const columnLabels = new Map<string, string>(availableColumns)
const fieldGroups = [
  { title: '身份与学籍', keys: ['realName', 'studentId', 'college', 'className'] },
  { title: '联络与账号', keys: ['username', 'phone', 'contact', 'roleLevel'] },
  { title: '登记与支付', keys: ['createTime', 'usedInviteCode', 'merchantNo'] },
]
// Layout preview only. Real member records are never fetched by the preview.
const previewCells: Record<string,string> = {
  realName:'示例成员', studentId:'示例 001', college:'计算机学院', className:'软件工程 2 班', phone:'1•• •••• ••••',
  roleLevel:'2', username:'demo_member', contact:'示例联系方式', usedInviteCode:'示例邀请码',
  createTime:'2026-09-01', merchantNo:'示例订单',
}
const headerPreview = computed(() => columns.value.map(key => columnLabels.get(key)))
const emptyFilters = () => ({ startDate: '', endDate: '', college: '', className: '', realName: '', studentId: '', roleLevel: '', inviteCode: '' })
const filters = reactive(emptyFilters())
const filterCount = computed(() => Object.values(filters).filter(value => value.trim()).length)
function clearFilters() { Object.assign(filters, emptyFilters()) }
const endDateField = ref<HTMLInputElement | null>(null)
const invalidDateRange = computed(() => !!filters.startDate && !!filters.endDate && filters.startDate > filters.endDate)
const exporting = ref(false)
const textFields = [['college', '学院'], ['className', '班级'], ['realName', '姓名'], ['studentId', '学号'], ['inviteCode', '邀请码']] as const
function reset() { clearFilters(); columns.value = defaultColumns() }
async function exportMembers() {
  if (!canExport.value || exporting.value) return
  if (!columns.value.length) { notify.error('请至少选择一个导出列'); return }
  if (invalidDateRange.value) { endDateField.value?.focus(); return }
  exporting.value = true
  try {
    const file = await userService.exportMembers({
      columns: [...columns.value], startTime: filters.startDate ? `${filters.startDate} 00:00:00` : undefined,
      endTime: filters.endDate ? `${filters.endDate} 23:59:59` : undefined,
      college: filters.college.trim() || undefined, className: filters.className.trim() || undefined,
      realName: filters.realName.trim() || undefined, studentId: filters.studentId.trim() || undefined,
      roleLevel: filters.roleLevel === '' ? undefined : Number(filters.roleLevel), inviteCode: filters.inviteCode.trim() || undefined,
    })
    if (file.type.includes('json')) {
      const data = JSON.parse(await file.text()) as { message?: string }
      throw new Error(data.message || '成员导出失败')
    }
    // A server can commit a 200 before the streaming workbook writer fails.
    // Check the ZIP header and closing record before offering an XLSX download.
    const start = new Uint8Array(await file.slice(0, 4).arrayBuffer())
    const end = new Uint8Array(await file.slice(-65557).arrayBuffer())
    const complete = end.some((byte, at) => byte === 0x50 && end[at + 1] === 0x4b &&
      end[at + 2] === 0x05 && end[at + 3] === 0x06 && at + 22 <= end.length)
    if (start[0] !== 0x50 || start[1] !== 0x4b || start[2] !== 3 || start[3] !== 4 || !complete) {
      throw new Error('导出文件不完整，请重新导出。')
    }
    downloadBlob(file, `CSA-members-${new Date().toISOString().slice(0, 10)}.xlsx`)
    notify.success('成员名单已导出')
  } catch (e) { notify.error(errorText(e)) }
  finally { exporting.value = false }
}
</script>

<template>
  <section class="page stack folio">
    <DeskHeading title="成员名单导出" lead="Member" accent="Export" intro="选择字段与成员范围，核对预览后生成 Excel 名单。" />
    <p v-if="!canExport" class="panel">该页面仅向会长及以上开放。</p>
    <form v-else class="stack" @submit.prevent="exportMembers">

      <fieldset class="panel export-columns" :disabled="exporting"><legend>导出列（已选 {{ columns.length }} 列）</legend><div class="actions" aria-label="导出列预设">
        <button v-for="preset in presets" :key="preset.name" class="secondary" type="button" :aria-pressed="columns.length === preset.keys.length && preset.keys.every(key => columns.includes(key))" @click="columns = [...preset.keys]">{{ preset.name }}</button>
        <button type="button" class="button-link" :disabled="!columns.length" @click="columns = []">清空选择</button>
      </div>
      <div class="export-groups">
        <div v-for="group in fieldGroups" :key="group.title"><h2>{{ group.title }}</h2>
          <label v-for="key in group.keys" :key="key"><input v-model="columns" type="checkbox" :value="key" />{{ columnLabels.get(key) }}</label>
        </div>
      </div>
      <p class="export-note">导出操作会记入审计日志。请只选择本次需要的字段。</p>
      </fieldset>
      <fieldset class="panel export-filters" :disabled="exporting"><legend>筛选条件</legend>
        <div class="filter-overview"><span>{{ filterCount ? '已设置 ' + filterCount + ' 项条件' : '未筛选，将导出全部成员' }}</span><button type="button" class="button-link" :disabled="!filterCount" @click="clearFilters">清除条件</button></div>
        <div class="form-grid">
        <label class="field">开始日期<input v-model="filters.startDate" type="date" /></label><label class="field">结束日期<input ref="endDateField" v-model="filters.endDate" type="date" :min="filters.startDate || undefined" :aria-invalid="invalidDateRange" :aria-describedby="invalidDateRange ? 'export-date-error' : undefined" /></label>
        <p v-if="invalidDateRange" id="export-date-error" role="alert" class="error">结束日期不能早于开始日期。</p>
        <label class="field">角色等级<select v-model="filters.roleLevel"><option value="">全部成员</option><option v-for="level in [0, 1, 2, 3, 4, 5, 99]" :key="level" :value="String(level)">{{ getRoleLabel(level) }} (Level {{ level }})</option></select></label>
        <label v-for="[key, label] in textFields" :key="key" class="field">{{ label }}<input v-model="filters[key]" /></label>
      </div></fieldset>
      <section class="panel export-summary" aria-label="核对并导出">
        <div class="column-preview"><h2>表头预览 · {{ columns.length }} 列</h2>
          <small v-if="columns.length">下方为虚构示例行，不参与导出。</small>
          <div v-if="headerPreview.length" class="sheet-scroll" tabindex="0" aria-label="导出表头，可横向滚动"><table><thead><tr><th v-for="label in headerPreview" :key="label" scope="col">{{ label }}</th></tr></thead>
            <tbody><tr v-if="columns.length"><td v-for="key in columns" :key="key">{{ previewCells[key] }}</td></tr></tbody>
          </table></div>
          <p v-else>尚未选择列。</p>
        </div>
        <div class="actions"><button :disabled="exporting || !columns.length">{{ exporting ? '正在导出…' : '导出 Excel' }}</button><button type="button" class="secondary" :disabled="exporting" @click="reset">重置</button></div>
      </section>
    </form>
  </section>
</template>
