# Changelog

本文件记录 CSA Official 的行为变化、配置变化、数据库变化和验证结果，供维护者与后续 AI 在修改项目前快速建立上下文。

## 维护规则

1. 修改项目前先阅读本文件，再结合 `git status`、`git diff` 和相关源码确认现状。
2. 新修改先写入 `[Unreleased]`；提交或发布时再移动到带日期的版本区。
3. 记录“改了什么、为什么改、影响哪里、是否需要迁移、怎么验证”，不要只列文件名。
4. 涉及接口、环境变量、数据库结构、权限或部署方式时必须明确写出兼容性影响。
5. 不得记录密码、Token、Cookie 值、邮箱授权码或其他私密环境变量值。
6. 不删除历史条目；发现旧记录不准确时追加更正说明。

## [v2027.01.01.4] 2027-01-01（北京时间）

### 20270101-companion-footing | 地面旅伴沿坡落脚

- 2027-01-01（北京时间），Codex 主代理。对应 [015](specs/015-companion-footing/spec.md) T001–T003。五种旅伴根据脚掌和真实地形落脚。调整转身、影子、蛙趾和纸兔折脚。持续抬升时使用雪台、荷叶、花瓣、纸舟或金饰座。
- 涉及前端 `src/views/members/journey/` 的姿势、绘制、主题和单元测试。同步两个 README、架构、状态、模块、场景、认证、演示、联调、部署与[记录](docs/change-records/2027-01-01-companion-footing.md)。没有新增权限、数据迁移、网络资产或依赖。已上线 `20261231T214031Z-c584435d`。290 项单测、98 项专项、52 项文档检查通过。整站首轮 388/389，彗星恢复用例单独原样重跑六次均通过。

## [v2027.01.01.3] 2027-01-01（北京时间）

### 20270101-guides-worlds | 随行旅伴与两种天色

- 2027-01-01（北京时间），Codex 主代理。对应 [014](specs/014-scene-companions/spec.md) T004–T006。完成十二份简历的旅伴跟随、镜头和触摸命中、天气切换、章节插画、兴趣分栏、独立留影与全景目录。修复从标牌起手的横滑和连续浏览多份简历后的目录恢复。
- 涉及 `src/views/members/journey/`、`MemberGallery.vue`、`navigation.ts`、`PortraitEffects.vue`、悬浮助手避让布局和浏览器回归。同步两个 README、架构、状态、完成度、[场景操作](docs/scene-rendering.md)、认证、教学和运维说明。没有配置、业务数据、表结构、权限或 API 变化。已上线 `20261231T211218Z-32588e54`。279 项单元测试、389 项整站用例、98 项挂载包检查和 52 项文档核查通过。具体命令、结果、局限和回退见[集成记录](docs/change-records/2027-01-01-guides-worlds.md)。

### 20270101-guides-mountains | 云海月虹、灯河焰火、极光雪星与萤火细雨

- 2027-01-01（北京时间），Codex 协作者 ridge，014 T001。新增 `journey/mountains/` 四套角色和两层光影。定向 lint、类型检查、四位旅伴 2,560 个动作姿势和 48 个站位检查通过。无数据和配置改动。[山水记录](docs/change-records/2027-01-01-guides-mountains.md)。

### 20270101-guides-atelier | 樱花灯海、星夜乐谱、水墨星涟与夜光帆海

- 2027-01-01（北京时间），Codex 协作者 atelier，014 T002。新增 `journey/atelier/` 角色、章节饰物和局部光影。定向 lint、6 项随行测试与 8 组整页操作通过。无数据和配置改动。[创意记录](docs/change-records/2027-01-01-guides-atelier.md)。

### 20270101-guides-foundry | 电波星图、日冕流星、沙海星河与霓虹鲸雨

- 2027-01-01（北京时间），Codex 协作者 foundry，014 T003。新增 `journey/foundry/` 四套角色和天色。定向 lint、640 个姿势、16 站合成与 12 组页面验证通过。无数据和配置改动。[机械与观测记录](docs/change-records/2027-01-01-guides-foundry.md)。

## [v2027.01.01.2] 2027-01-01（北京时间）

### 20270101-rides-worlds | 角色换乘、特写和巡游

- 2027-01-01（北京时间），Codex 主代理，关联 [013](specs/013-character-rides/spec.md) T004–T006。新增每景独立的乘坐姿势、轮胎接地和特技轨迹、特写、六站自动巡游与留影姿势。可以切回步行，阅读、探索和导览分别计数。
- 主要修改 `src/views/members/journey/`、`scenes/PortraitEffects.vue`、运动和页面测试。同步两个 README、状态、完成度、架构、场景、认证、演示、本地联调与部署说明。没有新增业务 API、表结构、权限、数据或配置。已上线 `20261231T200136Z-9d3a8865`。273 项单测、367 项整站测试、76 项挂载包用例和 52 项文档检查通过。完整测试和回退见[集成记录](docs/change-records/2027-01-01-rides-worlds.md)。

### 20270101-rides-mountains | 飞剑、锦鲤灯、双雪板和单车

- 2027-01-01（北京时间），Codex 协作者 mountains 与主代理，013 T001。在 `journey/mountains/` 增加四套绘制、绸带与轮组细节。验证四种姿势、十六个站位、切换与停用动态效果。无接口、配置和数据改动。[山水记录](docs/change-records/2027-01-01-rides-mountains.md)。

### 20270101-rides-atelier | 猫咪车、双翼机、纸鹤和木汽艇

- 2027-01-01（北京时间），Codex 协作者 atelier，013 T002。在 `journey/atelier/` 实现车轮、机翼、折痕和明轮，实测升空、接地和八组页面操作。无接口、配置和数据改动。[创意记录](docs/change-records/2027-01-01-rides-atelier.md)。

### 20270101-rides-foundry | 独轮机、登月车、飞毯和磁悬摩托

- 2027-01-01（北京时间），Codex 协作者 foundry，013 T003。在 `journey/foundry/` 增加机械和布料运动，验证中轮悬架、四套姿势和飞行轨迹。无接口、配置和数据改动。[机械与观测记录](docs/change-records/2027-01-01-rides-foundry.md)。

## [v2027.01.01.1] 2027-01-01（北京时间）

### 20270101-living-worlds | 走过十二种地形与全景留影

- 2027-01-01（北京时间），Codex 主代理，关联 [012](specs/012-living-worlds/spec.md) T004–T006。完成可行走地形、角色接地与材质足迹、路线图、24 处新景物、12 种联动、沉浸阅读和本地全景取景器。保留原有 48 个章节落点、工作台内容与可见性。
- 主要修改 `src/views/members/journey/`、`ReviewSamples.vue` 和浏览器测试。同步前端及根目录 README、项目状态、完成度、[场景操作](docs/scene-rendering.md)、教学与部署。无业务 API、表结构、权限或配置变化。已上线 `20261231T184745Z-b2e938fb`。263 项单测、350 项整站浏览器用例、59 项挂载包检查及 52 项文档核对通过。核验与完整包回退见[集成记录](docs/change-records/2027-01-01-living-worlds.md)。

### 20270101-living-mountains | 双龙、鱼灯、雪谷和雨后彩虹

