# 20261229-hybrid-instruments | 算盘、收音机与雨景

2026-12-29（北京时间），Codex 协作者 abacus。关联 [009 分层美术与设备](../../specs/009-hybrid-scenes/spec.md) 的 US3、US4 和[任务 T003、T004](../../specs/009-hybrid-scenes/tasks.md)。三处成员互动已完成本地实现、画面对照和输入复核。通用素材接口、键盘与发布另见同批集成记录。

## 操作

| 主页 | 直接在画面中操作 | 面板与键盘 |
| --- | --- | --- |
| 程思源 · 拨珠凑个数 | 上下两排各点一颗，或横扫换珠。相邻珠子会受力让位，松手后回到各自槽位。点右侧金属摇柄换盘。 | 聚焦珠子后用左右键、Home、End 换珠，上下键换排。「重置」和「换一盘」仍然可用。 |
| 许沛宁 · 拧一下调频钮 | 沿旋钮外缘转动，或横划波形、拖动天线。点机身插孔上的数字选台，加减号微调。拖动时指针对应手指位置，靠近电台后松手可吸附到该台。 | 使用调频滑块和方向键。加减按钮每次调整 0.1 MHz，搜台按钮切换到下一个台。 |
| 顾明澈 · 窗边听雨 | 轻点水面切换雨量，横划水面调大小。雨滴与指尖会在水中留下扩散的波纹。点钟楼切换雨声。 | 三个雨量按钮与雨声开关同步，关闭互动或滚离场景沿用原有音频清理流程。 |

竖向滑动算珠、收音机波形和水面时可以滚动页面，转动旋钮可从竖向动作开始。浏览器取消拖动、窗口失焦或按 Escape 收起互动时，尚未完成的动作恢复原状态。暂停动效或使用系统的减少动效偏好后，读数、选中状态和操作仍可用。

## 实现与维护

以下前端路径均相对于 `csa-official-frontend/src/views/members/scenes/`。

- `BeadMatch.vue`、`bead-match.css`、`bead-motion.ts` 和 `instrument-crank.ts`。两条杆各有五颗珠子。输入仍由固定位置接收，珠体按一维弹簧、阻尼和接触约束计算位移。相邻珠子沿杆传递冲量，端点限制行程。握把绕手柄末端保持水平，连杆绕机身轴转动。只在摇柄所在的局部画布补出露出的机身，停止后清空覆盖层。
- `SignalDial.vue` 和 `dial-motion.ts`。频率用 0.1 MHz 整数步进。将椭圆旋钮上的动作投回圆形旋转平面，分离固定灯光与旋转的细纹，按角度投影侧壁沟槽。指针、刻度、天线与波形共用同一个调谐位置，靠近电台时噪声减小。转动实时跟手，切换预设时用阻尼过渡。
- `RainGarden.vue` 和 `garden-rain.ts`。使用独立的透明天气层。雨滴的深度、速度、风偏和落点决定雨丝和水花。波纹按时间衰减，按绘制水岸裁切。雨量与触摸沿用原有状态和坐标。离屏或暂停时停止请求帧并释放天气缓冲区尺寸。
- `instrument-motion.ts` 跟随主页的播放、暂停、可见性和文档状态。设备报告节省流量、至多两个逻辑处理器或至多 2 GiB 设备内存时，保留低频算珠反馈，使用原画、指针与简化的雨景，跳过局部金属采样和高密度天气层。素材或画布不可用时保留原输入控件。
- 自动化覆盖见 `csa-official-frontend/e2e/hybrid-instruments.spec.ts`。操作说明与本次验证记录在本文。沿用同批提供的本地原画接口。未为这三处互动增加依赖、接口、权限、数据库、存储项或音乐。

## 本地验证

在 `csa-official-frontend/` 使用原有 npm 锁文件。构建输出到工作目录外层的独立验收目录。用回环地址将该目录挂载在 `/csa/`，为深层路由提供 `index.html` 回退，令 `E2E_BASE_URL` 指向对应入口。浏览器使用模拟 API，不连接生产服务。测试轨迹保存于构建目录以外。

```powershell
npm.cmd run build -- --base=/csa/ --outDir ../../../hybrid/instruments/site
npm.cmd run typecheck
npm.cmd test -- src/views/members
node node_modules/eslint/bin/eslint.js src/views/members/scenes/BeadMatch.vue src/views/members/scenes/SignalDial.vue src/views/members/scenes/RainGarden.vue src/views/members/scenes/bead-motion.ts src/views/members/scenes/dial-motion.ts src/views/members/scenes/instrument-crank.ts src/views/members/scenes/instrument-motion.ts src/views/members/scenes/garden-rain.ts e2e/hybrid-instruments.spec.ts
node node_modules/@playwright/test/cli.js test --project=chromium --workers=1 e2e/hybrid-instruments.spec.ts e2e/member-scenes.spec.ts e2e/scene-gestures.spec.ts
node node_modules/@playwright/test/cli.js test --project=chromium --workers=1 e2e/hybrid-instruments.spec.ts
```

- Vue 类型检查、生产构建、改动脚本和组件的 ESLint 检查通过。三个成员单测文件共 22 项通过。
- 原有两组浏览器用例首次并行运行时，27 项通过，1 项等待算盘页面载入超时。原样单独重跑通过。最终按单工作进程运行三组共 35 项，全部通过。补充雨景滚离后停绘、返回后恢复的断言后，7 项专项再次全部通过。没有降低断言标准或延长已有测试的等待时限。
- 专项检查覆盖同杆碰撞、释放反弹、摇柄复位、焦点与键盘接管、调频旋转与波形、雨量与触点水波、触摸取消后再次点按、暂停、离屏与低规格设备。手机用例通过 Chromium 触摸输入流触发，低规格用例通过模拟设备参数触发。

### 画面对照

以 008 的静态发布包与 009 的本地构建作同条件对照。使用浏览器匿名会话、北京时间 13 时、设备像素比 1、减少动效和相同的模拟数据，分别截取三页的封面和展开画面。

| 视口 | 成员主画幅 | 整个视口 |
| --- | --- | --- |
| 1440×900 | 6 组 RGB 像素相同 | 5 组完全相同。雨景展开页只有底部第 888 至 899 行存在差异，整屏通道平均绝对差约 0.0055/255。 |
| 390×844 | 6 组 RGB 像素相同 | 6 组 RGB 像素相同。 |

另以设备像素比 2 放大检查珠体接触、轴后补绘、旋钮纹理和水波。三页的 720 与 1680 两档共六份 WebP 均与授权基线的同名文件 SHA-256 一致。局部运动实拍用浏览器时钟逐帧取样，静音编码，不能作为设备实时帧率证明。

## 差异、风险与回退

原图没有提供摇柄背面的独立照片，露出的窄条机身按附近材质推算。在高倍放大或极端设备缩放下仍可能看出局部接缝。真实手机、跨浏览器性能及线上发布不在这次本地测试结论内。

需要撤回时，用后续提交一并回退上述三处组件和专用模块，再构建同一版本的前端资源。原有面板、手势与音频接口仍可沿用。无需修改数据库或清理用户保存的内容。
