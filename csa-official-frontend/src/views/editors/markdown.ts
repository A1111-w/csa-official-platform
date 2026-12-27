export type Mark = 'heading' | 'list' | 'number' | 'code'

/** Work on whole lines. Preserve blank lines and do not format the next line after a trailing newline. */
export function formatBlock(body: string, start: number, end: number, mark: Mark) {
  const from = start === 0 ? 0 : body.lastIndexOf('\n', start - 1) + 1
  const tail = end > start && body[end - 1] === '\n' ? end - 1 : end
  const stop = body.indexOf('\n', tail)
  const to = stop === -1 ? body.length : stop
  const selection = body.slice(from, to)
  let text = ''
  let pos = 0
  if (mark === 'code') {
    const fence = '\x60\x60\x60'
    const wrapped = selection.startsWith(fence + '\n') && selection.endsWith('\n' + fence)
    text = wrapped ? selection.slice(4, -4) : fence + '\n' + selection + '\n' + fence
    pos = wrapped ? text.length : text.length - 4
  } else {
    const lines = selection.split('\n')
    const pattern = { heading: /^#{1,6}\s+/, list: /^[-*+]\s+/, number: /^\d+[.)]\s+/ }[mark]
    const remove = !!selection.trim() && lines.every(line => !line.trim() || pattern.test(line))
    let n = 1
    text = lines.map(line => {
      if (!line.trim() && lines.length > 1) return line
      if (remove) return line.replace(pattern, '')
      const prefix = mark === 'number' ? (n++ + '. ') : mark === 'list' ? '- ' : '## '
      return prefix + line.replace(/^(?:#{1,6}|[-*+]|\d+[.)])\s+/, '')
    }).join('\n')
    pos = text.length
  }
  const value = body.slice(0, from) + text + body.slice(to)
  return { value, start: start === end ? from + pos : from, end: start === end ? from + pos : from + text.length }
}
