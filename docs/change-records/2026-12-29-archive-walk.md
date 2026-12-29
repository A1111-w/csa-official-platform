# 20261229-archive-walk | 资源库玻璃长廊的巡检员

2026-12-29（北京时间），Codex 协作者 abacus。对应 [010 场景动效](../../specs/010-sky-scenes/spec.md) US3、US5 和[任务](../../specs/010-sky-scenes/tasks.md) T003、T005。已完成巡检员的实现和本地核对。资源库整体画幅、行星与发布由同批集成记录说明。

## 访客能看到什么

在 `/resources` 打开资源库，可以看到一名穿浅色护甲、带蓝色面罩和背包的巡检员从舷窗左边的玻璃屏前走过。走到尽头会放慢、停步、回头，回到靠近舷窗的一端会抬起手腕查看屏幕。点击或用键盘重播舷窗外的星球时，巡检员沿原来的节奏继续走。

访客仍能操作原有资源方向、学习任务和登录入口。人物没有单独的按钮，不占用键盘焦点，也不拦截鼠标或触摸。开启系统减少动效时显示一帧静态巡行姿势，取消独立计时。滚出视口或隐藏标签页时暂停，回到画面后延续原有进度。

## 图层与维护

以下组件位于 `csa-official-frontend/src/views/public/scenes/`。

- `ArchiveWalker.vue` 由同批的 `ArchiveScene.vue` 挂入 `.archive-plate`，复用场景的可见状态和 1920×685 坐标。原画就绪后才创建行人画布。视口变化时更新缓冲区和折返点。减少动效时释放独立 Web Animations 时钟，恢复播放时按保存的时间重建。
- `archive-walk.ts` 根据走廊透视投影躯干和四肢。每一步约 0.617 秒，脚后跟先着地，重心经过支撑脚，再由前脚掌蹬离。转身分四次换脚。大腿和小腿按固定骨长求膝盖位置。远端折返点随画幅和标题区域调整。1440 像素宽的实测巡行周期为 18.694 秒，390 像素为 14.992 秒，均独立于行星故事。
- `archive-walk-paint.ts` 绘制面罩、颈圈、衣料与护甲、关节、小腿、靴底、背包和腕屏。面罩与甲片接收上部灯环的暖光和附近玻璃的青紫色反光。朝向改变时同步调整远近肢体的遮挡。
- `archive-walk-layer.ts` 负责局部画布、脚下接触阴影、投影与地面倒影。使用原画里的栏杆与钢柱轮廓裁去被挡住的部分，保留金属表面细节。修改背景构图时需要同时校准栏杆轮廓和透视地线。栏杆会遮住行经其后的部分小腿，浅色主题下地面倒影较淡。
- 相关测试为 `archive-walk.test.ts` 及 `csa-official-frontend/e2e/archive-walk.spec.ts`。没有新增素材请求、音频、依赖、配置、接口、数据库或权限变动。对单独缺少 Canvas 2D、Path2D 或底图的环境，略过行人层。

## 本地验证和限制

在 `csa-official-frontend/` 使用单 worker。通过本机回环地址把临时构建挂载到 `/csa/`，将 `E2E_BASE_URL` 设为该入口。访客接口由测试数据代替，未连接生产服务。本轮在前端目录执行了以下命令。

```powershell
npm.cmd run build -- --base=/csa/ --outDir ../../../spectra/walker/site
node node_modules/eslint/bin/eslint.js src/views/public/scenes/ArchiveWalker.vue src/views/public/scenes/archive-walk.ts src/views/public/scenes/archive-walk-paint.ts src/views/public/scenes/archive-walk-layer.ts src/views/public/scenes/archive-walk.test.ts e2e/archive-walk.spec.ts
npm.cmd test -- src/views/public/scenes/archive-walk.test.ts --maxWorkers=1 --no-cache
node node_modules/@playwright/test/cli.js test --project=chromium --workers=1 e2e/archive-walk.spec.ts e2e/illustrated-scenes.spec.ts:312
```

- Vue 类型检查和生产构建通过。并行编辑期间曾因相邻行星模块未导出 `rimSegments` 失败，在该模块提供导出后原样重跑通过。清除一处未使用的常量后，以上文件 ESLint 通过。
- 3 项单测通过。在三种路线分别采样 1,000 帧，检查肢体长度、至少一只脚接触地面、摆臂与迈步方向、支撑脚不滑动和循环首尾衔接。
- Chromium 共 4 项通过。3 项新增用例检查画面位移、扶手前后关系、抬腕停留、按键与触摸重播、筛选、离屏暂停、恢复和减少动效。另复测旧版资源库移动端明暗切换用例，确认减少动效时整个场景没有遗留时钟。首次手机测试错误地使用了登录用户，页面没有访客练习按钮。改用匿名夹具后原点击和选中状态断言通过。
- 取 009 发布归档和候选在 1440×900、390×844 各自的浅色与深色静态画面对照。主画幅高度分别从约 346 增至 449、从 304 增至 320 CSS 像素，行人随画面定位。15 档宽度从 320 到 1920 像素，在靠近文字的折返点比较人物不透明像素和文字范围。首轮发现 621、768 像素两档存在相交，调整路线后 15 档均无相交。另以两倍像素密度复看腿部、倒影、转身和腕屏。

本地结果覆盖 Chromium 和模拟触摸，没有覆盖实体手机、其他内核或线上性能。角色使用关节投影和局部程序绘图，行走区域来自当前画面标定。若将来更换底图或标题宽度，需要复核折返点及前后遮挡。

## 回退

在后续提交中撤销上述组件及其在 `ArchiveScene.vue` 中的导入与挂载，再构建对应静态前端。其他场景的时间线和资源数据无需回退。
