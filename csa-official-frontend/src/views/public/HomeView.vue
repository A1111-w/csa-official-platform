<script setup lang="ts">
import PaintedScene from '@/art/PaintedScene.vue'
import './home/hero-type.css'
import './activity-actions.css'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { excerptText } from '@/lib/format'
import { useAuthStore } from '@/store/useAuthStore'
import { publicService, type CarouselItem, type ContributorVo, type ContributionRankItem } from '@/services/public'
import { competitionService, type ActivityItem } from '@/services/competition'
import HomeHero from './HomeHero.vue'
import { useChapterLight } from './home/chapter-light'
import ActivityCarousel from './home/ActivityCarousel.vue'
import LeadershipList from './LeadershipList.vue'
import PublicSpaceBackdrop from './PublicSpaceBackdrop.vue'
import HomeStarMap from './HomeStarMap.vue'
import MemberCards from './MemberCards.vue'
import { publicDirectory, demoRanking, demoShare } from './public-demo'

const content = ref<HTMLElement | null>(null)
useChapterLight(content)
const auth = useAuthStore()
const loading = ref(true)
const error = ref('')
const about = ref('')
const contributors = ref<ContributorVo[]>([])
const membersLoaded = ref(false)
const carousel = ref<(CarouselItem & { activity?: ActivityItem })[]>([])
const rank = ref<ContributionRankItem[]>([])
const rankIsDemo = ref(false)
const displayedRank = computed(() => rankIsDemo.value ? demoRanking.slice(0, 5) : rank.value)
const largestScore = computed(() => Math.max(0, ...displayedRank.value.map(item => Number(item.score) || 0)))
const displayedMembers = computed(() => (membersLoaded.value
  ? publicDirectory(contributors.value)
  : contributors.value).slice(0, 8))
let alive = true

async function load() {
  loading.value = true
  error.value = ''
  const results = await Promise.allSettled([publicService.getAbout(), publicService.getContributors(), publicService.getCarousel(), publicService.getContributionRank(5)])
  if (!alive) return
  about.value = results[0].status === 'fulfilled' ? results[0].value : ''
  contributors.value = results[1].status === 'fulfilled' ? results[1].value : []
  membersLoaded.value = results[1].status === 'fulfilled'
  const carouselResult = results[2]
  const existing = carouselResult.status === 'fulfilled' ? carouselResult.value : []
  carousel.value = existing
  if (carouselResult.status === 'fulfilled' && existing.length === 0) {
    try {
      const schedule = await competitionService.program()
      if (!alive) return
      carousel.value = schedule.map(activity => ({
        id: activity.id, title: activity.title, imgUrl: activity.coverImg || '', targetUrl: null, activity,
      }))
    } catch {
      if (!alive) return
      error.value = '活动暂时无法加载，可以重新读取首页。'
    }
  }
  rank.value = results[3].status === 'fulfilled' ? results[3].value : []
  rankIsDemo.value = results[3].status === 'fulfilled' && !rank.value.length
  if (results.some(result => result.status === 'rejected')) error.value = '部分首页数据加载失败，下面展示已获取的内容。'
  loading.value = false
}
function score(value: number | string) {
  const points = Number(value)
  return Number.isFinite(points) ? points.toLocaleString('zh-CN', { maximumFractionDigits: 1 }) : String(value)
}
function barWidth(value: number | string) {
  if (rankIsDemo.value) return Number.parseFloat(demoShare(value)) / 100
  const points = Number(value)
  return largestScore.value && Number.isFinite(points) ? Math.max(0, points / largestScore.value) : 0
}
onMounted(() => { void load() })
onUnmounted(() => { alive = false })
</script>