- 2027-01-01（北京时间），Codex 协作者 mountains，012 T001。完成 `journey/mountains/` 的四组独立地形、八处景物与组合动作。定向 lint、96 项地形与状态检查、16 个站位及 8 处触屏实测通过。无配置、数据与接口变更。代码、限制与回退见[山水记录](docs/change-records/2027-01-01-living-mountains.md)。

### 20270101-living-atelier | 微缩专列、云上编队、纸鹤与鲸

- 2027-01-01（北京时间），Codex 协作者 atelier，012 T002。完成 `journey/atelier/` 的四幅主题，加入不同的行走表面、动态道具和联动画面。定向 lint、12 组整页对照和 4 组时间轴检查通过。无配置、数据与接口变更。代码、限制与回退见[创意记录](docs/change-records/2027-01-01-living-atelier.md)。

### 20270101-living-foundry | 飞轮信使、星鲸、浮城和夜班车

- 2027-01-01（北京时间），Codex 协作者 foundry，012 T003。完成 `journey/foundry/` 的机械传动、星鲸巡游、古城机关和变轨列车。定向 lint、两档宽度的 32 个站位和 8 组机关与取景操作通过。无配置、数据与接口变更。代码、限制与回退见[机械与观测记录](docs/change-records/2027-01-01-living-foundry.md)。

## [v2027.01.01] 2027-01-01（北京时间）

### 20270101-resume-worlds | 可以走进去的成员简历

- 2027-01-01（北京时间），Codex 主代理，关联 [011](specs/011-resume-worlds/spec.md) T004–T006。目录新增场景浏览方式，12 份内置履历可在 48 个物件之间行走，直接切换作品和问答。公开模板、个人博客与隔离自写页沿用发布边界。工作台增加本人场景预览、授权审核阅读和 8 份示例。把线上六个栏目已有的字体和样式同步回源码。
- 涉及前端 `src/views/members/journey/`、成员页、工作台简历、音乐控件、助手避让、样式与验证用例。已更新项目与前端 README、架构、完成度、学习及[场景维护说明](docs/scene-rendering.md)。无 API、数据、权限、依赖或部署参数变更。已发布 CSA 前端 `20261231T172800Z-45dfea79`。254 项单元测试、331 项整站浏览器测试、53 项挂载包检查与 52 项文档核对通过。恢复上一版请使用完整的 CSA 静态包。详见[验收与回退](docs/change-records/2027-01-01-resume-worlds.md)。

### 20270101-resume-mountains | 苍龙、灯市、雪营与校园

- 2027-01-01（北京时间），Codex 协作者 mountains，011 T001。完成 `journey/mountains/` 四景、16 个物件及目录缩略画校准。定向 ESLint、64 组交互状态差异检查和 28 张角色合成图检查通过。无接口、数据库或配置变化。维护路径、限制与成套回退见[山水场景记录](docs/change-records/2027-01-01-resume-mountains.md)。

### 20270101-resume-atelier | 工作室、云端、手帐与港口

- 2027-01-01（北京时间），Codex 协作者 atelier，011 T002。完成 `journey/atelier/` 四景的分层绘制和道具响应。定向 ESLint、16 站角色停靠与低动效检查通过。无接口、数据库或配置变化。维护路径、限制与成套回退见[创意场景记录](docs/change-records/2027-01-01-resume-atelier.md)。

### 20270101-resume-foundry | 电台、月海、沙海与霓虹

- 2027-01-01（北京时间），Codex 协作者 foundry，011 T003。完成 `journey/foundry/` 四景的器械、光影和装置交互。定向 ESLint、32 组逐站画面和 8 组全景与减少动画检查通过。无接口、数据库或配置变化。维护路径、限制与成套回退见[机械与观测场景记录](docs/change-records/2027-01-01-resume-foundry.md)。

## [v2026.12.29.2] 2026-12-29（北京时间）

### 20261229-sky-scenes | 公开栏目取景与星球重组

- 2026-12-29（北京时间），Codex 主代理，010 US1–US5。完成并发布 CSA Vue 前端，扩大比赛、资源与关于三页的画幅。新星球动画从受热开裂过渡到立体碎片与重组，行人独立巡行。修复离屏重连、超宽画面和触屏提示。改动集中在 `src/views/public`、`ResourcesView.vue`、前端测试和[场景说明](docs/scene-rendering.md)。无 API 或数据变更。
- 最终版 235 项单测、303 项隔离浏览器检查和 55 项挂载包复测通过。公网回读 246 个关联文件，三页桌面、触屏模拟正常。未覆盖实体手机和 Safari。可成套恢复上一版前端。详见[验收与版本记录](docs/change-records/2026-12-29-sky-scenes.md)。

### 20261229-meteor-flight | 五环流星与尾焰

- 2026-12-29（北京时间），Codex 协作者 daylight，010 T001。重做流星发光、尾焰和穿环效果，单独校准移动端取景。8 项定向单测和 12 项浏览器检查通过。无接口或数据变化。涉及文件、风险、回退见[流星记录](docs/change-records/2026-12-29-meteor-flight.md)。

### 20261229-archive-walk | 玻璃长廊巡检员

- 2026-12-29（北京时间），Codex 协作者 abacus，010 T003。用独立时钟控制步态、转身、查看腕屏及地面投影，保留栏杆的遮挡。3 项步态单测和 4 项浏览器检查通过。无接口或数据变化。涉及文件、边界和回退见[长廊记录](docs/change-records/2026-12-29-archive-walk.md)。

### 20261229-dish-reception | 射电阵列的信号和回波

- 2026-12-29（北京时间），Codex 协作者 art_review，010 T004。增加星点、馈源和三台天线间的信号传递，按真实倾角对齐回波。13 项新检查和 4 项原有浏览器用例通过。无接口或数据变化。涉及文件、风险和回退见[射电阵列记录](docs/change-records/2026-12-29-dish-reception.md)。

## [v2026.12.29.1] 2026-12-29（北京时间）

### 20261229-hybrid-scenes | 分层美术、三维观测站与集成验证

- 2026-12-29（北京时间），Codex，009 US1–US4。完成两个前端的实现、复核和发布。保留原有画幅，换回 77 份原版 WebP，提供六个共享状态的三维设备。修正相邻琴键遮挡、交互结束后的底图复位、横竖屏就绪时机、弱网封面和失焦恢复。运行期视觉资源约减 90%。无后端接口、数据或权限变更。
- 涉及 `orbit-home/`、`csa-official-frontend/`、`.gitattributes`、[009 规格](specs/009-hybrid-scenes/spec.md)与[维护文档](docs/scene-rendering.md)。225 项单测、277 项隔离浏览器检查、84 项挂载包回归、34 个音乐场景和 52 项文档一致性检查通过。无 WebGL2 时可用平面视图。恢复旧版须成套恢复对应静态文件。详细证据与边界见[交付记录](docs/change-records/2026-12-29-hybrid-scenes.md)。

### 20261229-hybrid-sky | 日夜光照和滚动反馈

- 2026-12-29（北京时间），Codex 协作者 daylight，009 US2、US4。完成计协首页 WebGL2 局部光照、按需 GSAP 章节反馈和停止策略，保持星空原有视角与导航。独立复核补验日夜大图失败后重新调时与联网恢复。56 项定向单测、60 项浏览器检查通过。无服务或数据变化。范围、降级条件与还原方式见[实现记录](docs/change-records/2026-12-29-hybrid-sky.md)。

### 20261229-hybrid-instruments | 算盘、收音机和雨景

