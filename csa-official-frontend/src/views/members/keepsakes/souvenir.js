/* global URL,document,window,XMLSerializer,Image,Blob */
import { ref } from 'vue'
function saveFile(e, t) {
  let n = URL.createObjectURL(e),
    r = document.createElement('a')
  r.href = n
  r.download = t
  document.body.appendChild(r)
  r.click()
  r.remove()
  window.setTimeout(() => URL.revokeObjectURL(n), 45e3)
}
function surface(e, t) {
  let n = document.createElement('canvas')
  n.width = e
  n.height = t
  let r = n.getContext('2d')
  if (!r) throw Error('no drawing surface')
  return r
}
async function saveCanvas(e, n) {
  saveFile(await new Promise((t, n) => e.canvas.toBlob(e => (e ? t(e) : n()))), n + '.png')
}
async function saveDrawing(e, t) {
  let { width: i, height: a } = e.viewBox.baseVal,
    o = e.cloneNode(true)
  o.setAttribute('width', String(i * 3))
  o.setAttribute('height', String(a * 3))
  let s = new XMLSerializer().serializeToString(o),
    c = URL.createObjectURL(
      new Blob([s], {
        type: 'image/svg+xml;charset=utf-8',
      }),
    )
  try {
    let e = new Image()
    e.src = c
    await e.decode()
    let o = surface(i * 3, a * 3)
    o.drawImage(e, 0, 0)
    await saveCanvas(o, t)
  } finally {
    URL.revokeObjectURL(c)
  }
}
function useDownload() {
  let t = ref(''),
    n = ref(false)
  async function r(e) {
    if (!n.value) {
      n.value = true
      t.value = ''
      try {
        await e()
        t.value = '已生成，留意浏览器的下载提示。'
      } catch {
        t.value = '这次没保存好，请换个浏览器再试。'
      } finally {
        n.value = false
      }
    }
  }
  return {
    notice: t,
    saving: n,
    download: r,
  }
}
export { useDownload, saveDrawing, saveFile, saveCanvas, surface }
