# 实施与检验

沿用现有 Vue 3、TypeScript、Canvas 2D 和 SVG。个人轨道站保持原生脚本。将静态光影和透视场景绘制到 Canvas，交互路径与物件共用位置数据。手势通过 SVG 的逆变换适配分辨率和布局，指针捕获只在物件上启动，处理取消和离屏。前端源码包需要能独立构建。

## 依据

- [MDN 的画布优化建议](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)提供静态层与动态图层分开绘制的依据。
- [坐标变换](https://developer.mozilla.org/en-US/docs/Web/API/SVGGraphicsElement/getScreenCTM)、[指针捕获](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture)和[触控手势](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action)用于旋钮、拖拽与按键。
- 按[拖动动作的无障碍指引](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)保留无需拖动即可完成任务的操作。已比较 [PixiJS 事件](https://pixijs.com/8.x/guides/components/events)与 [Three.js 射线选取](https://threejs.org/docs/pages/Raycaster.html)，目前固定视角可复用 SVG 和原生事件。

## 交付

每个故事保留功能、验证、说明和变更记录。验证包括原有业务套件、禁用位图时的请求、真实布局与手势、停止动画及深浅色。先在隔离环境检查候选，再核对线上版本和备份。独立复核对照需求、访客目标及系统一致性，问题逐项修正后重新核对。