- 2026-12-29（北京时间），Codex 协作者 abacus，009 US3、US4。完成算珠阻尼和摇柄、调频旋钮与水纹反馈。35 项浏览器检查和 22 项定向单测通过，12 组主画面对照一致。以模拟触控验证，保留原有按键与减弱动效路径。无接口或数据变化。范围和回退见[实现记录](docs/change-records/2026-12-29-hybrid-instruments.md)。

## [v2026.12.29] 2026-12-29（北京时间）

### 20261229-faithful-scenes | 轨道站、颜色控制点与集成验收

- Codex，008 US1–US4，已发布两个静态前端。恢复原有美术细节与物件坐标，区分设备供电、方向与卫星回闪，修正按键长按、遮挡边缘及简历标题栏。桌面和手机共 72 个 CSA 状态对照，77 份表面全部恢复至参考采样。220 项单测、252 项浏览器测试及 76 项发布包复测通过。未升级后端或迁移数据。[绘制和运维](docs/scene-rendering.md) · [范围、差异与回退](docs/change-records/2026-12-29-faithful-scenes.md)

### 20261229-horizon | 官网首页与五个公开栏目

- Codex 协作者 daylight，008 US2、US4。恢复日夜天空、山脊、雷达、星门前后遮挡、镜阵及舷窗反光。保留键盘、触屏与减少动效设置。55 项浏览器检查、51 项 Vitest 及 33 组三版本对照见[分项记录](docs/change-records/2026-12-29-horizon.md)。

### 20261229-portraits | 成员目录与物件操作

- Codex 协作者 abacus，008 US3、US4。校准目录、12 位成员的默认画幅、贴纸、算珠及其余操作位置。修复签筒按钮随悬停移动的问题。两档各 25 组对照和 16 档物件采样见[分项记录](docs/change-records/2026-12-29-portraits.md)。

## [v2026.12.28] 2026-12-28（北京时间）

### 20261228-drawn-scenes | 官网、工作台和成员主页的代码绘图

- Codex 集成，关联 007 US2–US4。用 Canvas 和 SVG 绘制内置场景，让物件与输入共用坐标。补回 12 项二级互动、印章与导出，修复手机点按高亮、切换动效时的残留闪光和个人主页发布时的意外滚动。现有用户上传内容保持原样。
- 范围包括 `csa-official-frontend/src`、`public`、`e2e`、构建脚本和两个前端的换行规则。交付物为两个前端静态包，无数据迁移或后端升级。入口与发布说明见 [README](README.md) 及[部署文档](docs/deployment.md)。候选、测试、限制和静态包回退见[验收记录](docs/change-records/2026-12-28-drawn-scenes.md)。

### 20261228-gesture-qa | 12 人场景操作与触控

- Codex 协作者 member_hands，关联 007 US2。改进 `src/art`、`src/views/members/scenes`、`e2e/scene-gestures.spec.ts`。处理连奏、横屏、取消拖动和滚动冲突。独立复测 220 组定位及 48 组滚动通过。[操作说明、测试与回退](docs/change-records/2026-12-28-gesture-qa.md)

### 20261228-stack-guide | 小栈的跨页问答与页面避让

- Codex 协作者 stack_guide，关联 007 US3。补回 Vue 小栈与站内入口，修正移动后首次点击和窄屏遮挡。23 项浏览器检查和 24 项定向单测通过，保留原接口。真实模型未参与回归。[使用说明、限制与回退](docs/change-records/2026-12-28-stack-guide.md)

### 20261228-orbit-home | 个人轨道站六种设备

- 2026-12-28，Codex，007 US1。已完成根页代码绘制与交互，独立复核 R2 通过。新增 orbit-home，保留导航、音乐和既有服务接口，细节见[变更与复核](docs/change-records/2026-12-28-orbit-home.md)及[使用说明](orbit-home/README.md)。

### 20261228-vue-snapshot | 插画重构前的 Vue 基线

- 2026-12-28（北京时间），Codex。应项目维护者的版本管理要求，将现有 Vue 前端工程纳入 Git，作为 007-drawn-scenes 的对照。变更包含前端 src、e2e、public、构建工具和 npm 锁文件。未改动后端、环境、数据库或权限。
- 基线对应线上版本 20261227T122752Z-b7dcc1bc 的前端源码目录。历史线上壳包含工程归档之外的扩展功能，旧的增量构建工具依赖外部基线。独立构建的恢复工作在下一批提交中记录。
- 前端说明见 csa-official-frontend/README.md。已核对 426 个输入文件、Git 暂存清单和敏感文件过滤。此提交仅作回退点，构建和浏览器结果见后续交付记录。需要撤销时对该提交单独执行 git revert。

## [Unreleased]

### 20261120-page-interactions | 全站内容与分页面交互

- 2026-11-20（Asia/Shanghai），Codex 将公开名录与贡献榜关联，加入四项开放练习及分页面的查询、预览、填表与恢复操作。前端使用原有接口，隔离预览展示示例数据。[27 个页面、验证与回退](docs/change-records/2026-11-20-page-interactions.md)

### 20261119-sky-art | 九幅星空背景

- 2026-11-19（Asia/Shanghai），Codex 按「星环地平线」方向用 ImageGen 生成九幅 WebP 背景。首页按北京时间混合晨夜场景，公开栏目、账号、工作台和状态页按内容选择图像。[用途、验证和回退](docs/change-records/2026-11-19-sky-art.md)

### 20261119-vue-sitewide | Vue 3 全站版式与逐页检查

- 2026-11-19（Asia/Shanghai），Codex 与公开页、账号及工作台协作者完成 27 个前端页面改造。默认深色，浅色偏好可保存；改版涉及全宽栏目标题、图文和成员名录、账号表单、角色导航、工作台表格与异常恢复入口。[全站规格](specs/005-vue-sitewide-design/spec.md)
- 构建、类型检查、ESLint、71 个 Vitest 与 20 个 Chromium 用例通过，包含 162 组逐页布局检查。3 个需要隔离账号的真实后端用例跳过。[变更、测试与回退](docs/change-records/2026-11-19-sitewide.md)

### 20261119-vue-observatory | Vue 3 宽屏首页与栏目星图

- 2026-11-19（Asia/Shanghai），Codex 根据用户的宽屏截图重排首页。银河延伸至整屏，星环加入细环带和投影，时段与动效控件收进「星空设置」。五个公开栏目采用不同的粒子图案。[规格](specs/004-vue3-homepage/spec.md)
- 使用原有接口和 Vue 分支。ESLint、类型检查、生产构建、71 个 Vitest 和 13 个浏览器回归用例通过，3 个真实账号流程因缺少隔离账号而跳过。[改动与回退](docs/change-records/2026-11-19-vue-observatory.md)

### 20261118-vue3-homepage | Vue 3 官网星环首页

- 2026-11-18（Asia/Shanghai），Codex 主任务协调星环、星图和浏览器验收。关联 [首页改版规格](specs/004-vue3-homepage/spec.md)。
- 正式 Vue 首页加入星环行星、连续昼夜、点击星波和 CSA 粒子字样。功能星图连接现有路由，保留协会动态、介绍、排行榜和成员数据。没有依赖、API 或数据库迁移。
- ESLint、构建、71 项 Vitest、12 项 Chromium 回归及 52 项文档一致性检查通过。3 项真实认证用例因未配置隔离测试账号而跳过。交付独立 Vue 3 改版分支。
- [公开页说明](docs/vue-public-auth.md) · [星环首屏](docs/vue-home-hero.md) · [核验与回退记录](docs/change-records/2026-11-18-vue3-homepage.md)。

