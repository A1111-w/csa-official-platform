# 维护 CSA 的分层场景

## 从页面开始检查

| 入口 | 操作 | 源码 |
| --- | --- | --- |
| [个人轨道站](http://103.236.84.90:18080/) | 调天线、发信号，再打开近看窗口、拖动模型、点舱门。关闭窗口后设备和信号状态应一致 | `orbit-home/station.js`、`closeup.js`、`optics/` |
| [计协首页](http://103.236.84.90:18080/csa/) | 在星空设置预览昼夜。点击日间云层、夜间行星，再滚动到协会动态和贡献榜 | `src/views/public/HomeHero.vue`、`home/sky-light.ts`、`home/chapter-light.ts` |
| [成员目录](http://103.236.84.90:18080/csa/members) | 从目录进入 12 个主互动及 12 个延伸活动，检查点击、滚动、键盘和关闭后的焦点 | `src/views/members/PortraitProfile.vue`、`scenes/`、`keepsakes/` |
| 成员编辑与活动封面 | 快速切换主题并模拟断网，恢复联网后检查图像与选中主题 | `src/art/PaintedScene.vue`、`src/views/public/ActivityCover.vue` |
| 工作台 | 检查五类背景、明暗主题及窄屏滚动。审核、比赛、提案、部门与贡献仍沿用原来的数据和权限 | `WorkspaceScenery.vue`、`member-scenery.css` |

## 原画、实时光照与交互

009 保留 008 的物件坐标，改由浏览器加载原版压缩美术。个人首页直接使用浮岛与项目预览，`#equipment` 承担局部绘制。打开近看时用真实三维表面、相机和光照还原空间，拾取射线遵守遮挡关系。原画中不可见的背面与内部由几何构造补足。天线、塔台、穹顶、控制室、舱门和晶体均使用同一份状态。关闭后会释放三维资源。无可用 WebGL2 时保留平面视图、缩放与设备按钮。见[根站操作与构建](../orbit-home/README.md)。

CSA 的日夜底图、山脊和独立场景按原坐标合成。WebGL2 只在需要时提供局部反光与散射。GSAP 读取普通滚动进度，驱动标题与贡献条的装饰。暂停动效或系统要求减少动态效果时保留文字、焦点和输入。见[首页日夜说明](vue-home-hero.md)。

成员琴键使用独立的弹簧行程。不同键盘键和指针分别记录，松手仅释放对应触点。先绘制露出的桌面，再从后向前合成各键与纸鹤。接缝附近按后键边缘的斜率补出被前键挡住的部分。移动中仅更新变动区域，全部回位时重绘一次当前尺寸的原始图层。算盘、收音机和雨景在自身坐标系中处理受力、吸附及波纹。见[三处成员互动](change-records/2026-12-29-hybrid-instruments.md)。

## 图像加载与恢复

`src/art/surfaces.ts` 从 `surface-index.json` 查找带摘要的文件名和原始宽高。并发请求复用同一解码任务。已解码图像采用最近最少使用策略，按八百万像素预算计算缓存占用，像素操作用的额外画布也计入预算。仍被可见组件持有的对象由组件负责释放。上传图、外链、富文本和自定义页面继续走原有内容路径。

- `data-surface` 指向目标图层。`data-drawn` 表示画面已绘制，`data-fallback` 说明正在使用的替代图层，`data-missing` 表示未取得可用画面。切换目标时清理旧图，迟到的异步结果不得覆盖新选择。
- 展示图加载失败会重试一次。可用时优先显示同主题缩略图，内置活动封面可以改用默认图。恢复联网或再次切到该活动时可重试。日夜大图失败后也可再次调整时段恢复。互动序列保留自己的重播逻辑。
- 手机上普通成员页根据画幅与像素密度选择 720 或 1680 版本。截图对照应固定时钟、视口、设备像素比和动效偏好，等图层完成再拍。另用正常动效逐项实操。

## 构建和更新

在 `csa-official-frontend` 运行 `npm ci` 和 `npm run build:csa`。静态文件由 `/csa/assets/plates/` 提供。77 份 WebP 在仓库中总计 8,497,282 字节。旧版归档中的原始路径和摘要保存在 `tools/surface-sources.json`，构建逐个校验源摘要和字节数，限制总量低于 9 MiB。更换素材时同时更新文件名、尺寸、两份清单和相应命中坐标。切勿把私人上传收入素材清单。

运行 `npm run build:orbit -- ../orbit-release` 可把根站打到新目录。脚本会沿本地模块的导入关系生成带内容摘要的地址。保留根站旧播放器路径及既有反向代理。部署和回退见[发布手册](deployment.md)与[009 验收记录](change-records/2026-12-29-hybrid-scenes.md)。

## 快速回归

```sh
npm run typecheck
npm run lint
npm test
npm run test:e2e -- e2e/orbit-station.spec.ts e2e/orbit-inspection.spec.ts
npm run test:e2e -- e2e/hybrid-sky.spec.ts e2e/vue-home-design.spec.ts
npm run test:e2e -- e2e/key-travel.spec.ts e2e/hybrid-instruments.spec.ts e2e/scene-gestures.spec.ts
```

浏览器检查需要本地 Chromium。登录和写入用例使用隔离服务及临时账号。正式站点仅做公开静态资源回读和页面验证。
