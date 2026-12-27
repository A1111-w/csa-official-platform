import { parse, type Node } from 'acorn'

// Budget common accidental busy loops, including loops inside click and timer
// callbacks. This is a usability guard, never an authorization boundary.
export function prepareScript(source: string, check: string) {
  if (source.length > 16000) throw new Error('JavaScript 最多写 16000 个字符。')
  let program
  try {
    program = parse(source, { ecmaVersion:'latest', sourceType:'script' })
  } catch (e) {
    const err = e as {message?:string, loc?:{line:number,column:number}}
    const where = err.loc ? '第 ' + err.loc.line + ' 行，第 ' + (err.loc.column+1) + ' 列' : '脚本'
    throw new Error(where + '，' + (err.message || '请检查语法').replace(/ \(\d+:\d+\)$/, ''))
  }
  const nodes:unknown[] = [program]
  const inserts: [number,string][] = []
  while (nodes.length) {
    const next = nodes.pop()
    if (!next || typeof next !== 'object') continue
    if (Array.isArray(next)) { nodes.push(...next); continue }
    if (!('type' in next)) continue
    const node = next as Node & {body?:Node}
    if (node.body && /^(?:For|ForOf|ForIn|While|DoWhile)Statement$/.test(node.type)) {
      const body=node.body
      if (body.type === 'BlockStatement') inserts.push([body.start+1,check+'();'])
      else inserts.push([body.start,'{'+check+'();'],[body.end,'}'])
    }
    nodes.push(...Object.values(node))
  }
  let result='', start=0
  for (const [at, add] of inserts.sort(([a],[b])=>a-b)) {
    result += source.slice(start,at) + add
    start = at
  }
  return result + source.slice(start)
}