### 20261108-vue-integration | Vue 3 迁移与 React 双分支

- 日期：2026-11-08；执行：Codex主agent；需求：前端Vue3、保留React版本、上传GitHub；规格 specs/003-vue3-frontend。
- 变更：Vue Router/Pinia/Vite/TypeScript重写全部24个原路由，沿用Java API与Cookie/CSRF，加入会话故障恢复，迁移全部业务和Agent；静态Nginx、Compose和CI适配，更新教学与使用文档。
- 验证：71项单元/组件、9项浏览器fixtures、类型/lint/build、52项漂移检查通过；3项真实后端浏览器流程未配置账号而跳过，Docker daemon不可用，未部署生产。最终依赖及推送事实见 [集成记录](docs/change-records/2026-11-08-vue-integration.md)。
- 保留React于 codex/agent-rag-evaluation（bf1415c），Vue位于 codex/vue3-frontend；无后端或数据库迁移修改。前端改为SPA，SSR差异及回退见 [迁移说明](docs/vue-migration.md)。章程1.0.1仅同步用户授权的框架事实。

### 20261108-vue-public-auth | 公开和认证页面

- 日期：2026-11-08；执行：Codex vue_public_spec；公开首页/介绍/贡献者/隐私和四种认证流程、政策版本校验、站内重定向、主题适配；11项组件测试通过。
- [说明](docs/vue-public-auth.md)、[记录](docs/change-records/2026-11-08-vue-public-auth.md)；无后端契约变更，真实邮件链路仍需环境验收；回退React分支。

### 20261108-vue-business | 业务工作台

- 日期：2026-11-08；执行：Codex vue_business；六个业务工作台Vue迁移，资源归属/竞赛全文编辑/未知状态/审核与投票边界保留，12项组件测试通过。
- [说明](docs/vue-business.md)、[记录](docs/change-records/2026-11-08-vue-business.md)；成员列表保留原单次上限，回退React分支。

### 20261108-vue-admin-ai | 管理与 Agent

- 日期：2026-11-08；执行：Codex vue_admin_ai；七个管理页面、AI三工作区、账户安全和导出，9项组件测试通过，Agent浏览器场景已集成。
- [说明](docs/vue-admin-ai.md)、[记录](docs/change-records/2026-11-08-vue-admin-ai.md)；规则评测不代表语义质量验收，回退React分支。

### 20261031-agent-integration | Agent 实验台与规则评测

- 日期：2026-10-31（Asia/Shanghai）；执行 agent：Codex 主 agent；需求：技术展示用 Agent/RAG/评测与新版前端。
- 变更：基于 `b3a7377` 创建隔离工作分支，新增 EvaluationModels/Metrics/Service/Controller、V8、数据集快照、Recall/MRR/工具召回/关键词覆盖与失败隔离，集成后端和前端；同步 README、API、架构、安全、数据库、启动、部署、教学和完成度文档。
- 规格：`specs/002-agent-rag-evaluation/`；配置默认离线，V7/V8 为向前新增表，保留现有鉴权。详细状态、真实验证结果、风险和回退见 [集成记录](docs/change-records/2026-10-31-agent-integration.md)。没有推送、部署或真实模型质量验收。
- 验收状态：后端全量回归及最终 AI 30 项定向测试、前端 28 项测试、lint、Webpack 生产构建与文档漂移均通过；浏览器验收因自动审批拒绝启动本地服务而未执行，保留为未完成项。

### 20261031-ai-backend | 权限感知 RAG 与受限 Agent

- 日期：2026-10-31；执行 agent：Codex backend；关联同上 US1/US2。
- 变更：V7 知识与运行表、重叠分块、BM25/可选 embedding+RRF、三个只读工具、离线/在线模式、执行预算/并发/HTTP 边界、Micrometer 与 owner/ACL 校验。
- 文档与验证：[后端说明](docs/ai-backend.md)、[独立记录](docs/change-records/2026-10-31-ai-backend.md)；最终集成结果以主记录为准。小型穷举索引，不含 ANN、PDF/OCR 或真实外部模型验收。回退应用时保留已应用迁移和附加表。

### 20261031-ai-frontend | Agent 实验台界面

- 日期：2026-10-31；执行 agent：Codex frontend；关联 US1/US2/US3。
- 变更：新增 `/dashboard/ai` 与菜单、真实 API 服务、角色可见性、文本导入、问答引用/轨迹、标注数据集和报告导出；保留共享 Cookie/CSRF 请求链，不修改依赖版本。
- 文档与验证：[前端说明](docs/ai-frontend.md)、[独立记录](docs/change-records/2026-10-31-ai-frontend.md)；真实环境及依赖安装限制见记录。回退这些新增入口和模块，不覆盖旧工作目录修改。

### 20261031-agent-design | 规格、开源参考与独立验证

- 日期：2026-10-31；执行 agent：Codex research；关联 `specs/002-agent-rag-evaluation/`。
- 变更：Spec Kit spec/plan/tasks、API contract/data model/quickstart/research/checklist，独立审查、Spring 事务回滚测试以及 V8 MySQL/Flyway 集成断言。依据用户补充的教学友好性要求，新增 [4 节核心课 + 2 节选修课](docs/agent-learning-plan.md)，校准 Day 节奏与无依据的八周期限，每课补齐前置、操作、成功信号、卡点和讲师提示。文档明确 Spring AI/Ragas/Langfuse 仅为设计参考。
- 验证与回退：[独立记录](docs/change-records/2026-10-31-agent-design.md)，主 agent 汇总当前测试结果；无架构依赖升级。回退对应新增规格和测试文件，保持应用迁移历史。

### 20260920-github-delivery | GitHub 提交整理

- 日期：2026-09-20（Asia/Shanghai）；执行 agent：Codex；关联任务：用户要求登录 GitHub 并提交更新。
- 状态：已确认 `A1111-w/csa-official-platform` 与本地历史对应，`codex/development` 提交内容已完成独立快照验证；远程状态以分支为准。
- 变更：整理公共缓存与简历 CAS 的代码、测试和文档；修正 Maven 命令、缓存键、预热范围与轮播提交后失效说明。完整范围与验证见 [独立记录](docs/change-records/2026-09-20-github-delivery.md)。
- 兼容性：本轮整理不新增迁移；保留既有 V6、接口权限和未提交的其他工作。
- 验证：独立提交快照后端测试 203 个用例，202 通过、1 个 Docker 集成测试跳过、0 失败/错误；文档漂移 52 项通过，暂存 diff 检查通过。Docker/staging 不作为已通过项。
- 回退：后续 revert 对应提交；不强推、不删除 V6、不覆盖其他项目历史。

### 20260919-cache-convergence-and-build-simplification | 缓存并发收敛与验证口径修正

- 日期：2026-09-19（Asia/Shanghai）；执行 agent：Codex。
- 关联需求/任务：`specs/001-cache-concurrency-hardening/tasks.md` 的 T015-T020；
  收敛 2026-09-18 源码审计发现的缓存适配、公共读降级、generation 失效和简历
  CAS 缺口。
