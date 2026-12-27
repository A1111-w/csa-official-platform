var setting_e =
  '.-,-...,-.-.,-..,.,..-.,--.,....,..,.---,-.-,.-..,--,-.,---,.--.,--.-,.-.,...,-,..-,...-,.--,-..-,-.--,--..,-----,.----,..---,...--,....-,.....,-....,--...,---..,----.'.split(
    ',',
  )
function morseCode(t) {
  return t
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .trim()
    .split(/\s+/)
    .map(t => Array.from(t, t => setting_e['ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.indexOf(t)]).join(' '))
    .join(' / ')
}
function morseTimes(e) {
  let n = []
  for (let r of morseCode(e).replaceAll(' / ', '/')) {
    if (r === '/' || r === ' ') {
      n.push(r === '/' ? -7 : -3)
    } else {
      if (n.at(-1) > 0) {
        n.push(-1)
      }
      n.push(r === '.' ? 1 : 3)
    }
  }
  return n
}
function summit(e, t) {
  let n = e.reduce((e, t) => e + t, 0),
    r = 0,
    i = 1,
    a = 1 / 0
  for (let t = 1; t < e.length; t++) {
    r += e[t - 1]
    let o = Math.abs(n - 2 * r)
    if (o < a) {
      i = t
      a = o
    }
  }
  let o = e.slice(0, t).reduce((e, t) => e + t, 0)
  return {
    first: o,
    second: n - o,
    best: i,
  }
}
function duration(e) {
  return Math.floor(e / 60) + ' 小时 ' + String(e % 60).padStart(2, '0') + ' 分'
}
function interpolate(e, t) {
  let n = e % 8,
    r = Math.floor(e / 8),
    i = (t % 8) - n,
    a = Math.floor(t / 8) - r,
    o = Math.max(Math.abs(i), Math.abs(a))
  return o
    ? Array.from(
        {
          length: o + 1,
        },
        (e, t) => Math.round(n + (t * i) / o) + 8 * Math.round(r + (t * a) / o),
      )
    : [e]
}
function splitLines(e) {
  let t = e.trim(),
    n =
      typeof Intl.Segmenter == 'function'
        ? Array.from(
            new Intl.Segmenter('zh', {
              granularity: 'grapheme',
            }).segment(t),
            e => e.segment,
          )
        : Array.from(t)
  if (n.length <= 14) return [t]
  let r = 1 / 0,
    i = 13
  for (let e = Math.max(1, n.length - 15); e <= Math.min(15, n.length - 1); e++) {
    let t = n.slice(0, e).join('').trimEnd(),
      a = n.slice(e).join('').trimStart()
    if (!t || !a) continue
    let o = /[（「『【《“‘(]$/.test(t) || /^[，。！？、…：；）》」』】”’.,!?:;)]/.test(a),
      s = /[，。！？、…：；,.!?:;]$/.test(t) || /\s/.test(n[e - 1] + n[e]),
      c = Math.abs(n.length - 2 * e) + (o ? 100 : 0) - (s ? 8 : 0)
    if (c < r) {
      r = c
      i = e
    }
  }
  return [n.slice(0, i).join('').trimEnd(), n.slice(i).join('').trimStart()]
}
function chartName(e) {
  return e.length < 3
    ? ''
    : ['靠窗的', '深夜的', '出逃的', '会飞的', '失眠的', '迷路的', '发光的', '偷懒的', '安静的'][e[0]] +
        ['信封', '鲸鱼', '望远镜', '小船', '耳机', '纸飞机', '柠檬', '蒲公英', '软糖'][e.at(-1)] +
        '座'
}
export { interpolate, splitLines, chartName, duration, summit, morseTimes, morseCode }
