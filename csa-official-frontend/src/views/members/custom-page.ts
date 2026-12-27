import DOMPurify from 'dompurify'

// The author controls the whole inner document. Even an authored <head> must
// follow the host's policy, and no author markup is mounted in the host.
const policy = "default-src 'none'; script-src-attr 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; connect-src 'none'"
const elements = [
  'html','head','style','body','article','main','aside','section','header','footer','nav','div','span','h1','h2','h3','h4','h5','h6',
  'dialog','canvas','output','p','br','hr','strong','em','b','i','u','s','small','sub','sup','blockquote','q','cite','time','mark','code',
  'pre','kbd','samp','del','ins','ul','ol','li','dl','dt','dd','figure','figcaption','details','summary','button',
  'table','thead','tbody','tr','th','td','caption','colgroup','col','tfoot','progress','meter','ruby','rt','rp',
]
const attributes = [
  'class','id','style','title','lang','dir','open','datetime','colspan','rowspan','value','max','min',
  'height','width','tabindex','popover','popovertarget','popovertargetaction','role','type','disabled','hidden',
]
const defaults = `:where(*, *::before, *::after) { box-sizing:border-box }
:where(body) { margin:0; font:16px/1.65 system-ui,sans-serif; overflow-wrap:anywhere; background:#fff; color:#142a37 }
:where(pre) { white-space:pre-wrap }
:where(button,summary) { cursor:pointer }`
const safeStyle = (text:string) => text.replaceAll('<', '\\3c ')

// Parse as inert template contents in a document without a browsing context.
// Return only text, never insert the template or its nodes into the application.
export function inlineScripts(html:string) {
  const template = document.implementation.createHTMLDocument().createElement('template')
  template.innerHTML = html
  return Array.from(template.content.querySelectorAll('script:not([src])'))
    .filter(script=>['','text/javascript','application/javascript'].includes(script.getAttribute('type')?.trim().toLowerCase() || ''))
    .map(script=>script.textContent?.trim()).filter(Boolean).join('\n;\n')
}

// This code is injected only in an opaque child with no network, form or top-navigation grants.
// Keep the author source a JS string literal until assigning script.textContent.
function boot(source:string, check:string) {
  const content = JSON.stringify(source).replaceAll('<','\\u003c')
  return `(() => {
    const report = (type, message) => parent.postMessage({type, message}, '*')
    const fail = message => report('error', String(message || '运行失败').slice(0, 180))
    addEventListener('error', event => {
      if (!event.message) return
      event.preventDefault()
      fail((event.lineno ? '第 ' + event.lineno + ' 行，' : '') + event.message)
    })
    addEventListener('unhandledrejection', event => {
      event.preventDefault()
      fail(event.reason?.message || '异步操作失败')
    })
    // A check per loop iteration, with a clock read only every 256 iterations.
    const now = performance.now.bind(performance)
    const schedule = setTimeout.bind(window)
    let deadline = 0, count = 0
    Object.defineProperty(window, '${check}', {value() {
      if ((count++ & 255) !== 0) return
      if (!deadline) {
        deadline = now() + 180
        schedule(() => { deadline = 0 }, 0)
      } else if (now() > deadline) {
        fail('循环执行时间过长，请检查终止条件，动画请用 requestAnimationFrame。')
        throw new Error('循环执行时间过长')
      }
    }})
    const user = document.createElement('script')
    user.nonce = document.currentScript.nonce
    user.textContent = ${content}
    document.currentScript.remove()
    document.body.append(user)
    user.remove()
    report('ready')
  })()`
}

export function personalDocument(html: string, css: string, js = '', check = '__csaLoopBudget') {
  const clean = DOMPurify.sanitize(html, {
    WHOLE_DOCUMENT:true, RETURN_DOM:true, ALLOWED_TAGS:elements, ALLOWED_ATTR:attributes,
    ALLOW_DATA_ATTR:true, ALLOW_ARIA_ATTR:true,
  })
  if (!(clean instanceof HTMLHtmlElement)) return ''
  const head = clean.querySelector('head')
  if (!head) return ''
  const doc = clean.ownerDocument
  if (!clean.lang) clean.lang = 'zh-CN'
  for (const style of clean.querySelectorAll('style')) style.textContent = safeStyle(style.textContent || '')
  const base = doc.createElement('style')
  base.textContent = defaults
  const custom = doc.createElement('style')
  custom.textContent = safeStyle(css)
  const csp = doc.createElement('meta')
  csp.httpEquiv = 'Content-Security-Policy'
  if (js.trim()) {
    const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))))
    csp.content = policy + "; script-src 'nonce-" + nonce + "'"
    const script = doc.createElement('script')
    script.setAttribute('nonce', nonce)
    script.textContent = boot(js, check)
    clean.querySelector('body')!.append(script)
  } else {
    csp.content = policy + "; script-src 'none'"
  }
  const viewport = doc.createElement('meta')
  viewport.name = 'viewport'
  viewport.content = 'width=device-width, initial-scale=1'
  const charset = doc.createElement('meta')
  charset.setAttribute('charset','utf-8')
  const referrer = doc.createElement('meta')
  referrer.name = 'referrer'
  referrer.content = 'no-referrer'
  head.prepend(charset,csp,referrer,viewport,base)
  head.append(custom)
  return '<!doctype html>' + clean.outerHTML
}