- 状态：代码、单元测试、文档和修改记录已完成；真实 Docker/Testcontainers 与
  staging 验证仍待健康环境，因此 T014 保持未完成。
- 实际变更：Redis 公共缓存保留版本化 JSON 并增加适配器回归测试；公共读 Redis
  故障时使用 2 秒进程内短缓存和 generation epoch；详情回源保留 generation
  复核、热点锁和提交后失效；简历保存/提交/审核补齐版本条件更新及非法状态测试；
  V6 集成测试增加版本列、索引、CAS、唯一投票和 Redis `SETNX` 断言。移除了本地
  fallback 中的分片锁、Semaphore、容量统计和总字符限制，简化维护；未测量构建
  耗时改善。
- 文档/任务：同步 `docs/project-status.md`、`docs/production-readiness/phase-1-verification.md`
  和 `specs/001-cache-concurrency-hardening/tasks.md`；详细记录见
  [`docs/change-records/2026-09-19-cache-convergence-and-build-simplification.md`](docs/change-records/2026-09-19-cache-convergence-and-build-simplification.md)。
- 验证：后端 `.\mvnw.cmd -q test` 结果为 216 个用例、214 个实际执行通过、0 failures、
  0 errors、2 skipped；跳过 Docker/Testcontainers 和未配置
  `CSA_LOCAL_MYSQL_TEST_URL` 的本地 MySQL 测试。`-DskipTests test-compile`、定向
  缓存/竞赛/简历测试、study-guide drift 检查（52 checks）和 `git diff --check`
  通过。真实 V1-V6 MySQL/Redis 尚未执行。
- 兼容性/数据/配置：公开接口 URL/VO 不变；V6 仍是向前迁移，不修改 V1-V5；进程内
  fallback 只适合单实例故障降级，生产仍需要 Redis；没有新增秘密或生产数据。
- 回退：应用代码和文档使用后续 `git revert`；若 V6 已执行，只能保留数据库列和
  索引并通过新的向前 migration 修复，不能删除列或改写已执行 SQL。

### 20260916-cache-and-concurrency-hardening | 缓存与并发强化

- 日期：2026-09-16；执行 agent：Codex；关联需求：
  `03-计算机协会项目完善清单-20260917.md` 和
  `specs/001-cache-concurrency-hardening/tasks.md`。
- 状态：部分完成。公开竞赛 Cache-Aside、短 TTL 空值缓存、TTL 抖动、热点
  `SETNX` 二次检查/Lua 安全释放、提交后 generation 失效、公开接口限流和
  ready 后可失败预热已实现；简历审核增加 `status + version` CAS，投票事务锁定
  提案行并把唯一键竞态转换为 409。
- 代码/配置/数据库：新增 `common/cache` 策略组件、竞赛缓存链路和
  `CACHE_WARMUP_ENABLED`；新增 Flyway `V6__resume_review_compare_and_set.sql`，
  不修改 V1-V5。
- 文档：同步 README、API 地图、架构、数据库、本地开发、模块完成度、项目状态、
  Flyway 运维、学习指南；详细记录见
  [`docs/change-records/2026-09-16-cache-and-concurrency-hardening.md`](docs/change-records/2026-09-16-cache-and-concurrency-hardening.md)。
- 验证：`.\mvnw.cmd -q -DskipTests compile` 通过；定向
  `CompetitionServiceTest,CacheTtlPolicyTest,VoteServiceTest,ResumeServiceTest`
  通过；全量 `.\mvnw.cmd -q test` 通过。真实 Docker/Testcontainers、V1-V6
  MySQL/Redis 和 staging 并发实验尚未执行，不能写成已通过。
- 兼容性：公开接口 URL/VO 不变；`biz_resume` 新增默认 0 的内部 version 列；
  新配置默认开启预热；memory 缓存仍仅适合本地单实例。
- 回退：使用后续 `git revert`；V6 落地后只允许应用回退与数据库向前兼容，
  不删除列或改写 migration。

### 2026-09-16 项目迁移与 agent 文档治理

- 将实际 CSA 前后端项目及其既有未提交工作迁入当前目录的独立 Git 仓库，
  迁移证据、文件清单和完整记录见
  [`docs/change-records/2026-09-16-repository-migration-and-document-governance.md`](docs/change-records/2026-09-16-repository-migration-and-document-governance.md)。
- 新增 `AGENTS.md`、`agent.md`、`docs/development-constraints.md`、
  `docs/project-status.md` 和 `docs/templates/change-record.md`，明确每个
  agent 完成功能必须同步实际文档、验证结果和独立修改记录。
- 对账并修正 README、本地开发、Docker 部署和 Spec Kit 章程中的项目路径、
  migration 版本和实际代码链路。
- 兼容性/数据库：无业务接口、数据库结构或部署变量变更；本次只迁移代码和治理文档。
- 验证：前端 9 个测试文件/25 个测试、Next.js production build 通过；后端
  198 tests 通过、2 skipped（本机 Docker 不可用导致真实依赖测试不运行）。
- 回退：按独立记录回退文档治理变更；不 reset、clean 或覆盖迁入时已有业务修改。

### Added

- 完成此前模块审计列出的产品缺口：到期账号匿名化、贡献排行、邮件崩溃补偿、上传配额原子计数、简历 Git 同步、首页轮播、审计日志页面和成员导出页面。
- 新增 `/dashboard/audit` 与 `/dashboard/member-export`，并在工作台按 Level 4 权限显示入口。
- 新增 `docs/feature-completion-learning-guide.md`，记录调用链、测试方法、独立 commit 和非破坏性回退方式。
- 引入 Flyway V1 结构迁移、生产/开发 Compose 分离、Caddy 同源反向代理、非 Root 后端镜像和生产环境变量示例。
- 增加请求 ID/MDC、`X-Request-ID`、Prometheus 指标、liveness/readiness 探针、graceful shutdown、生产 JSON 日志与基础告警规则示例。
- 增加 `deploy/backup.ps1` 与 `deploy/restore.ps1`，覆盖 MySQL、上传文件、SHA-256 校验、保留策略和恢复确认。
- 增加生产就绪 Runbook、Flyway 迁移说明、备份恢复说明和对应学习演练文档。
- 增加 `phase-1-verification.md`，记录隔离数据库、镜像、备份恢复和同源 HTTPS E2E 的实际结果及回滚路径；历史镜像证据与当前源码复验边界已在文档中标明。
- 增加 `phase-2-verification.md`，记录账号生命周期、审计、个人数据导出、上传元数据、邮件重试、定时任务幂等和真实依赖测试的实际结果。
- 完成简历审核前后端闭环：成员提交后，部长可在 `/dashboard/resume-reviews` 分页查看队列、打开详情并通过/驳回；新增审核接口说明、学习链路和模块完成度审计文档。
- 完成人工贡献记录前后端闭环：Level 4 可在 `/dashboard/contributions` 搜索成员、记录贡献并分页查询 `AUTO`、`MANUAL`、`LEGACY` 流水；写入操作人和管理审计事件。
- 完成首页轮播后台管理闭环：Level 4 可在 `/dashboard/carousels` 查看启用/停用项，上传或填写图片地址，并执行预览、新增、编辑、排序、启停和删除。
- 新增 `docs/carousel-management-learning-guide.md`，记录轮播公开展示与后台维护的调用链、DTO/VO 边界、文件授权、缓存、测试和非破坏性回退方法。

### Changed

