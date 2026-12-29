# 20261229-meteor-flight | 比赛页穿环流星与全景取景

2026-12-29（北京时间），Codex 协作者 daylight。对应 [010 US1、US5](../../specs/010-sky-scenes/spec.md) 和 [T001](../../specs/010-sky-scenes/tasks.md)。比赛页实现及本地隔离核验已完成，主记录负责集成、发布与线上核验。

## 操作和显示

打开「比赛与活动」即可看到两次单颗穿环和一次三颗并行。点按天空或金环，或聚焦「发射一颗彗星」按 Enter，即可重播。关闭点击特效会隐藏重播入口。系统选择减少动态效果时，画面停在第一颗流星穿过近端大环的时刻。滚出视口或切换到后台时暂停，回来后从原进度继续。

旧版等宽的亮条在岩石背后收成尖端。现在火芯从岩面延伸，亮边沿迎风面包住石头，两侧气流越过岩面后逐渐分开、变暗。流星经过金环时，近侧环壁遮住岩石和尾焰，局部反光和余烬短暂增强。桌面端在标题右侧展开五环，手机将主画面移到标题上方，保留大环顶部和下方星球的云涡。

## 实现和维护

除测试和本记录，改动位于 `csa-official-frontend/src/views/public/scenes/`。

| 文件 | 维护要点 |
| --- | --- |
| `CometScene.vue` | 原有 1920 × 685 全景、岩石、前环分层共用取景坐标。动态画布局限在航道，宽度最多 2560 像素。前环反光另用 132 × 124 的画布。两次飞行之间只等待下次发射，离屏及卸载时取消定时和逐帧回调。 |
| `comet-trail.ts` | 按离发射点的距离升温，最慢的一颗经过首环时也能照亮环壁。每 12 毫秒记录位置、速度、热度和环面反光，余烬沿脱离时的切线飞散，岩面着色只作用于当前显示副本。 |
| `comet-plasma.ts` | 三颗流星复用一块 640 × 224 的离屏画布。用朝向、距离、热度和多尺度连续噪声计算轮廓、细丝和透明度。清空取样边界外一行一列，避免缩放时混入上颗流星的像素。 |
| `comet-heating.test.ts` | 覆盖不同出画位置、五次近端环壁反光、速度和岩面位置的一致性。 |
| `csa-official-frontend/e2e/meteor-flight.spec.ts` | 在实际画布上检查火芯连接、明暗层次和宽度变化，核对各档取景、触屏和键盘重播、减少动态效果，以及岩石图层失败后的恢复。 |

沿用当前前端已锁定的依赖和本地 WebP。无新远程素材、接口、账户权限、数据库或运行配置变更，无需数据迁移。共享标题高度、文字换行和遮罩由同批次公开页改动提供。

## 验证

以下命令在 `csa-official-frontend/` 运行。测试用例使用隔离数据，Playwright 仅用一个工作进程。

- `npm.cmd run build -- --base=/csa/ --outDir ../../../spectra/meteor/site` 通过，包含 Vue 类型检查和生产构建。
- `npx eslint src/views/public/scenes/CometScene.vue "src/views/public/scenes/comet-*.ts" e2e/meteor-flight.spec.ts` 对应的本地 ESLint 通过。
- `npx vitest run src/views/public/scenes/comet-trail.test.ts src/views/public/scenes/comet-heating.test.ts --maxWorkers=1 --pool=forks --no-cache` 共 8 项通过。
- 本机临时端口挂载上一步构建目录到 `/csa/`，设置 `E2E_BASE_URL` 后运行下列 Playwright 选择集。Chromium 中 12 项全部通过，含三档尺寸的五颗出画、冷却清空、暂停、触屏和故障恢复。初次检查发现 768 像素宽时最小环碰到副标题，调整取景后重新通过。

```text
npx playwright test --workers=1 e2e/meteor-flight.spec.ts e2e/illustrated-scenes.spec.ts e2e/horizon-material.spec.ts e2e/interactive-effects.spec.ts -g "meteor|five complete|hot core|1–1–3|live canvas|reconnect|the comet travels|mobile scenes|blank areas respond|a sky tap"
```

离线对比的 009 发布包和 010 本地构建入口 SHA-256 前 12 位分别为 `db6b431e5ed6`、`083fc105ac33`。以北京时间 13 时和 22 时模拟昼夜。320、390、621、768、981、1440、2120 像素宽均有 010 实拍，在 390 和 1440 下按同一时间截取两版。另在 1440 宽、两倍像素密度下逐环核对近侧遮挡和三颗并行。

在本机 Chromium 两倍像素密度下，从 Enter 重播起记录约 8.9 秒。下表统计执行尾迹清除的动画回调本身，包含同步绘制指令，不含浏览器后续合成和显示。单颗取约 0.25～1.8 秒及 2.85～4.3 秒，三颗取约 5.7～7.35 秒。

| 模拟宽度 | 单颗中位数 / P95 | 三颗中位数 / P95 |
| --- | --- | --- |
| 1440 像素 | 1.3 / 2.2 毫秒 | 3.5 / 5.1 毫秒 |
| 390 像素 | 0.7 / 1.1 毫秒 | 1.6 / 2.3 毫秒 |

两次观察从 8.3 秒起至结束均无尾迹回调。数值仅代表这次本机采样。播放速度和合成耗时仍受设备影响，未在实体手机或 Safari 上实测。独立验证没有接触生产服务，未覆盖后端及发布流程。

## 回退

若需回退，由集成人员对比赛页专项提交执行后续反向提交，同步撤回本次相关测试和记录中的现行说明。标题高度和遮罩由三个栏目共用，应核对其余栏目后单独处理。无需迁移或恢复业务数据。