<template>
  <div class="home-view">
    <HomeHero :signed-in="!!auth.user" />

    <PublicSpaceBackdrop class="home-backdrop" />
    <div ref="content" class="page home-content">
      <HomeStarMap />

      <section id="home-activity" class="home-section home-news" aria-labelledby="home-activity-title">
        <div class="section-heading">
          <h2 id="home-activity-title">协会动态</h2>
          <RouterLink to="/competitions">浏览竞赛 <span aria-hidden="true">↗</span></RouterLink>
        </div>
        <div v-if="error" class="home-error error" role="alert">
          <span>{{ error }}</span>
          <button type="button" class="secondary" :disabled="loading" @click="load">重新加载</button>
        </div>
        <p v-if="loading" role="status" class="muted">正在加载协会动态…</p>
        <ActivityCarousel v-else-if="carousel.length" :items="carousel" />
        <p v-else class="empty">暂时没有可展示的协会动态。</p>
      </section>

      <section class="home-overview" aria-labelledby="home-overview-title">
        <div class="overview-copy">
          <div class="section-heading">
            <h2 id="home-overview-title">认识计算机协会</h2>
            <RouterLink to="/about">协会介绍 <span aria-hidden="true">↗</span></RouterLink>
          </div>
          <PaintedScene class="lab-photo" name="project-lab" />
          <p>{{ excerptText(about, 96) || '一起学技术、参加比赛、做项目。协会成员可以在这里分享资料、寻找伙伴和记录实践经历。' }}</p>
        </div>
        <section class="overview-leadership" aria-labelledby="home-leadership-title">
          <h3 id="home-leadership-title">协会团队</h3>
          <LeadershipList />
        </section>
      </section>

      <section class="home-section home-ranking" aria-labelledby="home-ranking-title">
        <div class="section-heading">
          <div><h2 id="home-ranking-title">贡献排行榜</h2><p>{{ rankIsDemo ? '项目部与算法部 · 按贡献占比排序' : '按已记录贡献积分与贡献次数排序' }}</p></div>
          <RouterLink to="/contributors">查看成员名单 <span aria-hidden="true">↗</span></RouterLink>
        </div>
        <div v-if="displayedRank.length" class="table-wrap rank-table" role="region" aria-label="贡献积分表格" tabindex="0">
          <table aria-labelledby="home-ranking-title">
            <thead><tr><th scope="col">排名</th><th scope="col">成员</th><th scope="col">部门</th><th scope="col">贡献次数</th><th scope="col">{{ rankIsDemo ? '贡献占比' : '积分' }}</th></tr></thead>
            <tbody>
              <tr v-for="(item, position) in displayedRank" :key="item.userId">
                <td><span class="rank-number">{{ position + 1 }}</span></td>
                <td>{{ item.realName || item.username || '未命名成员' }}</td>
                <td>{{ item.deptName || '协会协作组' }}</td>
                <td>{{ item.contributionCount }}</td>
                <td>
                  <strong>{{ rankIsDemo ? demoShare(item.score) : score(item.score) }}</strong>
                  <span v-if="largestScore > 0" class="score-bar" aria-hidden="true" :style="{ '--fraction': barWidth(item.score) }"></span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else-if="!loading" class="empty">暂时没有可展示的贡献记录。</p>
      </section>

      <section class="home-section home-members" aria-labelledby="home-members-title">
        <div class="section-heading">
          <h2 id="home-members-title">公开成员</h2>
          <RouterLink to="/members">成员主页 <span aria-hidden="true">↗</span></RouterLink>
        </div>
        <MemberCards :members="displayedMembers" :loading="loading" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.home-view {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto auto;
  isolation: isolate;
  background: var(--bg);
  color: var(--text);
}
.home-backdrop, .home-content { grid-area: 2 / 1; }
.home-content {
  position: relative;
  isolation: isolate;
  display: grid;
  align-items: stretch;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr);
  width: min(var(--atlas-width), calc(100% - 2 * var(--atlas-gutter)));
  max-width: none;
  gap: clamp(1.5rem, 2vw, 2.35rem);
  padding: .5rem 0 clamp(3.5rem, 7vw, 7.5rem);
}
.home-content > :first-child { grid-column: 1 / -1; }
.home-section, .home-overview {
  min-width: 0;
  scroll-margin-top: 105px;
  padding: clamp(1rem, 2.1vw, 2rem);
  border: 1px solid color-mix(in srgb, var(--border) 74%, transparent);
  border-radius: 1.15rem;
  background: linear-gradient(140deg, color-mix(in srgb, var(--surface) 94%, transparent), color-mix(in srgb, var(--surface) 86%, transparent));
  box-shadow: 0 14px 42px #0d27330a;
}
.home-content :is(.home-news, .home-overview) { margin-block-start: .25rem; }
.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: .6rem 1.4rem;
  margin-block-end: 1.2rem;
}
.section-heading h2, .home-overview h2 {
  font-family: var(--home-display-zh);
  font-size: clamp(1.45rem, 2.25vw, 2.2rem);
  font-weight: 700;
  letter-spacing: .025em;
}
.section-heading p { margin-block-start: .2rem; font-size: .875rem; }
.section-heading a { font-size: .9rem; font-weight: 580; }
.section-heading a span { display: inline-block; padding-left: .1rem; transition: transform .2s; }
.section-heading a:hover span { transform: translate(2px, -2px); }
.home-error { display: flex; align-items: center; flex-wrap: wrap; gap: .8rem; margin-block-end: 1rem; }
.home-news { display: flex; flex-direction: column; }
.lab-photo { overflow: hidden; width: 100%; border-radius: .75rem; display: block; }
.lab-photo { object-fit: cover; object-position: 50% 39%; height: clamp(10rem, 15.3vw, 16rem); }
.home-overview { display: flex; flex-direction: column; justify-content: space-between; gap: 1rem; }
.overview-copy p { margin-block-start: 1rem; max-width: 42em; overflow-wrap: anywhere; }
.overview-leadership h3 { margin-bottom: .65rem; font-size: 1.05rem; }
.overview-leadership :deep(.association-leadership > div) { background: transparent; padding: .3rem 0; border: 0; gap: .25rem; }
.overview-leadership :deep(.association-leadership dd) { font-size: .93rem; }
.overview-leadership :deep(.association-leadership dt) { padding-left: 2.15rem; }
.rank-table { font-variant-numeric: tabular-nums; }
.rank-table table { min-width: 26rem; }
.rank-table th, .rank-table td { padding: .85rem .56rem; vertical-align: middle; }
.rank-table th { font-size: .8rem; }
.rank-table td:nth-child(2) { font-weight: 640; max-width: 12em; overflow-wrap: anywhere; }
.rank-table tr > :nth-child(n+4) { text-align: right; }
.rank-table tr > :last-child { min-width: 5rem; }
.rank-table td strong { color: var(--accent); }
.score-bar { position: relative; display: block; height: 3px; margin-block-start: .35rem; background: var(--border); border-radius: 4px; overflow: hidden; }
.score-bar::after { content: ''; position: absolute; inset: 0; background: var(--accent); transform: scaleX(var(--fraction)); transform-origin: left; }
.rank-table tbody tr:last-child td { border-bottom: none; }
.rank-table tbody tr:hover { background: var(--soft); }
.rank-number { display: inline-grid; place-items: center; width: 1.8rem; height: 1.8rem; border: 1px solid var(--border); border-radius: 50%; color: var(--accent); font-weight: 750; }
.rank-table tbody tr:first-child .rank-number { background: var(--accent); color: var(--surface); border-color: var(--accent); }
.home-members { display: flex; flex-direction: column; }
.home-section :deep(.member-grid) { grid-template-columns: repeat(2, minmax(0,1fr)); column-gap: 1.1rem; flex: 1; }
.home-section :deep(.member-card) { padding: .8rem .2rem; gap: .8rem; border-bottom: 0; border-top: 1px solid var(--border); }
.home-section :deep(.member-card p) { display: block; font-size: .81rem; }
.home-section :deep(.member-card h3) { font-size: .98rem; }
.home-section :deep(.member-card .avatar) { width: 42px; height: 42px; }

