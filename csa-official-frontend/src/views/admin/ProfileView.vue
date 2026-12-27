<script setup lang="ts">
import DeskHeading from '../desk/DeskHeading.vue'
import { computed, nextTick, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { getRoleDescription, getRoleLabel } from '@/lib/access'
import { formatBalance, formatDateTime, resolveAssetUrl } from '@/lib/format'
import { userService } from '@/services/user'
import { resumeService, type ResumeData } from '@/services/resume'
import { useAuthStore } from '@/store/useAuthStore'
import type { UserInfo } from '@/types/user'
import WorkspaceIcon from '@/views/WorkspaceIcon.vue'
import MemberAvatar from '@/views/MemberAvatar.vue'
import { errorText } from './helpers'

const auth = useAuthStore()
const profile = ref<UserInfo | null>(null)
const resume = ref<ResumeData | null>(null)
const loading = ref(false)
const resumeLoading = ref(false)
const error = ref('')
const resumeError = ref('')
const resumeSection = ref<HTMLElement | null>(null)
const showPrivate = ref(false)
const username = computed(() => profile.value?.username || auth.user?.username || '')
const displayName = computed(() => profile.value?.realName?.trim() || username.value)
const level = computed(() => profile.value?.roleLevel ?? auth.user?.roleLevel ?? -1)
const statusNames = ['草稿', '审核中', '已通过', '已驳回']
const resumeExcerpt = computed(() => resume.value?.content?.split(/\r?\n/).map(line => line.replace(/^\s*(?:#{1,6}\s+|[-*>]\s+)/, '').trim()).filter(Boolean).slice(0, 3).join(' · '))
const groups = computed(() => {
  const u = profile.value
  if (!u) return []
  return [
    { name: '联系方式', icon: 'profile' as const, fields: [
      { label: '邮箱', value: u.email, private: true }, { label: '手机号', value: u.phone, private: true },
      { label: 'QQ / 微信', value: u.contact, private: true },
    ] },
    { name: '学籍信息', icon: 'resources' as const, fields: [
      { label: '学院', value: u.college, private: false }, { label: '班级', value: u.className, private: false },
      { label: '学号', value: u.studentId, private: true },
    ] },
  ].map(group => ({ ...group, fields: group.fields.filter(field => field.value?.trim()) })).filter(group => group.fields.length)
})
const hasPrivate = computed(() => groups.value.some(group => group.fields.some(field => field.private)))
async function loadResume(event?: MouseEvent) {
  if (resumeLoading.value) return
  const retryButton = event?.currentTarget
  resumeLoading.value = true
  try {
    resume.value = await resumeService.getMyResume()
    const restoreFocus = !!retryButton && document.activeElement === retryButton
    resumeError.value = ''
    resumeLoading.value = false
    if (restoreFocus) {
      await nextTick()
      resumeSection.value?.querySelector<HTMLAnchorElement>('a')?.focus()
    }
  }
  catch (e) { resumeError.value = errorText(e) }
  finally { resumeLoading.value = false }
}
async function load() {
  loading.value = true
  error.value = ''
  try {
    profile.value = await userService.getInfo()
    if (level.value >= 2) void loadResume()
  } catch (e) { error.value = errorText(e) }
  finally { loading.value = false }
}
onMounted(load)
</script>

<template>
  <section class="page stack folio member-page">
    <DeskHeading title="个人资料" lead="Member" accent="Profile" intro="查看个人信息、联系方式和项目档案。">
      <RouterLink class="button secondary" to="/dashboard/settings"><WorkspaceIcon name="settings" />账户设置</RouterLink>
    </DeskHeading>
    <p v-if="loading" role="status">正在读取个人档案…</p>
    <div v-else-if="error" role="alert" class="panel error">{{ error }} <button class="secondary" @click="load">重新加载</button></div>
    <div v-else-if="profile" class="member-layout">
      <aside class="member-id" aria-label="成员身份">
        <MemberAvatar :name="username" :src="resolveAssetUrl(profile.avatar)" />
        <h2>{{ displayName }}</h2>
        <p v-if="profile.realName && profile.realName.trim() !== username" class="member-handle">@{{ username }}</p>
        <span class="member-role"><span aria-hidden="true"></span>{{ level === 99 ? '超级管理员' : getRoleLabel(level) }}</span>
        <p class="member-description">{{ getRoleDescription(level) }}</p>
        <div v-if="level >= 1 && level <= 4" class="member-links">
          <RouterLink to="/members/studio" class="button secondary">编辑个人主页 ↗</RouterLink>
          <RouterLink v-if="level < 3" to="/dashboard/collaborations" class="button secondary"><WorkspaceIcon name="competitions" />协作比赛</RouterLink>
        </div>
        <dl class="account-ledger">
          <div><dt>用户 ID</dt><dd>#{{ profile.id }}</dd></div>
          <div v-if="profile.balance != null"><dt>账户余额</dt><dd>{{ formatBalance(profile.balance) }}</dd></div>
        </dl>
      </aside>

      <div class="member-content">
        <section id="profile-fields" class="member-details" aria-labelledby="member-fields-heading">
          <div class="member-section-heading"><h2 id="member-fields-heading">联系与学籍</h2>
            <button v-if="hasPrivate" class="secondary" :aria-pressed="showPrivate" aria-controls="member-field-values" @click="showPrivate = !showPrivate">{{ showPrivate ? '隐藏联系方式与学号' : '显示联系方式与学号' }}</button>
          </div>
          <div v-if="groups.length" id="member-field-values" class="record-groups">
            <section v-for="group in groups" :key="group.name" class="record-group">
              <h3>{{ group.name }}</h3>
              <dl><div v-for="field in group.fields" :key="field.label"><dt>{{ field.label }}</dt><dd>{{ field.private && !showPrivate ? '已隐藏' : field.value }}</dd></div></dl>
            </section>
          </div>
          <div v-else class="member-empty"><span class="empty-symbol"><WorkspaceIcon name="profile" /></span><div><strong>暂无登记资料</strong><p>这个账号还没有登记联系方式或学籍信息。</p></div></div>
        </section>
        <section v-if="level >= 2" ref="resumeSection" class="portfolio-leaf" aria-labelledby="profile-resume-title">
          <div class="leaf-copy">
            <div class="section-kicker"><WorkspaceIcon name="resume" /><span>项目档案</span></div>
            <h2 id="profile-resume-title">{{ resume ? '我的项目简历' : '我的简历' }}</h2>
            <div v-if="resumeError" class="resume-load-error">
              <p v-if="resumeLoading" role="status">正在重新读取简历…</p>
              <p v-else role="alert">暂时无法读取简历。{{ resumeError }}</p>
              <button type="button" class="secondary" :aria-disabled="resumeLoading" @click="loadResume">重试</button>
            </div>
            <p v-else-if="resumeLoading" role="status">正在读取简历…</p>
            <template v-else>
              <p>{{ resumeExcerpt || (resume ? '已建立简历，可继续补充项目经历。' : '还没有简历。可以从一个做过的项目写起。') }}</p>
              <small v-if="resume">{{ statusNames[resume.status] || '状态待确认' }}<template v-if="resume.updateTime"> · 最近保存于 {{ formatDateTime(resume.updateTime) }}</template></small>
              <RouterLink class="button" to="/dashboard/resume">{{ resume ? '打开我的简历' : '写第一份简历' }}<span aria-hidden="true">→</span></RouterLink>
            </template>
          </div>
          <div class="folio-art" aria-hidden="true"><div class="folio-back"></div><div class="folio-page"><i></i><i></i><i></i><i></i></div></div>
        </section>
      </div>
    </div>
  </section>
</template>
