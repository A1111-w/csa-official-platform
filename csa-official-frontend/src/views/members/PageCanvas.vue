<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { coverImage, office, website, type MemberCard, type PageContent } from '@/services/member-pages'
import { personalDocument } from './custom-page'

const ScriptFrame=defineAsyncComponent(()=>import('./ScriptFrame.vue'))
const props = defineProps<{ member: MemberCard, content: Partial<PageContent> | null, preview?: boolean, previewCover?: string, scriptsOff?:boolean }>()
const emit = defineEmits<{ issue:[message:string] }>()
const interactive=computed(()=>!props.scriptsOff && props.content?.mode==='custom' && !!props.content.js?.trim())
watch(interactive,()=>emit('issue',''))
const artwork = computed(() => coverImage(props.content?.theme))
const backdropReady = ref(false)
watch(artwork, () => { backdropReady.value = false })
const display = computed(() => props.content?.name?.trim() || props.member.name)
const mode = computed(() => props.content?.mode || 'template')
const blog = computed(() => website(props.content?.blogUrl))
const source = computed(() => personalDocument(props.content?.html ?? '', props.content?.css ?? ''))
const projects = computed(() => props.content?.projects?.filter(p => p.title.trim()).map(p => ({
  ...p,
  // Only the association's own, locally authored stories have internal links.
  internal: props.member.id < 0 && /^\/(?![\\/])/.test(p.url) ? p.url : '',
  external: website(p.url),
})) ?? [])
</script>

<template>
  <template v-if="mode==='custom'">
    <ScriptFrame v-if="interactive && content?.html?.trim()" class="personal-frame" :class="{ miniature:preview }"
      :title="display + '的自写页面'" :html="content.html" :css="content.css || ''" :js="content.js || ''" @issue="emit('issue',$event)" />
    <iframe v-else-if="content?.html?.trim()" class="personal-frame" :class="{ miniature:preview }"
      sandbox="" referrerpolicy="no-referrer" :title="display + '的自写页面'" :srcdoc="source" />
    <p v-else class="code-empty">输入 HTML，或载入起始代码，开始设计整页。</p>
  </template>
  <article v-else class="folio">
    <header class="portrait" :style="previewCover ? { backgroundImage: 'url(' + previewCover + ')' } : undefined">
      <img :key="artwork" :src="artwork" alt="" class="backdrop"
        :class="{ pending:previewCover && !backdropReady }" @load="backdropReady = true" />
      <div class="byline">
        <p class="office"><span v-if="member.department">{{ member.department }}</span>{{ office(member) }}</p>
        <h1>{{ display }}</h1>
        <p v-if="content?.headline?.trim()" class="lead">{{ content.headline }}</p>
        <p v-else-if="mode==='template'" class="lead">你好，欢迎来到我的个人主页。</p>
        <a v-if="mode==='blog' && blog" class="outbound" :href="blog.href" target="_blank" rel="noopener noreferrer nofollow ugc">
          <span>访问我的博客 <small>{{ blog.host }}</small></span><span aria-hidden="true">↗</span>
        </a>
        <p v-else-if="mode==='blog'" class="lead">{{ preview ? '填写完整网址后，将在这里显示博客入口。' : '博客地址暂时不可用。' }}</p>
      </div>
    </header>
    <div v-if="mode==='template' && (content?.about?.trim() || content?.skills?.length || projects.length)" class="journal">
      <section v-if="content?.about?.trim() || content?.skills?.length">
        <h2>{{ content?.about?.trim() ? '关于我' : '我的兴趣' }}</h2>
        <p v-if="content?.about?.trim()" class="prose">{{ content.about }}</p>
        <ul v-if="content?.skills?.length" class="skills" aria-label="兴趣与技术">
          <li v-for="(skill,i) in content.skills" :key="i">{{ skill }}</li>
        </ul>
      </section>
      <section v-if="projects.length">
        <h2>作品与笔记</h2>
        <ol class="work">
          <li v-for="(item, i) in projects" :key="i">
            <span class="number" aria-hidden="true">0{{ i+1 }}</span>
            <div>
              <h3><RouterLink v-if="item.internal" :to="item.internal">{{ item.title }} <span aria-hidden="true">→</span></RouterLink>
                <a v-else-if="item.external" :href="item.external.href" target="_blank" rel="noopener noreferrer nofollow ugc">{{ item.title }} <span aria-hidden="true">↗</span></a>
                <template v-else>{{ item.title }}</template>
              </h3>
              <p v-if="item.description">{{ item.description }}</p>
              <small v-if="item.external">{{ item.external.host }}</small>
            </div>
          </li>
        </ol>
      </section>
    </div>
    <p v-if="mode==='blog' && blog" class="offsite">博客将在新标签页打开，由 {{ display }} 自行维护。</p>
  </article>