.home-content :deep(.empty) {
  padding-block: clamp(1.2rem, 2.3vw, 2rem);
  border: 0;
  border-radius: .6rem;
  background: color-mix(in srgb, var(--bg) 48%, transparent);
}
@media (max-width: 980px) {
  .home-content { grid-template-columns: minmax(0, 1fr); }
  .lab-photo { height: auto; aspect-ratio: 2.35; }
}
@media (max-width: 680px) {
  .home-content { gap: 1rem; }
  .section-heading { row-gap: .35rem; column-gap: .8rem; margin-bottom: .95rem; }
  .section-heading p, .section-heading a { font-size: .8rem; }
  .rank-table table { min-width: 18.5rem; font-size: .8rem; }
  .rank-table th { font-size: .74rem; }
  .rank-table th, .rank-table td { padding: .75rem .25rem; }
  .rank-table tr > :last-child { min-width: 3.75rem; }
  .rank-table tr > :nth-child(3) { max-width: 5rem; }
  .rank-number { width: 1.55rem; height: 1.55rem; }
  .home-section :deep(.member-grid) { column-gap: .65rem; }
  .home-section :deep(.member-card) { padding: .7rem 0; gap: .48rem; }
  .home-section :deep(.member-card .avatar) { width: 2rem; height: 2rem; font-size: .9rem; }
  .home-section :deep(.member-card p) { font-size: .74rem; }
}
@media (max-width: 420px) {
  .overview-leadership :deep(.association-leadership dt) { padding-left: 0; }
}
@media (max-width: 370px) {
  .home-section :deep(.member-card) { display: grid; align-content: start; }
  .home-ranking { padding-inline: .75rem; }
  .rank-table { scrollbar-width: thin; }
  .rank-table table { min-width: 16.65rem; }
  .rank-table th, .rank-table td { font-size: .73rem; padding-inline: .19rem; }
}
/* The chapter light tracks the heading's own width. All text, data,
   controls and tab stops keep their native layout throughout the pass. */
@media (prefers-reduced-motion: no-preference) {
  .section-heading h2 { position: relative; }
  .section-heading h2::before, .section-heading h2::after {
    content: '';
    position: absolute;
    pointer-events: none;
    opacity: var(--light, 0);
    left: 0;
    bottom: -.27rem;
  }
  .section-heading h2::before {
    width: 100%;
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--accent) 47%, var(--metal));
    transform: scaleX(var(--pass, 0));
    transform-origin: 0 50%;
  }
  .section-heading h2::after {
    width: .82rem;
    height: .82rem;
    left: calc(100% * var(--pass, 0));
    transform: translate(-50%, 46%);
    background: var(--metal);
    clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);
  }
  .score-bar::before {
    content: '';
    position: absolute;
    inset: 0 auto 0 0;
    z-index: 1;
    width: calc(100% * var(--fraction));
    pointer-events: none;
    background: linear-gradient(95deg, transparent 40%, #fff7c9 50%, transparent 60%) no-repeat;
    background-size: 260% 100%;
    background-position: calc(100% - 100% * var(--scan, 0)) 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .section-heading a span { transition: none; }
}
</style>
