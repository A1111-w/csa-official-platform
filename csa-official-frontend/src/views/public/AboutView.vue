<script setup lang="ts">
import Surface from '@/art/Surface.vue'
import { usePanoramaSampling } from './scenes/panorama-sampling'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { renderIntroduction } from '@/lib/association-introduction'
import { publicService, type ContributorVo } from '@/services/public'
import WorkspaceIcon from '@/views/WorkspaceIcon.vue'
import MemberCards from './MemberCards.vue'
import LeadershipList from './LeadershipList.vue'
import PublicSkyHeading from './PublicSkyHeading.vue'
import './activity-actions.css'
import './home/hero-type.css'

const samplePanorama = usePanoramaSampling()

const departments = [
  { name: '项目部', icon: 'departments', description: '围绕校园需求拆分功能，把页面、接口和验证串成可交付的小项目。' },
  { name: '算法部', icon: 'resources', description: '整理分级题单，组织结对讲题和复盘。从数组与二分练到搜索和图论。' },
] as const
const paths = [
  {
    label: '参加竞赛',
    icon: 'competitions',
    title: '找活动、报名、赛后复盘',
    steps: [
      { label: '选一场合适的活动', detail: '在「比赛与活动」切到近期，打开详情确认时间、地点、难度和剩余名额。' },
      { label: '登录并确认报名', detail: '点「报名参加」，登录后会回到该场活动。确认成功后，详情显示「已报名」。需要改期可在截止前取消。' },
      { label: '按题单准备', detail: '有题单的活动可以直接打开原题。结束后从往期列表查看复盘。' },
    ],
    links: [
      { to: '/competitions', label: '浏览活动' },
      { to: '/resources', label: '查找备赛资料' },
    ],
  },
  {
    label: '一起做项目',
    icon: 'departments',
    title: '从一个小功能开始协作',
    steps: [
      { label: '说明你想解决的问题', detail: '准备一句具体的需求、现有进度和你想补齐的部分。第一次参与，先选一个能独立完成的功能。' },
      { label: '了解分工并参加工坊', detail: '在成员名录按「项目部」筛选，了解前端、接口和交付方向。也可以报名组队活动或项目工坊。' },
      { label: '把成果交给队友复核', detail: '和小组定好交付内容，用 Git 提交修改，附上运行步骤和验收条件。' },
    ],
    links: [
      { to: '/contributors', label: '查看成员分工' },
      { to: '/competitions', label: '浏览项目活动' },
    ],
  },
  {
    label: '学习技术',
    icon: 'resources',
    title: '从分级课程到动手练习',
    steps: [
      { label: '从入门找方向', detail: '资源库有 Git、JavaScript、二分查找等公开视频。选一个想学的方向，跟着完成第一个小练习。' },
      { label: '用进阶内容做一件事', detail: '把 Vue 和接口课程用到一页活动清单，或按算法题单练一组双指针、搜索或最短路问题。' },
      { label: '参加工坊或周练', detail: '带上能运行的页面、代码或一道没做出来的题，选对应活动练习并复盘。' },
    ],
    links: [
      { to: '/resources', label: '打开资源库' },
      { to: '/competitions', label: '查看训练活动' },
    ],
  },
] as const

const pathIndex = ref(0)
const chosenPath = computed(() => paths[pathIndex.value]!)
const about = ref('')
const members = ref<ContributorVo[]>([])
const loading = ref(true)
const error = ref('')
let alive = true

const html = computed(() => renderIntroduction(about.value))

async function load() {
  loading.value = true
  error.value = ''
  const [intro, directory] = await Promise.allSettled([publicService.getAbout(), publicService.getContributors()])
  if (!alive) return
  if (intro.status === 'fulfilled') about.value = intro.value
  if (directory.status === 'fulfilled') members.value = directory.value
  if (intro.status === 'rejected' || directory.status === 'rejected') {
    error.value = '部分协会信息加载失败，请重试。'
  }
  loading.value = false
}
onMounted(load)
onUnmounted(() => { alive = false })
</script>

