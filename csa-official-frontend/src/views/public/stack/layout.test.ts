import { describe, expect, it } from 'vitest'
import { autoPlace, fitPet, panelBounds } from './layout'

describe('小栈的可见区域', () => {
  const screen = { left: 20, right: 410, top: 100, bottom: 740 }
  const size = [88, 102] as const

  it('拖出屏幕后保留收起按钮的点击空间', () => {
    expect(fitPet({ x: 600, y: 10 }, ...size, screen, [])).toEqual({ x: 314, y: 108 })
    expect(fitPet({ x: -200, y: 900 }, ...size, screen, [])).toEqual({ x: 28, y: 630 })
  })

  it('优先上下避开浮动导航和通知，空间不足再换边', () => {
    const origin = { x: 310, y: 626 }
    const notice = { left: 160, right: 390, top: 654, bottom: 730 }
    const dock = { left: 280, right: 390, top: 478, bottom: 612 }
    expect(fitPet(origin, ...size, screen, [notice])).toEqual({ x: 310, y: 544 })
    expect(fitPet(origin, ...size, screen, [notice, dock])).toEqual({ x: 310, y: 368 })
    expect(fitPet(origin, ...size, screen, [notice, { ...dock, top: 100 }])).toEqual({ x: 28, y: 626 })
  })

  it('软键盘改变可见区域时保留对话框边距，桌面按拖动方向打开', () => {
    expect(panelBounds({ ...screen, bottom: 360 }, false)).toEqual({ left: 30, width: 370, height: 240, bottom: 350 })
    const desktop = { left: 0, right: 1440, top: 0, bottom: 900 }
    expect(panelBounds(desktop, true)).toEqual({ left: 22, width: 392, height: 542, bottom: 878 })
    expect(panelBounds(desktop, false).left).toBe(1026)
  })

  it('文字行占据两侧时先寻找头像空隙，窄边标签不遮住下拉箭头', () => {
    const view = { left: 0, right: 320, top: 60, bottom: 640 }
    const pet = { width: 58, height: 78 }
    const rows = Array.from({ length: 8 }, (_, i) => ({
      left: 31, right: 289, top: 65 + i * 72, bottom: 82 + i * 72,
    }))
    expect(autoPlace(pet, view, 8, 8, [], [], rows).mode).toBe('mini')
    const form = rows.map(row => ({ ...row, bottom: row.top + 48 }))
    const tab = autoPlace(pet, view, 8, 8, [], form, rows)
    expect(tab.mode).toBe('edge')
    expect(tab.point.x).toBeGreaterThan(form[0].right)
    expect(autoPlace(pet, view, 8, 8, [], [], []).mode).toBe('full')
  })
})
