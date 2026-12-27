// This deployment includes member studios and a floating assistant newer than the source archive.
// Compile the normal Vue route against the exact, pinned vendor modules of that release.
// The baseline modules are immutable and are never edited or exported to a second Vue app.
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'
import fs from 'node:fs'
import path from 'node:path'
import { URL, fileURLToPath } from 'node:url'
import process from 'node:process'
import console from 'node:console'
import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'

const root = fileURLToPath(new URL('../', import.meta.url))
const base = path.resolve(process.argv[2] || '../csa-baselines/20261227T115150Z-9185de64')
const out = path.resolve(process.argv[3] || '../release/web')
const sha = buffer => createHash('sha256').update(buffer).digest('hex')
const stamp = sha(fs.readFileSync(path.join(base,'web/index.html')))
const oldRoute = 'DashboardView-DkVm43Kd.js'
const agentRoute = 'AgentView-BdHCrZho.js'
const resumeRoute = 'ResumeView-X4Qc6eXP.js'
const bannersRoute = 'CarouselsView-BKM0TXHS.js'
const app = 'index-Cn-5ZXk4.js'
const runtime = 'runtime-core.esm-bundler-VNB95jFr.js'
const reactivity = 'reactivity.esm-bundler-DNsiwwB5.js'
const auth = 'useAuthStore-B7bsEA-t.js'
const manifest = fs.readFileSync(path.join(base,'assets.json'),'utf8')
function check(value, reason) { if (!value) throw Error(reason) }
check(sha(manifest) === '7809e6eb9224561e9afba082993aa85f2239452e6bfb2dbb761bd2824884eb52','Unexpected asset manifest')
const assets = JSON.parse(manifest)
const web = path.join(base, 'web')
const copyList = fs.readdirSync(web,{recursive:true,encoding:'utf8'})
  .map(name=>name.replaceAll('\\','/'))
  .filter(name=>!name.startsWith('assets/') && fs.lstatSync(path.join(web,name)).isFile())
  .concat(assets).sort()
const tree = copyList.map(name=>name+' '+sha(fs.readFileSync(path.join(web,name)))).join('\n')
check(sha(tree) === '4a4280416b75254f13989bbdffb4284d43584a55591cfab77d6852643b1cfea7', 'Incompatible baseline files')
check(stamp === '7bf86b1170dcfeb8fb6e7848cec8b88e7dd8c745de610488df08d5f4980f78a5', 'Unexpected host release. Recheck host exports before rebuilding.')
check(path.basename(out)==='web' && !out.startsWith(base + path.sep) && !out.startsWith(root + 'src')
      && !out.startsWith('/srv/orbit/') && !(fs.existsSync(out) && fs.lstatSync(out).isSymbolicLink()),
      'Choose a separate output directory ending in web.')