<template>
  <div class="atlas-route">
    <PublicSkyHeading motif="circuit" title="关于 CSA" description="了解协会怎样组织项目、算法训练和交流活动。" />
    <div class="page atlas-body about-spread">
      <div v-if="error" role="alert" class="error toolbar">
        {{ error }}
        <button class="activity-action" type="button" :disabled="loading" @click="load">重试</button>
      </div>
      <section class="about-story" aria-labelledby="association-introduction">
        <div class="section-rule"><h2 id="association-introduction">协会介绍</h2></div>
        <div class="story-body">
          <Surface lazy class="story-image" name="brand/csa-project-lab" @ready="samplePanorama" role="img"
            aria-hidden="false" aria-label="同学围桌讨论开发思路的项目协作场景" />
          <div class="prose" v-html="html" />
        </div>
      </section>
      <section class="about-people" aria-labelledby="association-team">
        <div class="section-rule">
          <h2 id="association-team">协会团队</h2>
          <RouterLink to="/members">查看全部成员 <span aria-hidden="true">↗</span></RouterLink>
        </div>
        <LeadershipList class="about-leadership" show-headlines />
        <MemberCards v-if="members.length" :members="members" />
        <section class="about-departments" aria-labelledby="department-overview-title">
          <h3 id="department-overview-title">部门分工</h3>
          <div class="about-department-list">
            <article v-for="department in departments" :key="department.name" class="about-department">
              <span class="department-icon"><WorkspaceIcon :name="department.icon" /></span>
              <div>
                <h4>{{ department.name }}</h4>
                <p>{{ department.description }}</p>
              </div>
            </article>
          </div>
        </section>
      </section>
      <section class="getting-started" aria-labelledby="getting-started-title">
        <div class="guide-navigation">
          <h2 id="getting-started-title">怎样参与协会？</h2>
          <div class="choices" role="group" aria-label="选择参与方向">
            <button v-for="(path, i) in paths" :key="path.label" class="activity-action" type="button"
              :aria-pressed="pathIndex === i" aria-controls="about-path-detail" @click="pathIndex = i">
              <WorkspaceIcon :name="path.icon" /> {{ path.label }}
            </button>
          </div>
        </div>
        <div id="about-path-detail" class="path-detail" aria-live="polite">
          <h3>{{ chosenPath.title }}</h3>
          <ol>
            <li v-for="step in chosenPath.steps" :key="step.label">
              <strong>{{ step.label }}</strong>
              <p>{{ step.detail }}</p>
            </li>
          </ol>
          <div class="guide-actions">
            <RouterLink v-for="(link, index) in chosenPath.links" :key="link.to" class="activity-action"
              :class="{ 'activity-action--primary': index === 0 }" :to="link.to">
              {{ link.label }} <WorkspaceIcon v-if="index === 0" name="next" />
            </RouterLink>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.about-spread { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(18rem, 1fr); gap: clamp(1.5rem, 3.5vw, 3.6rem) clamp(1.75rem, 5vw, 5.5rem); align-items: start; }
.about-spread > .error { grid-column: 1 / -1; }
.about-story, .about-people { min-width: 0; }
.story-body { margin-top: 1rem; overflow: hidden; border: 1px solid var(--border); border-radius: .9rem; background: var(--surface); }
.story-image { display: block; width: 100%; height: auto; aspect-ratio: 2.4; object-fit: cover; object-position: center 50%; }
.prose { padding: clamp(1rem, 2.5vw, 1.7rem); overflow-wrap: anywhere; }
.prose :deep(p) { margin: 0 0 .95em; line-height: 1.85; color: var(--muted); }
.prose :deep(p:first-child) { font-size: clamp(1rem, 1.36vw, 1.18rem); font-weight: 600; color: var(--text); }
.prose :deep(p:last-child) { margin-bottom: 0; }
.prose :deep(a) { text-decoration: underline; }
.prose :deep(img) { max-width: 100%; height: auto; }
.prose :deep(pre) { overflow: auto; }
.about-leadership { margin-top: 1rem; }
.about-people :deep(.member-grid) { grid-template-columns: 1fr; gap: 0; }
.about-departments { margin-top: clamp(1.35rem, 3vw, 2rem); }
.about-departments h3 { margin-bottom: .65rem; font-size: 1.15rem; }
.about-department-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: .6rem; }
.about-department { display: flex; align-items: start; gap: .75rem; padding: .85rem; border: 1px solid var(--border); border-radius: .7rem; background: var(--surface); }
.department-icon { flex: 0 0 auto; display: grid; place-items: center; width: 2.1rem; height: 2.1rem; background: var(--soft); color: var(--accent); border-radius: .45rem; }
.department-icon :deep(svg) { width: 1.08rem; height: 1.08rem; }
.about-department h4 { font-size: 1rem; }
.about-department p { color: var(--muted); line-height: 1.7; font-size: .88rem; }
.getting-started { grid-column: 1/-1; display: grid; grid-template-columns: minmax(10rem,.57fr) minmax(0,1.43fr); gap: 1.25rem clamp(1.3rem, 4vw, 3rem); padding: clamp(1rem, 2.6vw, 2rem); border: 1px solid var(--border); border-radius: .9rem; background: var(--surface); }
.guide-navigation h2 { font-size: clamp(1.25rem, 1.7vw, 1.55rem); }
.choices { display: grid; gap: .4rem; margin-top: .8rem; }
.choices button { justify-content: start; border-color: transparent; }
.choices button[aria-pressed=true] { color: var(--accent); border-color: var(--border); background: var(--soft); }
.path-detail { min-width: 0; }
.path-detail h3 { margin-bottom: .7rem; font-size: clamp(1.05rem, 1.5vw, 1.25rem); }
.path-detail ol { display: grid; gap: .75rem; margin: 0; padding-inline-start: 1.35rem; }
.path-detail li { padding-inline-start: .2rem; }
.path-detail li::marker { color: var(--accent); font-weight: 700; }
.path-detail li p { color: var(--muted); line-height: 1.65; margin: .15rem 0 0; font-size: .91rem; }
.guide-actions { display: flex; flex-wrap: wrap; gap: .55rem; margin-top: 1rem; }
@media(max-width: 780px) {
  .about-spread, .getting-started { grid-template-columns: minmax(0, 1fr); }
  .choices { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .choices button { justify-content: center; padding-inline: .35rem; font-size: .82rem; white-space: nowrap; }
}
@media(max-width: 520px) { .choices button :deep(svg) { display: none; } }
</style>
