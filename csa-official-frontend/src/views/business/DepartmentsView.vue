<script setup lang="ts">
import ExampleBrowser from '../desk/showcase/ExampleBrowser.vue'
import { useShowcase } from '../desk/showcase/useShowcase'
import StarterShelf from '../desk/StarterShelf.vue'
import { groups as departmentExamples } from '../desk/starters'
import DeskHeading from '../desk/DeskHeading.vue'
import { computed, ref, watch } from 'vue'
import MemberAvatar from '@/views/MemberAvatar.vue'
import { useAuthStore } from '@/store/useAuthStore'
import { deptService, type DeptItem } from '@/services/dept'
import { userService, type UserDirectoryItem } from '@/services/user'
import { getRoleLabel } from '@/lib/access'
import { notify } from '@/lib/notify'

const { ready, samples, receive } = useShowcase()
const auth = useAuthStore(), canManage = computed(() => (auth.user?.roleLevel ?? -1) >= 4)
const departments = ref<DeptItem[]>([]), members = ref<UserDirectoryItem[]>([]), selectedId = ref<number | null>(null)
const loading = ref(false), appointing = ref<number | null>(null), error = ref(''), keyword = ref('')
const selected = computed(() => departments.value.find(d => d.id === selectedId.value))
const leaderMap = computed(() => new Map(members.value.map(m => [m.id, m])))
const eligibleOnly = ref(false)
const memberSearch = ref<HTMLInputElement | null>(null)
function resetFilters() {
  keyword.value = ''
  eligibleOnly.value = false
  memberSearch.value?.focus()
}
const filtered = computed(() => [...members.value].sort((a, b) => (b.roleLevel ?? -1) - (a.roleLevel ?? -1) || a.username.localeCompare(b.username)).filter(m => (!eligibleOnly.value || !restriction(m)) && [m.realName, m.username, m.email, m.departmentName].some(v => v?.toLowerCase().includes(keyword.value.trim().toLowerCase()))))
function restriction(member: UserDirectoryItem) {
  if (member.roleLevel == null || !Number.isFinite(member.roleLevel)) return '角色信息不完整，请刷新后再任命'
  if ((member.roleLevel ?? 0) >= 4) return '会长或 Root 不参与部长任命'
  if (member.roleLevel === 3 && member.departmentId != null && member.departmentId !== selectedId.value) return '已担任其他部门部长，需先卸任'
  if (selected.value?.leaderId === member.id) return '当前负责人'
  return ''
}
async function load() {
  if (!canManage.value) return
  loading.value = true; error.value = ''
  try {
    const [depts, users] = await Promise.all([deptService.list(), userService.list({ size: 150 })])
    departments.value = depts; members.value = users
    receive(depts.length)
    if (!depts.some(d => d.id === selectedId.value)) selectedId.value = depts[0]?.id ?? null
  } catch (e) {
    departments.value = []
    members.value = []
    error.value = e instanceof Error ? e.message : '部门数据加载失败'
  }
  finally { loading.value = false }
}
watch(canManage, allowed => { if (allowed) void load() }, { immediate: true })
async function appoint(member: UserDirectoryItem) {
  if (!canManage.value || loading.value || error.value || !selected.value || appointing.value !== null || restriction(member)) return
  const dept = selected.value
  if (!window.confirm(`确认任命 ${member.realName || member.username} 为 ${dept.name} 部长吗？原部长将卸任。`)) return
  appointing.value = member.id
  try { await deptService.appoint(dept.id, member.id); notify.success('人事任命已生效'); await load() }
  catch (e) { notify.error(e instanceof Error ? e.message : '任命失败') }
  finally { appointing.value = null }
}
</script>