- 2026-08-26：前端 runner 镜像在构建完成后执行 `apk upgrade --no-cache`，并移除运行时不需要的全局 `npm`/`npx`，改由 `node node_modules/next/dist/bin/next start` 启动 Next.js。该改动针对 GitHub Actions `#33009147368` 中前端镜像全局 npm 自带的 `node-tar` 漏洞；不修改应用 `package-lock.json`、数据库或业务行为。回退时仅需 revert 本提交并重新构建镜像。
- 2026-08-26 GitHub Actions 安全门禁修复：Spring Boot 从 `3.5.12` 升级到 `3.5.14`，并以受控 patch-level 覆盖 Spring Framework `6.2.19`、Spring Data `2025.0.12`、Tomcat `10.1.55`、Micrometer `1.15.12`、Netty `4.1.136.Final`、Jackson BOM `2.21.4` 和 Commons IO `2.20.0`。后端 runner 镜像在创建运行用户前执行 `apk upgrade --no-cache`，以取得基础镜像可用的安全补丁；不引入迁移或运行时行为变更。
- CI 移除仅在启用 GitHub Advanced Security 的私有仓库可用的 `actions/dependency-review-action`；保留并继续强制 Trivy 文件系统/镜像扫描、`npm audit`、后端测试、Testcontainers、Compose fail-fast 和 Playwright E2E。
- 2026-08-26 CI 修复 checkpoint 将 Spring Boot 从 `3.5.8` 升级到 `3.5.12`，将 Next.js 与 `eslint-config-next` 升级到 `16.3.3`；前端 lockfile 同步更新受影响的传递依赖，完整与 production `npm audit` 均为 0 vulnerabilities。
- 前端 Axios 响应断言改用 TypeScript `satisfies Partial<ApiError>`，适配 Next.js 16.3.3 的类型检查，不改变运行时请求或错误处理行为。
- 开发 Compose 仅将基础设施绑定到回环地址，并使用独立应用数据库用户；生产 Compose 不发布 MySQL、Redis、backend、frontend 端口。
- 生产部署强制 `production` profile、HTTPS origin、Secure Cookie、Redis、CSRF 和可信代理配置；Caddy 增加 HSTS。
- 测试配置改为 `test` profile + H2，不再以同名 `application.yml` 遮蔽主配置；Surefire 自动激活 test profile。
- 同步根 README、项目学习指南、部署手册、接口地图和安全说明：生产结构以 Flyway V1-V5 为准，`db/schema.sql` 只作学习快照，补齐 Phase 2 账号匿名化、审计、导出、原子配额、邮件补偿和任务口径，并标明当前 Docker 故障。
- 简历审核列表使用轻量 `ResumeReviewListVO`，详情使用白名单 `ResumeReviewDetailVO`；申请人和部门按页批量加载，避免审核队列 N+1 查询。
- 贡献管理历史使用 `ContributionAwardVO` 和批量成员/部门加载，人工记录不再直接绑定完整实体；贡献类型、分值、说明和目标账号状态均在后端校验。
- 轮播公开读取与后台维护使用独立契约：匿名接口只返回启用项和渲染字段，管理接口返回启用/停用状态、排序和时间字段；保存使用 `CarouselSaveRequest` 白名单 DTO。

### Fixed

- 修复 Linux CI 中测试上下文在已激活 `test` profile 后仍创建 `RedisConnectionFactory`、进而因空 `REDIS_HOST` 连锁失败的问题；测试 profile 现显式排除 Redis 自动配置，并新增“没有 `RedisConnectionFactory` Bean”的回归断言。生产 Redis 配置和运行时行为未改变；当前工作区复验为后端 174 tests、前端 6 files / 12 tests，lint 与 production build 通过。
- 修复 GitHub Actions 引用不存在的 `aquasecurity/trivy-action@0.28.0` 导致扫描任务在下载 Action 阶段失败的问题；改为固定到官方 `v0.36.0` 对应的不可变 commit SHA。
- 修复 Flyway 引入后 Spring Boot 测试上下文因测试资源同名遮蔽主配置而缺失 DataSource 的回归。
- 修复生产 MySQL JDBC URL 使用明文连接且关闭公钥回取导致 MySQL 8 默认认证插件无法登录的问题；生产改为强制 TLS。
- 修复 Redis 缓存反序列化 `User.balance` 的 `BigDecimal` 被安全类型白名单拒绝而导致登录 500 的问题，并增加序列化回归测试。
- 修复简历审核此前只有按 ID 手工调用接口、没有队列和网页入口的问题；补上草稿隐私、审核中禁止编辑、驳回原因校验和并发审核冲突处理。
- 修复人工贡献接口缺少事务、来源和操作人追踪的问题；旧贡献流水不猜测来源，统一标记为 `LEGACY`。
- 修复轮播此前只有首页展示和后端保存/删除接口、管理员仍需手工调用 API 的问题；后台现可完整维护停用项、排序、跳转和发布状态。
- 修复轮播编辑时清空跳转地址可能被 ORM 忽略的问题；管理字段改用显式更新 SQL，空跳转会写入数据库 `NULL`。
- 修正文档、公开隐私说明与账户设置页面仍把已实现的到期匿名化、原子上传配额和邮件崩溃补偿描述为“未实现”的问题；同时把集成测试的迁移验收从 V3 更新到 V5。

### Security

- 生产 Compose 的数据库、Redis、JWT、邮件和公网地址变量使用 `${VAR:?required}`；仓库新增根级忽略规则，备份产物和本地秘密不进入 Git。
- 生产后端镜像以 UID/GID 10001 运行，根文件系统只读并使用受限 tmpfs。
- 轮播保存限制图片和跳转为安全站内路径或 HTTP(S)，站内上传只允许发布者本人拥有的有效 JPG/PNG/GIF；启用轮播图片可匿名读取，停用项只允许 Level 4 预览，其他私人文件权限不变。

### Database / Config

- 本 CI checkpoint 不新增 Flyway migration、不修改生产环境变量、不改变数据库结构；回退应用提交后执行 `npm ci` 即可恢复对应的前端依赖树。
- 2026-08-27 轮播管理不新增 Flyway migration、不修改数据库结构、不新增环境变量，也不修改 Maven/npm 依赖或 lockfile；功能提交为 `f295e24`，回退使用 `git revert f295e24`。
- 空数据库执行 `db/migration/V1__initial_schema.sql`；已有数据库 baseline/升级和失败迁移处理见 `docs/production-readiness/flyway.md`。
- 生产不执行 `db/seed.sql`；演示 seed 仅允许 `dev`/`test` profile 且显式开启。
- 新增 Flyway `V3__resume_review_queue_index.sql`，为 `biz_resume(status, update_time)` 增加审核队列索引；回滚应用时保留该向前兼容索引，不原地修改已执行 migration。
- 新增 Flyway `V4__account_storage_and_git_sync.sql`，为账号匿名化、上传配额计数、邮件恢复索引和简历 Git 同步补齐结构；已执行后回滚应用代码时保留结构。
- 新增 Flyway `V5__contribution_award_audit.sql`，为 `sys_contribution_log` 增加 `source`、`awarded_by` 和管理历史索引；已有记录标记为 `LEGACY`，回退应用代码前不得删除已执行的 V5，结构回退需另写补偿 migration。

### Verification