const host = name => path.join(base,'web/assets',name)
check(sha(fs.readFileSync(host(oldRoute)))==='23b6bc0df01e4e946d0c49a5082c92b9df760cb4f43af4138d74a15ce6546989', 'Unknown dashboard release')
check(sha(fs.readFileSync(host(app)))==='e291c9164b25bd2ffdf16c16e8176bf1c1c5403cd88d1f8bff09ea4cf233ecd8', 'Unknown application release')
check(sha(fs.readFileSync(host(agentRoute)))==='9d01d60e47e543e749ca671e6b06bc2585501561b2b6137d7382938b6f77eebe', 'Unknown agent release')
check(sha(fs.readFileSync(host(resumeRoute)))==='eb6174c2be2436fb36642fcbaa418dd7146afc56081a5fddffaf53dcc35d18f4', 'Unknown resume release')
check(sha(fs.readFileSync(host(bannersRoute)))==='e9841b9a5e9e52bff6769ac586fa04820a7af60456a939b5ca9fbf33fe67b270', 'Unknown carousel release')
function bindings(file, names) {
  const source = fs.readFileSync(host(file),'utf8')
  const exported = source.slice(source.lastIndexOf('export{')+7).split('}')[0].split(',').map(pair=>pair.split(' as ').at(-1))
  const aliases = Object.entries(names).map(([name,key])=>{
    check(exported.includes(key), 'Missing '+name+' in '+file)
    return key+' as '+name
  })
  return 'export {' + aliases.join(',') + '} from "host/'+file+'";\n'
}
// Keep the released instrument's focus bus shared with the portrait music player.
const instrument='sound-gT115Kdu.js'
check(sha(fs.readFileSync(host(instrument)))==='2796d90943c5dc4ddb8d61572405305e5a2015646861b16833f6d94a50b4e324','Unknown instrument module')
const bridge = {
  '@/views/members/scenes/sound': bindings(instrument,{strikeKey:'n',useSound:'r'}),
  vue: bindings(runtime, {
    openBlock:'E',withCtx:'F',withDirectives:'I',watch:'N',renderList:'O',onUnmounted:'T',onBeforeUnmount:'S',
    createElementVNode:'a',nextTick:'b',createElementBlock:'c',createTextVNode:'d',createVNode:'f',computed:'i',
    defineComponent:'m',createBlock:'o',createCommentVNode:'s',Fragment:'t',createStaticVNode:'u',onMounted:'w',
    h:'h',mergeProps:'y',renderSlot:'k',resolveComponent:'A',useModel:'M',mergeModels:'v',Teleport:'n',
  }) + bindings(reactivity,{
    ref:'_',shallowRef:'x',unref:'k',normalizeClass:'at',toDisplayString:'ct',normalizeStyle:'ot',reactive:'g',
  }) + bindings(app,{withKeys:'G',withModifiers:'K',vModelText:'U',vModelSelect:'H',vModelCheckbox:'B',vShow:'W'}),
  'vue-router': bindings(app,{RouterLink:'I',useRoute:'L',useRouter:'R'}),
  '@/lib/notify': bindings(app,{notify:'t'}),
  '@/lib/axios': bindings(auth,{default:'r'}),
  '@/store/useAuthStore': bindings(auth,{useAuthStore:'t'}),
  '@/types/api': bindings(auth,{ApiError:'o'}),
  '@/lib/format': bindings('format-cLGrTK-x.js',{formatDateTime:'r',resolveAssetUrl:'a',formatBalance:'n',parseVoteResult:'i',excerptText:'t'}),
  '@/lib/sanitize-html': bindings('sanitize-html-DnKJbSXp.js',{sanitizeHtml:'t',sanitizeIntroductionHtml:'n'}),
  '@/lib/association-introduction': bindings('association-introduction-DTVIk0Vj.js',{introductionSource:'t',renderIntroduction:'n'}),
  '@/views/public/PublicSkyHeading.vue': bindings('PublicSkyHeading-W56NLJLm.js',{default:'t'}),
  '@/views/public/public-demo': bindings('public-demo-C5gdstG9.js',{studyVideoLevels:'c'}),
  '@/views/ResumeReading.vue': bindings('ResumeReading-CagZ6HEU.js',{default:'t'}),
}
// Each Vue route is compiled from the current source. Keep Vue, Pinia, session handling,
// the HTML sanitizer and the public views on the pinned shell's original instances.
const views = {
  Overview: ['DashboardView.vue', oldRoute],
  Profile: ['admin/ProfileView.vue','ProfileView-CxPBG5cH.js'],
  Resources: ['business/ResourcesView.vue','ResourcesView-DAK1kf2_.js'],
  Assistant: ['admin/AgentView.vue',agentRoute],
  Resume: ['business/ResumeView.vue',resumeRoute],
  Reviews: ['business/ResumeReviewsView.vue','ResumeReviewsView-ClEHvSB2.js'],
  Events: ['business/CompetitionsView.vue','CompetitionsView-CsE54GHV.js'],
  Proposals: ['business/VoteView.vue','VoteView-BMXkBUNS.js'],
  Departments: ['business/DepartmentsView.vue','DepartmentsView-Bolaa631.js'],
  Audit: ['admin/AuditView.vue','AuditView-BHWQMvMY.js'],
  Contributions: ['admin/ContributionsView.vue','ContributionsView-D8_8-Lml.js'],
  Export: ['admin/MemberExportView.vue','MemberExportView-D9PhpPwj.js'],
  Carousel: ['admin/CarouselsView.vue',bannersRoute],
  Settings: ['admin/SettingsView.vue','SettingsView-vzLPBmLN.js'],
}
const entries = Object.entries(views)
const router = fs.readFileSync(host(app),'utf8')
for (const [, [, route]] of entries) {
  check(assets.includes('assets/'+route) && router.includes(route), 'Missing pinned route '+route)
}
const result = await build({
  configFile:false,root,base:'/csa/',publicDir:false,logLevel:'error',
  plugins:[{name:'reuse-host', enforce:'pre',
    resolveId(id) {
      if (Object.hasOwn(bridge,id)) return '\0host-bindings:'+id
      if (id.startsWith('host/')) return {id,external:true}
      if (id.startsWith('@/')) return this.resolve(path.resolve(root,'src',id.slice(2)))
    },
    load(id){ if (id.startsWith('\0host-bindings:')) return bridge[id.slice(15)] },
  },vue()],
  build:{write:false,cssCodeSplit:false,target:'es2022',minify:true,sourcemap:false,
    lib:{entry:{
      ...Object.fromEntries(entries.map(([name,[file]])=>[name,path.join(root,'src/views',file)])),
      PortraitEffects:path.join(root,'src/views/members/scenes/PortraitEffects.vue'),
      Melody:path.join(root,'src/views/members/scenes/KeyMelody.vue'),
      Beads:path.join(root,'src/views/members/scenes/BeadMatch.vue'),
      FrontAudio:path.join(root,'src/views/desk/music/publicEntry.ts'),
      PortraitAudio:path.join(root,'src/views/desk/music/PortraitPlayer.vue'),
    },formats:['es']},
    rolldownOptions:{output:{
      paths:id=>id.startsWith('host/')?'./'+id.slice(5):id,
      entryFileNames:'Desk-[name]-[hash].js', chunkFileNames:'Desk-shared-[hash].js',
    }}
  }
})
const output=(Array.isArray(result)?result:[result]).flatMap(r=>r.output)
const modules=output.filter(c=>c.type==='chunk')
const sheets=output.filter(c=>c.fileName.endsWith('.css'))
check(sheets.length===1 && output.length===modules.length+1,'Expected one shared stylesheet and module chunks')
const imports={}
const melodyRoute='KeyMelody-DZaprNFA.js'
const melody=modules.find(c=>c.isEntry && c.name==='Melody')
check(melody?.exports.includes('default') && assets.includes('assets/'+melodyRoute)
  && sha(fs.readFileSync(host(melodyRoute)))==='8a8f425cef640892aeb007a610c2f1fd8c39e58402ea1fa91f7152b2f4941cda'
  && melody.code.includes(instrument), 'Unknown keyboard scene')
