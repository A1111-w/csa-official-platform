<script setup lang="ts">
import { memberPath, storyFor } from '@/views/members/collection'
import { leadershipTeam } from './public-demo'
defineProps<{ showHeadlines?: boolean }>()
</script>

<template>
  <dl class="association-leadership" :class="{ featured:showHeadlines }">
    <div v-for="member in leadershipTeam" :key="member.name">
      <dt>{{ member.role }}</dt>
      <dd><span aria-hidden="true">{{ member.name.slice(0, 1) }}</span><RouterLink :to="memberPath(member.id)"><strong>{{ member.name }}</strong></RouterLink></dd>
      <dd v-if="showHeadlines" class="headline">{{ storyFor(member.id)?.headline }}</dd>
    </div>
  </dl>
</template>

<style scoped>
.association-leadership a { color:inherit; }
.association-leadership { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .6rem; margin: 0; }
.association-leadership > div { display: grid; grid-template-rows: 1fr auto; gap: .55rem; min-width: 0; border: 1px solid var(--border); border-radius: .8rem; background: color-mix(in srgb, var(--surface) 75%, transparent); padding: .78rem; }
.association-leadership dt { grid-row: 2; color: var(--muted); font-size: .78rem; }
.association-leadership dd { display: flex; align-items: center; gap: .5rem; margin: 0; min-width: 0; font-size: .97rem; overflow-wrap: anywhere; }
.association-leadership dd span { display: grid; place-items: center; flex: 0 0 auto; width: 1.65rem; height: 1.65rem; border: 1px solid var(--border); border-radius: 50%; background: var(--soft); color: var(--accent); font-size: .8rem; }
.association-leadership.featured { grid-template-columns:1fr; gap:0; }
.featured > div { grid-template-columns:auto 1fr; grid-template-rows:auto auto; align-items:center; gap:.22rem .75rem; border:0; border-bottom:1px solid var(--border); padding:.7rem .2rem; border-radius:0; background:none; }
.featured dt { grid-area:1/2; }
.featured dd:first-of-type { grid-area:1/1; }
.featured .headline { grid-column:1/-1; margin-inline-start:2.15rem; font-size:.89rem; line-height:1.7; color:var(--text); }
@media(max-width: 420px) {
  .association-leadership > div { padding: .6rem .55rem; }
  .association-leadership dd { gap: .28rem; font-size: .9rem; }
  .association-leadership dd span { display: none; }
  .featured .headline { margin-inline-start:0; }
}
</style>
