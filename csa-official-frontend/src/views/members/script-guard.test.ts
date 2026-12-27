// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { emptyPage, publicationError } from '@/services/member-pages'
import { personalDocument, inlineScripts } from './custom-page'
import { prepareScript } from './script-guard'

describe('authored interactions', () => {
  it('keeps author scripts separate from inert markup, even for a full document', () => {
    const typed = '<p onclick="old()">访客</p><canvas width="360" height="240"></canvas><script>stale()</script>'
    const active = personalDocument(typed, '', 'const text = "</script><main>literal</main>"')
    const doc = new DOMParser().parseFromString(active, 'text/html')
    const script = doc.querySelector('script')!
    const csp = doc.querySelector('meta[http-equiv=Content-Security-Policy]')!.getAttribute('content')
    expect(script.nonce?.length).toBeGreaterThanOrEqual(22)
    expect(csp).toContain("'nonce-" + script.nonce + "'")
    expect(csp).not.toContain('unsafe-eval')
    expect(csp).toContain("connect-src 'none'")
    expect(csp).toContain("form-action 'none'")
    expect(doc.querySelectorAll('script')).toHaveLength(1)
    expect(doc.querySelector('main, [onclick]')).toBeNull()
    expect(doc.querySelector('canvas')?.width).toBe(360)
    expect(doc.body.textContent).not.toContain('stale()')
    expect(personalDocument(typed, '', 'ok()')).not.toContain(script.nonce)
    expect(personalDocument(typed, '', '  ')).not.toContain('<script')
    expect(personalDocument(typed, '', '  ')).toContain("script-src 'none'")
  })
  it('extracts only classic inline JS on request and leaves the original document inert', () => {
    const html = '<!doctype html><html><head><script>let n = 2</script></head>' +
      '<body><script type="application/json">{"record":3}</script>' +
      '<template><script>notUsed()</script></template>' +
      '<script src="https://blocked.invalid/a.js">notUsed()</script>' +
      '<script type="module">import "mod"</script>' +
      '<script type="text/javascript">document.title = n < 3 ? "small" : "large"</script></body></html>'
    expect(inlineScripts(html)).toBe('let n = 2\n;\ndocument.title = n < 3 ? "small" : "large"')
    expect(personalDocument(html,'')).not.toContain('<script')
    expect(document.title).not.toBe('small')
  })
  it('only checks the length of an active script at publication', () => {
    const page = emptyPage()
    expect(page.js).toBe('')
    page.mode = 'custom'
    page.html = '<b>有交互</b>'
    page.js = ' '.repeat(16000)
    expect(publicationError(page)).toBe('')
    page.js += 'x'
    expect(publicationError(page)).toContain('16000')
  })
  it('adds time checks only inside loops and preserves the original source lines', () => {
    const source = [
      'const title = "while (x) do not edit"; // for (;;) {}',
      'outer: for (const n of [1, 2]) for (let i = 0; i < n; i++) { if (!i) continue outer }',
      'do x++; while (x < 4); while (x < 8) x++;',
    ].join('\n')
    const result = prepareScript(source, 'guardHere')
    expect(result.split('\n')).toHaveLength(3)
    expect(result.split('\n')[0]).toBe(source.split('\n')[0])
    expect(result.match(/guardHere\(\);/g)).toHaveLength(4)
    expect(() => prepareScript(result, 'again')).not.toThrow()
    expect(() => prepareScript('let n = 9;\nconst =', 'guard')).toThrow(/第 2 行/)
  })
})