imports['/csa/assets/'+melodyRoute]='/csa/assets/'+melody.fileName
const beadRoute='BeadMatch-CIySSwpM.js'
const bead=modules.find(c=>c.isEntry && c.name==='Beads')
check(bead?.exports.includes('default') && assets.includes('assets/'+beadRoute)
  && sha(fs.readFileSync(host(beadRoute)))==='207f5c449a2293778158a67218c566897f40f39aa14f62d4a38340bd74dd8b05', 'Unknown bead scene')
imports['/csa/assets/'+beadRoute]='/csa/assets/'+bead.fileName
for (const [name,[,pinned]] of entries) {
  const entry=modules.find(c=>c.isEntry && c.name===name)
  check(entry && entry.exports.includes('default'), 'Missing default export '+name)
  imports['/csa/assets/'+pinned]='/csa/assets/'+entry.fileName
}
check(modules.every(c=>!c.code.includes('host/') && !Object.keys(c.modules).some(id=>id.includes('/node_modules/'))), 'Bundled a second copy of a host dependency')
const css=String(sheets[0].source).replaceAll(/url\((["']?)\/brand\/desk-type\//g,'url($1/csa/brand/desk-type/')
const sheet='assets/Desk-layout-'+sha(css).slice(0,12)+'.css'
const files=modules.map(c=>['assets/'+c.fileName,c.code])
files.push([sheet,css])
const front=modules.find(mod=>mod.isEntry && mod.name==='FrontAudio')
const portrait=modules.find(mod=>mod.isEntry && mod.name==='PortraitAudio')
check(front && portrait, 'Public sound controls missing')
const archived='PortraitSound-CLdSZpj5.js'
check(assets.includes('assets/'+archived), 'Portrait module missing')
// Reuse the host's story components and the original shared audio focus bus. Only replace the
// music player. A query separates the pinned module from its exact import-map alias.
const panel=[
  'import {h} from "./'+runtime+'";',
  'import PortraitPlayer from "./'+portrait.fileName+'";',
  'import {n as bus} from "./'+archived+'?base=1";',
  'export {a,i,n,o,r,s} from "./'+archived+'?base=1";',
  'PortraitPlayer.__scopeId="data-v-cac74517";',
  'export const t={name:"PortraitMusic",props:["story"],setup(props){return ()=>h(PortraitPlayer,{story:props.story,bus,key:props.story.slug})}};',
].join('\n')
const panelFile='assets/Desk-PortraitBridge-'+sha(panel).slice(0,12)+'.js'
imports['/csa/assets/'+archived]='/csa/'+panelFile
files.push([panelFile,panel])
// Retain the deployed member route and its existing asynchronous portraits.
// This route-level companion owns the transient feedback, just as in MemberPageView.vue.
const members='MemberPageView-Bpy1srF5.js'
const effects=modules.find(mod=>mod.isEntry && mod.name==='PortraitEffects')
check(effects?.exports.includes('default') && assets.includes('assets/'+members) && router.includes(members)
  && sha(fs.readFileSync(host(members)))==='25d722936cc329493e91a235e870cfa0cc340e5706743440c75cc7c524e0d79b','Unknown member view')
const companion=[
  'import {h,t as Fragment} from "./'+runtime+'";',
  'import Page from "./'+members+'?base=1";',
  'import Effects from "./'+effects.fileName+'";',
  'export default {name:"MemberPage",setup(){return ()=>h(Fragment,null,[h(Page),h(Effects)])}};',
].join('\n')
const companionFile='assets/Desk-MemberPage-'+sha(companion).slice(0,12)+'.js'
imports['/csa/assets/'+members]='/csa/'+companionFile
files.push([companionFile,companion])
const scenes=JSON.parse(fs.readFileSync(path.join(root,'src/views/desk/music/scenes.json'),'utf8'))
check(Object.keys(scenes.front).length===6 && Object.keys(scenes.portraits).length===12,'Unexpected scene count')
for(const {file} of Object.values(scenes.front)){
  check(/^brand\/front-music\/[a-z-]+-[a-f0-9]{12}\.mp3$/.test(file),'Bad public track name')
  const bytes=fs.readFileSync(path.join(root,'public',file))
  check(file.endsWith(sha(bytes).slice(0,12)+'.mp3'),'Public track digest mismatch')
  files.push([file,bytes])
}
for(const {file} of Object.values(scenes.portraits))check(assets.includes(file),'Missing member track')

const fonts=Array.from(css.matchAll(/\/csa\/brand\/desk-type\/(display-[a-z]+-[0-9a-f]{10}\.woff2)/g),m=>m[1])
check(fonts.length===3,'Expected three self-hosted display fonts')
for (const name of fonts) {
  const rel='brand/desk-type/'+name
  const bytes=fs.readFileSync(path.join(root,'public',rel))
  check(name.includes(sha(bytes).slice(0,10)), 'Font hash mismatch')
  files.push([rel,bytes])
}
// Music files are independently cacheable and never prefetched by the SPA.
const tracks=JSON.parse(fs.readFileSync(path.join(root,'src/views/desk/music/tracks.json'),'utf8'))
const playable=new Set()
for (const {file} of Object.values(tracks)) {
  check(/^[a-z-]+-[a-f0-9]{10}\.mp3$/.test(file), 'Unexpected music filename')
  const rel='brand/desk-music/'+file
  const bytes=fs.readFileSync(path.join(root,'public',rel))
  check(file.endsWith(sha(bytes).slice(0,10)+'.mp3'),'Soundtrack hash mismatch')
  files.push([rel,bytes])
  playable.add(file)
}
check(playable.size===16,'Missing or duplicate page tracks')
// Preserve the last revision's chunks for tabs opened before the update, while linking only the new set.
const html=fs.readFileSync(path.join(base,'web/index.html'),'utf8')
  .replace(/ {4}<script type="importmap">[^\n]+<\/script>\r?\n/,'')
  .replace(/ {4}<script type="module" crossorigin src="\/csa\/assets\/Desk-FrontAudio-[\w-]+\.js"><\/script>\r?\n/g,'')
  .replace(/ {4}<link rel="stylesheet" crossorigin href="\/csa\/assets\/Desk-layout-[0-9a-f]+\.css">\r?\n/g,'')
  .replace('    <script type="module"', '    <script type="importmap">'+JSON.stringify({imports})+'</script>\n    <script type="module"')
  .replace('  </head>', '    <script type="module" crossorigin src="/csa/assets/'+front.fileName+'"></script>\n  </head>')
  .replace('  </head>', '    <link rel="stylesheet" crossorigin href="/csa/'+sheet+'">\n  </head>')
check(html.split('Desk-FrontAudio-').length===2 && html.split('type="importmap"').length===2 && html.split('Desk-layout-').length===2 && html.includes(sheet) && Object.values(imports).every(value=>html.includes(value)), 'Missing entry')
function write(name,bytes) {
  const dest=path.join(out,name)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  if (fs.existsSync(dest)) {
    check(!fs.lstatSync(dest).isSymbolicLink(),'Unexpected symlink')
    if (Buffer.from(bytes).equals(fs.readFileSync(dest))) return
  }
  fs.writeFileSync(dest,bytes)
}
const keep=new Set([...copyList,...files.map(([name])=>name)])
for (const [folder,pattern] of [['assets',/^Desk-[A-Za-z0-9_-]+\.(js|css)$/],['brand/desk-type',/^display-[a-z]+-[0-9a-f]{10}\.woff2$/]]) {
  const dir=path.join(out,folder)
  if (!fs.existsSync(dir)) continue
  check(!fs.lstatSync(dir).isSymbolicLink(),'Unexpected symlink in output')
  for (const name of fs.readdirSync(dir)) {
    if (pattern.test(name) && !keep.has(folder+'/'+name)) fs.unlinkSync(path.join(dir,name))
  }
}
for(const name of copyList) if (name!=='index.html') write(name,fs.readFileSync(path.join(web,name)))
for(const [name,bytes] of files) write(name,bytes)
write('index.html',html)
console.log('Workspace built',entries.length,'entries',modules.length,'modules',css.length,'CSS characters',sha(html))
