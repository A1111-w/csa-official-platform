/* global Path2D */
import { order, catalogue } from './catalogue'
import { saveCanvas, surface } from './souvenir'
async function printBook(i, a) {
  let o = surface(1200, 1540)
  o.fillStyle = '#f8f1df'
  o.fillRect(0, 0, 1200, 1540)
  o.fillStyle = '#e5dbc4'
  for (let e = 24; e < 1540; e += 24) for (let t = 24; t < 1200; t += 24) o.fillRect(t, e, 2, 2)
  o.strokeStyle = '#164845'
  o.lineWidth = 2
  o.strokeRect(48, 48, 1104, 1444)
  o.fillStyle = '#164845'
  o.font = '600 28px monospace'
  o.fillText('CSA    /    MEMBER COLLECTION', 104, 139)
  o.font = 'bold 82px "Microsoft YaHei", sans-serif'
  o.fillText('随身纪念册', 98, 248)
  o.font = 'bold 58px monospace'
  o.textAlign = 'right'
  o.fillText(String(i.length).padStart(2, '0') + ' / 12', 1096, 244)
  o.beginPath()
  o.moveTo(104, 300)
  o.lineTo(1096, 300)
  o.stroke()
  o.textAlign = 'center'
  for (let [n, r] of order.entries()) {
    let e = catalogue[r],
      s = i.includes(r)
    o.save()
    o.translate(258 + (n % 3) * 342, 434 + Math.floor(n / 3) * 267)
    o.strokeStyle = o.fillStyle = s ? e.ink : '#aaa48e'
    o.save()
    o.rotate([-0.13, 0.12, -0.07, 0.06][n % 4])
    o.scale(3, 3)
    o.lineWidth = s ? 1.5 : 0.6
    o.beginPath()
    o.arc(0, 0, 30, 0, 2 * Math.PI)
    o.stroke()
    o.beginPath()
    o.setLineDash([1, 2.78])
    o.arc(0, 0, 26.5, 0, 2 * Math.PI)
    o.stroke()
    o.setLineDash([])
    if (s) {
      o.translate(-24, -24)
      o.lineWidth = 2.1
      o.lineJoin = 'round'
      o.lineCap = 'round'
      o.stroke(new Path2D(e.path))
    } else {
      o.font = '8px monospace'
      o.fillText(String(n + 1).padStart(2, '0'), 0, 3)
    }
    o.restore()
    o.font = '600 24px "Microsoft YaHei", sans-serif'
    o.fillText(a.get(r) + ' · ' + (s ? e.prize : '待相遇'), 0, 132)
    o.restore()
  }
  o.fillStyle = '#164845'
  o.font = '26px "Microsoft YaHei", sans-serif'
  o.fillText(i.length === 12 ? '十二次相遇，装进同一页。' : '空着的位置，留给下一次路过。', 600, 1448)
  await saveCanvas(o, 'CSA-随身纪念册')
}
export { printBook }