</template>

<style scoped>
.folio { container-type:inline-size; min-width:0; overflow-wrap:anywhere; }
.portrait { position:relative; isolation:isolate; display:flex; align-items:center; min-height:clamp(20rem,32cqw,33rem); color:#fffaf2; background:#101a2a 65% center / cover; overflow:hidden; border-radius:1.25rem; }
.portrait .backdrop,.portrait::after { position:absolute; inset:0; width:100%; height:100%; z-index:-1; }
.portrait .backdrop { object-fit:cover; object-position:65% center; }
.portrait .backdrop.pending { opacity:0; }
@media (prefers-reduced-motion:no-preference) {
  .portrait .backdrop:not(.pending) { transition:opacity .18s ease-out; }
}
.portrait::after { content:''; background:linear-gradient(90deg,#061225ee 0%,#081529ad 35%,#08152940 68%,transparent),linear-gradient(0deg,#06142660,transparent 65%); }
.byline { padding:clamp(1.35rem,5cqw,5rem); width:min(100%,52rem); text-shadow:0 2px 12px #050c1d66; }
.office { display:flex; gap:.9rem; align-items:center; margin:0; color:#f7dfb7; font-weight:600; letter-spacing:.12em; font-size:.92rem; }
.office span { display:inline-flex; align-items:center; gap:.9rem; }
.office span::after { content:''; width:1.5rem; height:1px; background:currentColor; }
.byline h1 { font:700 clamp(2.6rem,7cqw,6rem)/1.16 'Songti SC',STSong,'Noto Serif CJK SC',SimSun,serif; letter-spacing:.045em; margin:.24em 0; color:inherit; }
.byline .lead { max-width:32em; color:#f0f6ff; margin:.8rem 0 0; font-size:clamp(1rem,1.6cqw,1.3rem); line-height:1.7; text-wrap:pretty; }
.journal { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(22rem,100%),1fr)); gap:clamp(1.7rem,6cqw,6rem); margin:clamp(1.7rem,4cqw,4rem) 2cqw 0; }
.journal section { min-width:0; }
.journal h2 { font-size:clamp(1.32rem,2.3cqw,1.85rem); padding-bottom:.7rem; margin:0 0 1.15rem; border-bottom:1px solid var(--border); }
.journal .prose { font-size:1.04rem; white-space:pre-line; line-height:2; margin:0; }
.skills,.work { list-style:none; margin:0; padding:0; }
.skills { display:flex; gap:.45rem; flex-wrap:wrap; margin-top:1.2rem; }
.skills li { padding:.28rem .74rem; border-radius:2rem; background:var(--soft); color:var(--accent); font-size:.87rem; }
.work li { display:grid; grid-template-columns:auto minmax(0,1fr); gap:1rem; }
.work li+li { margin-top:1.4rem; }
.number { color:var(--metal); font:italic 1.45rem/1.2 Georgia,serif; }
.work h3 { font-size:1.1rem; margin:0; }
.work h3 a { display:inline-block; max-width:100%; min-height:44px; padding-block:.55rem; margin-block:-.55rem; }
.work p,.work small,.offsite,.code-empty { margin:.35rem 0 0; color:var(--muted); line-height:1.75; }
.outbound { display:inline-flex; max-width:100%; align-items:center; gap:1.6rem; padding:.78rem 1.35rem; margin-top:2rem; border-radius:.9rem; background:#f7fffc; color:#102b32; font-weight:700; text-shadow:none; text-align:left; }
.outbound small { display:block; font-weight:400; color:#355d64; }
.outbound span:last-child { font-size:1.5rem; }
.offsite,.code-empty { margin-top:1.3rem; text-align:center; }
.personal-frame { display:block; border:0; width:100%; height:100vh; height:100dvh; background:white; }
.miniature { height:clamp(26rem,70svh,62rem); outline:1px solid var(--border); outline-offset:-1px; }
.code-empty { display:grid; place-items:center; min-height:21rem; padding:1.5rem; border:1px dashed var(--border); }
@container (max-width:40rem) {
  .portrait { align-items:flex-end; min-height:18rem; }
  .portrait::after { background:linear-gradient(0deg,#061225ee,#07132788 64%,#08152933); }
  .byline h1 { font-size:2.5rem; }
  .journal { margin-inline:0; }
}
</style>