<template>
  <section class="page stack folio"><DeskHeading title="部门人事" lead="People &amp;" accent="Teams" intro="查看部门负责人和成员，管理部长任命。" />
    <div v-if="!canManage" class="panel">部门人事页仅向会长及以上角色开放。</div>
    <template v-else>
      <ExampleBrowser v-if="ready && !loading && !error" kind="teams" :active="samples" :real-count="departments.length"
        :busy="appointing !== null" @select="samples = $event" @refresh="load" />
      <template v-if="!samples || loading || error">
      <div class="toolbar department-count"><span v-if="error" class="muted">未能确认最新负责人</span><div v-else class="dept-stats"><span><b>{{ departments.length }}</b> 个部门</span><span><b>{{ departments.filter(dept => !dept.leaderId).length }}</b> 个待任命</span><span>已载入 <b>{{ members.length }}</b> 名成员</span></div><button class="secondary" :disabled="loading || appointing !== null" @click="load">刷新</button></div><p v-if="error" class="error" role="alert">{{ error }}</p><p v-if="loading" role="status">正在加载部门与成员…</p><StarterShelf v-else-if="!departments.length && !error" heading="部门分工示例"
        intro="暂无部门。以下仅为分工参考，建立实际部门后可在此任命负责人。" :rows="departmentExamples" />
      <div v-if="departments.length" class="department-browser">
        <nav aria-label="部门名录" class="department-list"><h2>部门名录</h2>
          <button v-for="dept in departments" :key="dept.id" type="button" class="secondary" :aria-pressed="selectedId === dept.id" :disabled="appointing !== null" @click="selectedId = dept.id">
            <span>{{ dept.name }}</span><small>{{ dept.leaderId ? (leaderMap.get(dept.leaderId)?.realName || leaderMap.get(dept.leaderId)?.username || ('成员 #' + dept.leaderId)) : '尚无负责人' }}</small>
          </button>
        </nav>
        <section v-if="selected" class="panel stack department-people"><h2>{{ selected.name }} · 部长候选成员</h2>
          <p v-if="selected.intro" class="muted">{{ selected.intro }}</p>
          <label class="field">搜索成员<input ref="memberSearch" v-model="keyword" placeholder="姓名、账号、邮箱或部门" /></label>
        <div class="toolbar">
          <label><input v-model="eligibleOnly" type="checkbox" /> 只看可任命成员</label>
          <span class="muted" role="status">当前显示 {{ filtered.length }} 人</span>
        </div>
        <div class="table-wrap" role="region" aria-label="部门候选成员表" tabindex="0"><table><thead><tr><th>成员</th><th>当前角色</th><th>部门</th><th>任命</th></tr></thead><tbody><tr v-for="member in filtered" :key="member.id"><td data-label="成员"><div class="person-cell"><MemberAvatar :name="member.username" /><span>{{ member.realName || member.username }}<small v-if="member.realName" class="muted">@{{ member.username }}</small></span></div></td><td data-label="当前角色">{{ getRoleLabel(member.roleLevel) }}</td><td data-label="部门">{{ member.departmentName || '未分配' }}</td><td data-label="任命"><span v-if="restriction(member)" class="muted">{{ restriction(member) }}</span><button v-else :disabled="appointing !== null || loading" @click="appoint(member)">{{ appointing === member.id ? '任命中…' : '任命为部长' }}</button></td></tr></tbody></table></div><div v-if="!filtered.length" class="empty">
          <p>{{ !members.length ? '尚未载入成员。' : keyword.trim() ? '没有符合当前搜索条件的成员。' : '当前没有可任命的候选人。' }}</p>
          <button v-if="members.length && (keyword.trim() || eligibleOnly)" type="button" class="secondary" @click="resetFilters">清除筛选</button>
        </div>
          <details><summary>查看任命规则和搜索范围</summary><p>可在本次载入的最多 150 名成员中搜索。任命会同步更新部门归属，原部长卸任。其他部门的部长须先卸任。</p></details>
        </section>
      </div>
      </template>
    </template>
  </section>
</template>
<style scoped>.department-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}.selected{outline:2px solid var(--primary,#2563eb)}</style>