export const starterHtml = `<!doctype html>
<html lang="zh-CN">
  <head></head>
  <body>
    <header>我的手记 <span aria-hidden="true">✦</span></header>
    <div class="planet" aria-hidden="true"></div>
    <main>
      <p class="tag">写代码 · 观星 · 记录生活</p>
      <h1>你好，欢迎来访。</h1>
      <p>我喜欢把想法写成能用的小工具。</p>
      <div class="actions">
        <button id="ignite" hidden>点亮星球</button>
        <button popovertarget="skills">我的技能 ↗</button>
        <output id="signal" aria-live="polite"></output>
      </div>
      <dialog id="reward" aria-labelledby="reward-title">
        <p class="tag">✦ 星火 × 3</p>
        <h2 id="reward-title">点亮了一颗新星</h2>
        <p>我用 JavaScript 记录点击时间，连点三次就能打开这封星际来信。</p>
        <button id="back">继续探索</button>
      </dialog>
      <aside id="skills" popover>
        <h2>最近在学</h2>
        <p>用 CSS 画星球，用 Vue 做交互。</p>
        <button popovertarget="skills" popovertargetaction="hide">收起</button>
      </aside>
    </main>
    <footer>在这里写下你的签名</footer>
  </body>
</html>`

export const starterCss = `body {
  position: relative;
  isolation: isolate;
  overflow-x: clip;
  min-height: 100vh;
  display: grid;
  grid-template-rows: auto 1fr auto;
  padding: clamp(20px, 6vw, 88px);
  background: radial-gradient(ellipse at 95% 12%, #32686e, transparent 55%), #10192d;
  color: #fff6e0;
}
header, footer, .tag { color: #afe8db; letter-spacing: .12em; }
header { display: flex; justify-content: space-between; }
.planet {
  position: absolute; z-index: -1; top: 50%; right: 14%;
  width: min(19vw, 17rem); aspect-ratio: 1; border-radius: 50%;
  transform: translateY(-50%) rotate(-22deg);
  background: radial-gradient(circle at 25% 20%, #fff9cd, #ee9568 30%, #884764 55%, #131c38 75%);
  box-shadow: 0 0 6vw #ffc29738;
}
.planet::after {
  content: ""; position: absolute; inset: 32% -39%;
  border: .35em solid #ffe3af; border-top-color: #ffd58d55;
  border-radius: 50%; box-shadow: 0 0 1em #ffeec544;
}
@media (max-width: 680px) {
  .planet { top: 22%; width: min(23vw, 14vh); right: 19%; }
}
@media (max-height: 540px) and (max-width: 680px) {
  .planet { top: 17%; right: 13%; width: 11vh; }
}
main { align-self: center; padding: 9vh 0; }
h1 { font: bold clamp(2rem, 6vw, 5.5rem)/1.2 Georgia, serif; margin: .3em 0; }
button { font: inherit; margin-top: 1em; padding: .65em 1.25em; color: #132135; background: #afe8db; border: 0; border-radius: 2em; }
.actions { display: flex; gap: .65rem; flex-wrap: wrap; align-items: baseline; }
.actions button { margin-top: .45em; }
button[popovertarget] { color: #afe8db; border: 1px solid; background: transparent; }
output { color: #ffd5a0; font-weight: bold; }
.spark { position: absolute; top: 50%; left: 50%; width: 5px; height: 5px;
  border-radius: 50%; background: #fff5bc; box-shadow: 0 0 10px #ffb15b; }
@media (max-width: 370px) {
  h1 { font-size: clamp(1.45rem, 8.7vw, 2rem); }
  .actions { gap: .45rem; }
  .actions button { padding-inline: .78em; }
  output { flex-basis: 100%; min-height: 1.7em; }
}
aside, dialog { width: min(24rem, 88vw); border: 1px solid #84b4b9; background: #16253a; color: inherit; padding: 2em; border-radius: 1rem; }
aside::backdrop, dialog::backdrop { background: #040c1dbb; }
aside h2, dialog h2 { margin: 0; }
footer { padding-top: 1.2em; border-top: 1px solid #84b4b955; font-size: .85rem; }`

export const starterJs = `const star = document.querySelector('.planet')
const trigger = document.querySelector('#ignite')
const result = document.querySelector('#signal')
const reward = document.querySelector('#reward')
document.querySelector('#back').addEventListener('click', () => reward.close())
trigger.hidden = false
let total = 0
let last = -Infinity

trigger.addEventListener('click', () => {
  const now = performance.now()
  total = now - last < 2000 ? total + 1 : 1
  last = now
  result.textContent = '星火 × ' + total
  if (total === 3) reward.showModal()

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  star.animate([
    { scale: 1, filter: 'brightness(1)' },
    { scale: 1.12, filter: 'brightness(1.45)' },
    { scale: 1, filter: 'brightness(1)' }
  ], { duration: 520, easing: 'ease-out' })

  for (let i = 0; i < 16; i++) {
    const spark = document.createElement('i')
    spark.className = 'spark'
    star.append(spark)
    const angle = Math.PI * 2 * i / 16
    const x = Math.cos(angle) * 16
    const y = Math.sin(angle) * 16
    const flight = spark.animate([
      { opacity: 1, transform: 'translate(0, 0)' },
      { opacity: 0, transform: 'translate(' + x + 'vmin,' + y + 'vmin)' }
    ], { duration: 650 + Math.random() * 360, easing: 'ease-out' })
    flight.onfinish = () => spark.remove()
  }
})`