- 2026-08-26：GitHub Actions `#33010814757` 在 `fcddab2` 上全绿：后端单测、MySQL/Redis/Flyway Testcontainers、前端 lint/build/test/audit、Compose fail-fast、依赖/配置扫描、前后端镜像构建与 Trivy、关键 Playwright E2E 均通过。前端 runner 移除运行时不需要的全局 npm/npx 并升级 Alpine 包后，前端镜像 Trivy 已通过；本机 Docker 数据盘故障不影响这份远端当前源码证据，备份恢复 staging 演练仍需单独完成。
- 更正：此前“GitHub Actions 远端结果待本 checkpoint 推送后确认”的历史记录已由 `#33010814757` 完成确认；该表述仅保留当时的验证时间点，不代表当前状态。
- 2026-08-26：GitHub Actions `#33009147368` 已通过后端单测、MySQL/Redis/Flyway Testcontainers、前端 lint/build/test/audit、Compose fail-fast 和关键 Playwright E2E；Docker job 仅在前端镜像 Trivy 扫描失败。报告显示 `node:20-alpine` 最终镜像中的全局 npm `node-tar` 有 19 个高危/严重项，另有 4 个 Alpine 高危项；该问题已由后续 `#33010814757` 修复并验证通过。
- 2026-08-26：GitHub Actions `#33006154587` 在 `5b5457a` 上通过后端单测、MySQL/Redis/Flyway Testcontainers、前端 lint/build/test/audit、Compose fail-fast 和关键 Playwright E2E。失败的两项已定位：私有仓库未启用 GitHub Advanced Security，导致 `dependency-review-action` 不可运行；后端镜像 Trivy 检出均有修复版本的 Alpine 与 Java 依赖漏洞。当前提交应用相应修复；其远端扫描结果以新运行记录为准。
- 2026-08-26：本提交在本地通过 `csa-official-backend\\mvnw.cmd test`（174 tests，0 failures，0 errors，1 个 Docker Testcontainers skipped）、`npm run test`（6 files / 12 tests）、`npm run lint`（0 errors，1 条既有 warning）、`npm run build`（25/25）和 `npm audit --omit=dev --audit-level=high`（0 vulnerabilities）；开发 Compose 可解析，生产 Compose 对缺少必填秘密按预期 fail-fast，临时占位值可展开。
- 2026-08-26：在无 `.env`、空 `REDIS_HOST` 的等价 CI 配置下，`mvnw.cmd test` 为 174 tests、0 failures、0 errors、1 Docker Testcontainers skipped；`npm ci`、`npm run test`（6 files / 12 tests）、`npm run lint`（0 errors、1 既有 warning）、`npm run build`（Next.js 16.3.3，25/25）及完整/production `npm audit` 均通过。GitHub Actions 远端结果待本 checkpoint 推送后确认。
- 2026-08-26：后端全量 163 个测试通过、0 失败、0 错误，1 个 Testcontainers 测试因 Docker 不可用跳过；前端 5 个测试文件、10 个测试通过，`npm run lint` 和 `npm run build` 通过；Playwright 公开边界 2 个通过，3 个真实账号场景因未配置 E2E 凭据跳过。
- `csa-official-backend\\mvnw.cmd test`：本轮 Redis 修复后的全量测试通过，最终计数见 `phase-1-verification.md`。
- 前端 `npm run test`：3/3 通过；`npm run lint` 和 `npm run build` 通过。
- 开发 Compose config 通过；生产 Compose 缺少必需秘密时 exit 1，使用临时假值展开通过，只有 Caddy 发布 80/443。
- 2026-07-29 的 Docker 隔离栈已完成空库、已有库、失败迁移、备份恢复和 HTTPS E2E；本机 80 端口冲突使 HTTPS 验收使用 `8443` 映射，生产定义仍为 80/443。2026-07-30 当前源码的单测、Testcontainers、前端和 Compose 静态检查通过，但 Docker VHD 发生 I/O/EXT4 journal 故障，当前镜像、Playwright、备份恢复和 Trivy 复验仍是发布阻断项。
- V2 迁移新增账号状态/会话版本、邮箱和学号唯一约束、审计、文件元数据、邮件投递状态和定时任务幂等表；旧库升级必须先查规范化后的重复值。
- 修正隐私说明：删除申请先进入保留期，符合条件的账号由计划任务自动匿名化；该能力不等同于物理删除，备份副本仍按备份保留策略到期处理。
- 2026-08-26：本轮定向简历测试 8/8 通过；后端全量测试 133 个通过、0 失败、1 个因 Docker 不可用跳过；前端测试 6/6、`npm run lint` 和 `npm run build` 通过。浏览器级简历审核 E2E 仍需在具备真实数据库、Redis 和部长测试账号的环境补跑。
- 文档更正：V4/V5 已加入当前 Flyway 版本链，旧文档中“最新版本为 V2/V3”和旧测试计数均保留为历史证据或已改为当前验证口径；当前 V1-V5 真实 MySQL/Testcontainers 结果仍待健康 Docker/staging 重跑。
- 2026-08-26：人工贡献专项后端 `11/11` 通过；后端全量共 `174` 个测试，0 失败、0 错误、1 个 Docker Testcontainers 测试跳过；前端 Vitest `6` 个文件/`12` 个测试通过，`npm run lint` 和 `npm run build` 通过。
- 2026-08-27：轮播与文件访问专项后端 `16/16` 通过；后端全量 `185` 个测试通过、0 失败、0 错误，1 个 Docker/Testcontainers 测试因本机 Docker 不可用跳过；前端 Vitest `7` 个文件/`13` 个测试通过，ESLint 0 错误（保留 `src/lib/axios.ts` 的 1 条既有 warning），production build 通过并包含 `/dashboard/carousels`；Playwright 3 个可运行场景通过，3 个需要真实账号的场景按配置跳过。

## [2026-07-27] Opus 5 优化基线（尚未提交）

> 重要：本节根据 2026-07-27 当前工作区与 Git 基线的差异反向整理。仓库没有对应这批优化的 Git commit，因此它是“当前工作区基线”，不是已经发布的正式版本。

### Added

- 新增根目录项目说明及架构、接口、安全、数据库、部署、本地开发、学习演示和 RAG/Agent 路线文档，集中放在 `README.md` 与 `docs/`。
- 新增 MySQL 初始化结构与演示数据：`db/schema.sql`、`db/seed.sql`，覆盖 12 张业务表。
- 新增根目录 `docker-compose.yml`，可编排 MySQL 8、Redis 7、Spring Boot 后端和 Next.js 前端；补充前后端 Docker 构建文件及 `.dockerignore`。
- 新增 `KeyValueStore` 缓存抽象及 Redis、进程内存两种实现。验证码、限流、JWT 吊销和部分业务锁不再直接绑定某一种缓存。
- 新增 CSRF 双提交校验、JWT 吊销服务、统一安全响应写入器、生产启动安全校验和独立异步线程池。
- 新增资源业务 `ResourceService`、受控文件读取 `StoredFileController`、统一分页参数工具 `PageUtils`。
- 新增资源、比赛、简历、部门、成员目录、提案、轮播图等 VO，收敛实体直接暴露和字段泄漏。
- 新增公开比赛接口 `/api/public/competitions` 及详情接口，使公开展示与后台管理接口分离。
- 前端新增关于、比赛、贡献者、资源页，以及资源、比赛、个人资料、部门、提案、公开设置等工作台模块。
- 前端新增统一 API 类型、业务 service、权限工具、安全跳转、HTML 清洗、登录态启动校验和 Dashboard 守卫。
- 新增后端 Controller、Service、安全、文件、数据库结构与种子密码等测试。

### Changed

- 浏览器登录态由前端保存 JWT 改为后端写入 `CSA_AUTH_TOKEN` HttpOnly Cookie；Zustand 只持久化用户名和角色等级，不再保存 Token。
- Axios 统一启用 `withCredentials`，自动获取并附加 CSRF Header；响应拦截器把后端 `R<T>` 解包为 `data`，并统一包装接口错误和处理 401 跳转。
- 后端保留 `Authorization: Bearer` 兼容能力，供 API 调试或非浏览器客户端使用。
- Controller/Service 职责进一步拆分：资源规则、比赛权限、部门任命、简历状态和投票规则集中到 Service，Controller 负责参数与 HTTP 边界。
- 列表/详情接口逐步改为 VO 输出；竞赛和简历状态对外返回数字 code，匹配前端 TypeScript 契约。
- 比赛公开列表只展示已发布内容；编辑比赛时前端先拉取详情，避免用列表摘要覆盖完整正文。
- 贡献记录与邮件发送改为独立异步执行，降低主请求被 I/O 阻塞的风险。
- 资源下载计数改为数据库原子自增；分页大小统一由 `PageUtils` 限制。
- JJWT 从 `0.11.5` 升级到 `0.12.6`，EasyExcel 从 `3.3.3` 升级到 `3.3.4`。
- 前端 Next.js 从 `16.0.7` 升级到 `16.2.10`，React/React DOM 从 `19.2.0` 升级到 `19.2.4`，Axios 固定为 `1.18.1`，并加入 `isomorphic-dompurify`。
- 前端采用 App Router 页面入口 + 业务组件 + services + Axios 的分层方式；`src/proxy.ts` 负责 Dashboard Cookie 入口保护和 CSP nonce。

### Fixed

- 修复未校验 `merchantNo` 可能影响注册角色的问题；普通注册默认保持游客等级，邀请码才可升级会员。
- 修复 JWT 中旧角色声明可能绕过数据库最新角色的问题，鉴权以数据库当前用户状态为准。
- 修复注销后 Token 仍可继续使用的问题，Token 在剩余有效期内进入吊销集合。
- 修复比赛协作者授权仅靠 Controller 判断的问题，Service 层再次校验发布者、会长和 Root 权限。
- 修复公开比赛可能泄露未发布内容，以及比赛列表摘要可能在编辑时截断正文的问题。
- 修复简历状态枚举与前端数字状态不匹配、审核中仍可编辑、并发提交锁不可靠等问题。
- 修复部门任命后旧部长未正确降级、会长或 Root 被错误任命为部长等业务边界。
- 修复投票重复提交、票数统计和高风险 `ROOT_APPLY` 自动提权问题；该提案即使通过也不会自动提升权限。
- 修复资源越权编辑/删除、超大分页、并发下载计数丢失和实体内部字段外泄问题。
- 修复文件名路径穿越、扩展名与文件签名不匹配、超限文件写盘和上传目录直接静态暴露等问题。
- 修复 Git 仓库地址可指向非允许主机、回环地址、带凭据 URL 或非 HTTPS 协议的问题。
- 修复富文本直接展示带来的 XSS 风险，后端使用 Jsoup、前端使用 DOMPurify 双层清洗。
- 修复开放重定向风险，登录后的 `redirect` 参数只接受站内安全路径。

### Security

- Cookie 认证的非安全方法启用 CSRF 双提交校验；登录、注册、验证码和 CSRF 获取接口按设计豁免。
- 统一输出 JSON 格式的 401/403，与普通业务错误保持相同 `R<T>` 外形。
- 收紧 CORS 来源并允许凭据；仅信任显式配置的代理来源提供的转发 IP Header。
- 登录、注册、验证码等接口按用户标识和可信客户端 IP 组合限流；Redis 实现使用原子 Lua 操作。
- 后端增加 CSP、HSTS、`X-Frame-Options`、`Referrer-Policy`、`Permissions-Policy` 等安全响应头。
- 前端增加 nonce CSP、生产 HSTS 和 Dashboard 服务端入口保护。
- 生产环境启动时校验 Cookie `Secure` / `SameSite` 组合；JWT 密钥至少要求 32 字节。
- Swagger/OpenAPI 默认关闭，Actuator 只公开 `health` 与 `info`。

### Database / Config

- `application.yml` 支持从后端目录的 `.env` 可选导入配置。
- 新增 HikariCP 连接池大小、空闲连接和超时参数。
- 缓存通过 `CSA_CACHE_TYPE=redis|memory` 切换；本地 `.env.example` 默认使用 `memory`，Docker Compose 默认使用 `redis`。
- Redis 配置补充端口、用户名、密码、database 和 SSL 开关；本地明文 Redis 必须设置 `REDIS_SSL=false`。
- 新增 Cookie、CSRF、CORS、可信代理、上传大小、Git 允许主机、Swagger 和代理转发等环境变量。
- 数据库使用逻辑关联而非物理外键；唯一索引防止重复用户名、邀请码、竞赛协作者和投票记录。
- Docker Compose 首次创建 MySQL 数据卷时自动执行 schema 与 seed；修改 SQL 后旧数据卷不会自动重放初始化脚本。

### Documentation

- 文档已经覆盖项目结构、请求链路、角色权限、配置启动、接口地图、数据库、Docker 部署、安全设计和学习路线。
- `packed-project.xml` 是历史打包快照，不能替代当前源码和本日志；阅读项目时以真实工作区文件为准。

### Verification

- 2026-07-27：`csa-official-backend\\mvnw.cmd test` 通过，共 87 个测试，0 Failures、0 Errors、0 Skipped。
- 2026-07-27：`npm run lint` 通过。
- 2026-07-27：`npm run build` 通过，Next.js 生成 16 个应用路由并启用 Proxy Middleware。
- 本轮未执行完整 Docker Compose 启动和真实 MySQL/Redis/QQ 邮箱端到端联调。

### Known Limitations

- 这批优化仍在未提交工作区中；后续修改前必须先看 `git status`，不要把现有文件误判成可删除的临时内容。
- 根 `README.md` 和 `docs/study-and-demo-guide.md` 曾写“后端 81 个测试通过”，实际当时为 87 个；该历史文档漂移已在后续记录中修正，当前 Phase 2 口径为默认 125 个，另有显式 Testcontainers 1 个。
- `docs/local-dev.md` 的数据库准备章节仍保留“后续补初始化 SQL”的旧描述，但 `db/schema.sql`、`db/seed.sql` 和 `docs/database.md` 已经存在，需要删除这段过期说明。
- RAG/Agent 目前只有路线文档，尚未实现向量库、检索链路或工具调用运行时。
- 邮件验证码依赖有效 QQ SMTP 账号和授权码；未配置时相关真实发送链路不可用。
- `memory` 缓存只适合本地单实例开发：进程重启会清空，多实例之间也不共享。

## [2026-01-14] 初始 Git 基线

- `514190d`：初始化项目。
- `43889f9`：添加 Dockerfile 配置。
- 此日期之后、2026-07-27 之前没有其它可用 Git commit；该期间的具体修改只能依据当前工作区差异追溯。
